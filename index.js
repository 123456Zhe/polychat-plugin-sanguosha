// PolyChat 插件：三国杀联机。
//
// 玩法：在任意聊天室发送 `/sanguosha [玩家数 [AI数]]`（如 `/sanguosha` = 4人局全真人，
// `/sanguosha 4 3` = 4人局3个AI，1 名真人即可立即开局），插件为该聊天室创建一个 host-authoritative 对局并
// 发公告（含加入链接）。点链接进入独立对局页，自动以 polychat 账号名入座。
//
// 架构：
//   - 进程内运行三国杀 GameServer（vendor/，来自 CLI-SanGuoSha 编译产物），监听
//     127.0.0.1 随机端口，复用其全部能力（AI 驱动/断线托管/重连/同机校验/自动下一局）。
//   - `GET /api/sanguosha/*` 由插件路由提供：对局页 index.html（注入 WS 路径）+ `assets/*`（Vite 产物）+ `/me`（会话账号名）。
//   - 外部武将包：`generals/`（sync-vendor.sh 从上游 generals/ 转译而来）在首次建房前加载一次，
//     对齐上游 host 的 `--generals-pool=all`；配置 `generalsPool: 'builtin'` 可只用内置池。
//   - `WS /api/sanguosha/ws?room=<key>` 走 server.on('upgrade')（onebot 同款模式）：
//     cookie/Bearer 会话鉴权后，WS 消息与 TCP GameServer 双向透传（换行 JSON 协议原样复用），
//     join 名字强制替换为 polychat 账号名，source 消息补浏览器真实 IP + 插件下发的设备标识（不信任客户端 machineId）。
//   - 聊天室公告 = 核心同款 INSERT INTO messages + broadcast，无需改动核心消息链路。
import { createConnection } from 'node:net';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

import { GameServer } from './vendor/network/server.js';
import { JsonLineParser, MAX_LINE_CHARS } from './vendor/network/line-parser.js';
import { loadGeneralPacks } from './vendor/engine/general-pack.js';

const PLUGIN_ROOT = dirname(fileURLToPath(import.meta.url));

// ── WS 透传的大小/队列上限（与 GameServer 换行 JSON 协议对齐） ──
// GameServer 侧 JsonLineParser 单行上限是 MAX_LINE_CHARS（1M 字符），超限即断连；插件层若用 ws 默认的
// 100 MiB maxPayload 再无上限缓冲，就绕开了这道防护，大消息会在与 PolyChat 同进程的插件里先被整条缓存、复制。
// 因此：WS 帧上限与协议对齐（UTF-8 每字符最多 4 字节，按字节放宽到 4 倍再由字符数精确校验），
// TCP 未就绪时的 pending 队列限条数/总量，两个方向的发送缓冲过高（慢消费者）都直接断开。
const MAX_WS_MESSAGE_CHARS = MAX_LINE_CHARS;
const WS_MAX_PAYLOAD_BYTES = MAX_LINE_CHARS * 4;
const MAX_PENDING_MESSAGES = 64;
const MAX_PENDING_CHARS = MAX_LINE_CHARS * 2;
const MAX_BUFFERED_BYTES = 8 * 1024 * 1024;

// 与核心一致的会话鉴权（cookie polychat_session 或 Authorization: Bearer）。
function sessionUserOf(req, db) {
  const auth = req.headers.authorization || '';
  let token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) {
    token = Object.fromEntries(
      (req.headers.cookie || '').split(';').filter(Boolean).map((part) => {
        const idx = part.indexOf('=');
        return idx === -1 ? [part.trim(), ''] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      })
    ).polychat_session || '';
  }
  if (!token) return null;
  return db.prepare(
    `SELECT users.id, users.username, users.is_admin, users.avatar_updated_at, users.banned_until, users.muted_until
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token = ? AND sessions.expires_at > ?`
  ).get(token, Date.now()) || null;
}

// 客户端 IP：只取 X-Forwarded-For 的末跳——首值是客户端自填的、可伪造；
// 末跳是由受信反代（Caddy）追加的真实来源 IP。单反代部署下末跳即客户端 IP。
function clientIpOf(req) {
  const parts = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  return parts[parts.length - 1] || req.socket.remoteAddress || 'unknown';
}

// ── 同机校验的机器标识：不再信任客户端传来的 machineId ──
// 插件在发对局页时给浏览器下发一个 HttpOnly 的 sgs_device cookie（随机串，页面 JS 读不到也改不了），
// WS 升级时从 Cookie 里取它作为机器标识；客户端 source 消息里的 machineId 一律忽略。
// 这样改 localStorage 里的 sgsMachineId 不再影响指纹；删 cookie 能换身份是任何浏览器标识方案的固有限制，
// 但座位令牌（welcome.seatToken）仍会挡住顶座，见 vendor/network/server.js 的 verifySeatClaim。
const DEVICE_COOKIE = 'sgs_device';
const DEVICE_TOKEN_RE = /^[A-Za-z0-9_-]{16,128}$/;
function deviceTokenOf(req) {
  const cookies = Object.fromEntries(
    (req.headers.cookie || '').split(';').filter(Boolean).map((part) => {
      const idx = part.indexOf('=');
      return idx === -1 ? [part.trim(), ''] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
    })
  );
  const token = cookies[DEVICE_COOKIE] || '';
  return DEVICE_TOKEN_RE.test(token) ? token : null;
}
function newDeviceToken() {
  return randomBytes(16).toString('hex');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

// webui 资产放行规则：路径每段仅限 [A-Za-z0-9_-] 与点号分隔的扩展名、后缀必须在白名单内，
// 天然排除 ../ 穿越、隐藏文件（.env 等）与可执行/敏感后缀；允许一级子目录（如 img/logo.png）。
const ASSET_EXTS = new Set(['js', 'css', 'map', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico', 'woff', 'woff2', 'ttf']);
function isSafeAssetName(name) {
  if (!name || name.length > 256) return false;
  const segments = name.split('/');
  for (const seg of segments) {
    if (!/^[\w-]+(\.[\w-]+)*$/.test(seg)) return false;
  }
  const last = segments[segments.length - 1];
  return last.includes('.') && ASSET_EXTS.has(last.split('.').pop());
}

const DEFAULT_CONFIG = {
  maxRooms: 3,              // 同时进行的最多对局数
  idleTimeoutMs: 1800000,   // 无玩家连接多久后回收房间（30 分钟）
  defaultPlayers: 4,        // 命令缺省玩家数（全真人，人齐开局）
  openingHandCount: 4,
  aiDriver: 'simple',       // qwen | ollama | simple（仅用于断线托管；开局前不占 AI 座位）
  allowMultiSource: false,  // 同一台机器是否允许多个座位（原版同机单账号校验）
  chatEvents: true,         // 建房/回收/结束/续局是否向聊天室发公告
  generalsPool: 'all',      // all = 内置 + generals/ 外部武将包（对齐上游 --generals-pool=all）；builtin = 只用内置池
};

function staticFile(req, res, url, name) {
  const ext = name.endsWith('.html') ? '.html' : name.slice(name.lastIndexOf('.'));
  let body;
  try {
    body = readFileSync(join(PLUGIN_ROOT, 'webui', name));
  } catch {
    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    res.end('{"error":"页面不存在"}');
    return true;
  }
  res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': 'no-cache' });
  res.end(body);
  return true;
}

export default {
  name: 'sanguosha',
  version: '1.1.0',
  description: '三国杀联机：聊天室命令建房（全真人，人齐开局）+ 公告拉人 + 独立对局页；对局结束真人确认后续局（断线托管由 LLM/本地策略代打）',
  enabledByDefault: false,
  defaultConfig: DEFAULT_CONFIG,
  setup(ctx) {
    const { registry, db, eventBus, server, json, requireUser, hydrateMessages, broadcast, publicBaseUrl, pluginConfig } = ctx;
    const cfg = { ...DEFAULT_CONFIG, ...pluginConfig };

    /** roomKey -> { server, port, chatRoomId, creatorId, playerCount, aiCount, lastActiveAt, emptySince, wsClients, gameOverNotified } */
    const rooms = new Map();
    const pendingRooms = new Set(); // 正在 listen() 的 roomKey：防两条 /sanguosha 同时到达建出两个 GameServer
    const roomWsServers = new Map(); // roomKey -> WebSocketServer (noServer)

    // ── 外部武将包：与上游 host 一致，必须在构造 GameServer（读取武将池）之前加载完成。
    //    武将池是 vendor 引擎的进程级全局状态，所有房间共用，只需加载一次；首次建房时惰性触发。
    //    generals/ 来自 sync-vendor.sh 对本仓库上游 generals/ 的转译快照，与 vendor/ 同等可信。 ──
    const generalsPool = cfg.generalsPool === 'builtin' ? 'builtin' : 'all';
    let generalsReady = null;
    function ensureGeneralPacks() {
      generalsReady ??= loadGeneralPacks({
        dir: join(PLUGIN_ROOT, 'generals'),
        pool: generalsPool,
        log: (line) => console.log(`[sanguosha] ${line}`),
      }).then((report) => {
        for (const error of report.errors) console.warn(`[sanguosha] 武将包加载失败 ${error.pack}：${error.message}`);
        console.log(`[sanguosha] 武将池：${generalsPool}，外部武将包 ${report.loaded.length} 个`);
        return report;
      }).catch((error) => {
        generalsReady = null; // 允许下次建房重试
        throw error;
      });
      return generalsReady;
    }

    // ── 聊天室公告：与核心 POST /api/rooms/:id/messages 完全一致的落库 + 广播 ──
    const MESSAGE_SELECT = `SELECT messages.id, messages.content, messages.created_at, messages.reply_to, messages.thread_root, messages.edited_at, messages.deleted_at,
      users.id AS user_id, users.username, users.avatar_updated_at, parent.content AS reply_content, parent_user.username AS reply_username,
      attachments.id AS attachment_id, attachments.original_name AS attachment_name, attachments.mime_type AS attachment_type,
      attachments.size AS attachment_size, attachments.stored_name AS attachment_stored_name
      FROM messages JOIN users ON users.id = messages.user_id
      LEFT JOIN messages AS parent ON parent.id = messages.reply_to LEFT JOIN users AS parent_user ON parent_user.id = parent.user_id
      LEFT JOIN attachments ON attachments.id = messages.attachment_id WHERE messages.id = ?`;
    function postChatMessage(chatRoomId, userId, content) {
      const result = db.prepare('INSERT INTO messages(room_id, user_id, content, attachment_id, reply_to, thread_root) VALUES (?, ?, ?, NULL, NULL, NULL)')
        .run(chatRoomId, userId, String(content).trim().slice(0, 10000));
      const row = db.prepare(MESSAGE_SELECT).get(result.lastInsertRowid);
      if (!row) return;
      const hydrated = hydrateMessages([row], userId)[0];
      broadcast({ type: 'message', room_id: chatRoomId, message_id: Number(result.lastInsertRowid), thread_root: null, message: hydrated }, chatRoomId);
    }

    // ── 建房：aiCount=0 为全真人房间（人齐才开局；AI 仅断线托管用）；
    //    aiCount>0 时按指定数量补 AI 座位，真人坐满剩余座位（humanSlots）即开局。 ──
    async function createRoom(roomKey, chatRoomId, creatorId, playerCount, aiCount) {
      let gameServer;
      let registered = false;
      try {
        // 同步占位：本函数的同步前缀与调用方的 rooms/pendingRooms 检查在同一 tick 内执行，
        // 因此第二条 /sanguosha 一定能看到 pending 标记，不会再建第二个 GameServer。
        pendingRooms.add(roomKey);
        await ensureGeneralPacks();
        gameServer = new GameServer({
          host: '127.0.0.1',
          port: 0,
          playerCount,
          openingHandCount: cfg.openingHandCount,
          autoRestartAfterGameOver: false, // 下一局由真人确认后 requestRestart()
          allowMultiConnectionsPerSource: cfg.allowMultiSource,
          aiCount: aiCount || 0, // 空位不由 AI 代占：直到人齐才开局（aiCount=0）或真人坐满 humanSlots 立即开局（aiCount>0）
          aiDriver: cfg.aiDriver,
          rulesPath: join(PLUGIN_ROOT, 'rules.md'),
        });
        const port = await gameServer.listen();
        // 防御性复查：listen 期间若已有同 key 房间（理论上不应发生），关掉重复项、用已有的。
        if (rooms.has(roomKey)) {
          await gameServer.close().catch(() => {});
          return rooms.get(roomKey);
        }
        const room = {
          server: gameServer,
          port,
          chatRoomId,
          creatorId,
          playerCount,
          aiCount: aiCount || 0,
          lastActiveAt: Date.now(),
          // 房间变空的时刻（null = 有人在线）。空闲回收按「连续无人在线多久」计时，
          // 而不是按最后一次有人连上的时间——否则长对局全员同时掉线会被下一次心跳立即回收。
          emptySince: Date.now(),
          wsClients: new Set(),
          gameOverNotified: false, // 对局结束是否已向聊天室发过「确认续局」公告
        };
        rooms.set(roomKey, room);
        registered = true;
        const link = `${publicBaseUrl}/api/sanguosha/?room=${encodeURIComponent(roomKey)}`;
        const modeText = aiCount > 0
          ? `创建了三国杀${playerCount}人局（AI×${aiCount}，${playerCount - aiCount} 名真人即可立即开局）。`
          : `创建了三国杀${playerCount}人局（全真人，人齐开局）。`;
        postChatMessage(chatRoomId, creatorId, `${modeText}[点击加入对局](${link})；其他玩家也可直接打开：${link}`);
        return room;
      } catch (error) {
        // 建房失败：未注册进 rooms 的 GameServer 随手关掉，防止半构造实例泄漏监听端口。
        if (gameServer && !registered) await gameServer.close().catch(() => {});
        throw error;
      } finally {
        pendingRooms.delete(roomKey);
      }
    }

    async function destroyRoom(roomKey, reason) {
      const room = rooms.get(roomKey);
      if (!room) return;
      rooms.delete(roomKey);
      roomWsServers.get(roomKey)?.close();
      roomWsServers.delete(roomKey);
      try { await room.server.close(); } catch { /* ignore */ }
      if (cfg.chatEvents) {
        postChatMessage(room.chatRoomId, room.creatorId, `三国杀对局已回收（${reason}），需要再玩请重新发送 /sanguosha`);
      }
    }

    // ── 聊天室命令：/sanguosha [玩家数 [AI数]]（AI 数缺省 0 = 全真人，人齐开局；>0 = 立即补 AI 开局）；对局结束时可确认续局 ──
    const onMessageSent = ({ roomId, message, sender }) => {
      const text = String(message?.content || '').trim();
      const cmd = text.match(/^\/(?:sanguosha|sgs)(?:\s+(\d+))?(?:\s+(\d+))?\s*$/);
      if (!cmd) return;
      const roomKey = `chat-${roomId}`;
      const existing = rooms.get(roomKey);
      if (existing) {
        if (existing.server.isGameOver()) {
          // 对局已结束：真人确认后开下一局（已连接的玩家保持连接，原地无缝续玩）
          void existing.server.requestRestart().then((ok) => {
            if (ok) {
              existing.gameOverNotified = false;
              postChatMessage(roomId, sender.id, '已确认！新一局三国杀开始（对局页玩家将自动进入新局）。');
            } else {
              postChatMessage(roomId, sender.id, '对局尚未结束或正在切换中，请稍后再试。');
            }
          }).catch((error) => {
            postChatMessage(roomId, sender.id, `开启下一局失败：${error instanceof Error ? error.message : String(error)}`);
          });
          return;
        }
        postChatMessage(roomId, sender.id, `本聊天室已有一局三国杀进行中：${publicBaseUrl}/api/sanguosha/?room=${encodeURIComponent(roomKey)}`);
        return;
      }
      if (pendingRooms.has(roomKey)) {
        postChatMessage(roomId, sender.id, '三国杀对局正在创建中，请稍候片刻再查看公告');
        return;
      }
      if (rooms.size + pendingRooms.size >= cfg.maxRooms) {
        postChatMessage(roomId, sender.id, `同时进行的对局已达上限（${cfg.maxRooms}），请稍后再试`);
        return;
      }
      const playerCount = cmd[1] ? Number(cmd[1]) : cfg.defaultPlayers;
      const aiCount = cmd[2] ? Number(cmd[2]) : 0;
      if (!Number.isInteger(playerCount) || playerCount < 2 || playerCount > 6) {
        postChatMessage(roomId, sender.id, '玩家数需为 2–6，用法：/sanguosha [玩家数 [AI数]]（AI 数缺省为 0 = 全真人；如 /sanguosha 4 3 = 4人局3个AI，1 名真人即可立即开局）');
        return;
      }
      if (!Number.isInteger(aiCount) || aiCount < 0 || aiCount >= playerCount) {
        postChatMessage(roomId, sender.id, 'AI 数需为 0（全真人）到玩家数-1 的整数，至少保留 1 个真人座位');
        return;
      }
      void createRoom(roomKey, roomId, sender.id, playerCount, aiCount).catch((error) => {
        postChatMessage(roomId, sender.id, `创建对局失败：${error instanceof Error ? error.message : String(error)}`);
      });
    };
    eventBus.on('message:sent', onMessageSent);

    // ── 静态页 / 身份端点 ──
    registry.registerApiRoute('GET', /^\/api\/sanguosha\//, (req, res, url) => {
      const tail = url.pathname.slice('/api/sanguosha/'.length);
      if (tail === 'me') {
        const user = requireUser(req, res);
        if (!user) return;
        return json(res, 200, { username: user.username });
      }
      if (tail === '' || tail === 'index.html') {
        const body = readFileSync(join(PLUGIN_ROOT, 'webui', 'index.html'), 'utf8');
        // 注入 WS 路径：页面带 ?room= 用该房间；缺省且只有一个房间时直接进；否则让客户端报错提示。
        let wsPath = '/api/sanguosha/ws';
        const roomParam = url.searchParams.get('room');
        if (roomParam && rooms.has(roomParam)) wsPath = `/api/sanguosha/ws?room=${encodeURIComponent(roomParam)}`;
        else if (!roomParam && rooms.size === 1) wsPath = `/api/sanguosha/ws?room=${encodeURIComponent([...rooms.keys()][0])}`;
        const html = body.replace('</head>', `<script>window.__SG_WS_PATH__ = ${JSON.stringify(wsPath)};</script></head>`);
        // 下发机器标识 cookie（缺失时才发；已有则沿用，保证同一浏览器始终同一身份）：
        // WS 升级时插件用它代替客户端 machineId 做同机校验。
        const headers = { 'content-type': MIME['.html'], 'cache-control': 'no-cache' };
        if (!deviceTokenOf(req)) {
          headers['set-cookie'] = `${DEVICE_COOKIE}=${newDeviceToken()}; Path=/api/sanguosha/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`;
        }
        res.writeHead(200, headers);
        res.end(html);
        return;
      }
      // webui 构建资产：assets/ 下的任意静态文件（Vite 产物不止 index-*，还有 chunk/图片/字体），
      // 具体放行规则见 isSafeAssetName（防 ../ 穿越与敏感后缀）。
      if (tail.startsWith('assets/')) {
        const assetName = tail.slice('assets/'.length);
        if (isSafeAssetName(assetName)) {
          return staticFile(req, res, url, `assets/${assetName}`);
        }
      }
      return json(res, 404, { error: '页面不存在' });
    });

    // ── WS 端点：/api/sanguosha/ws?room=<key>（onebot 同款 upgrade 模式） ──
    const onUpgrade = (req, socket, head) => {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      if (url.pathname !== '/api/sanguosha/ws') return;
      const user = sessionUserOf(req, db);
      if (!user) {
        socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n');
        return socket.destroy();
      }
      const roomKey = url.searchParams.get('room') || '';
      const room = rooms.get(roomKey);
      if (!room) {
        socket.write('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n');
        return socket.destroy();
      }
      // 机器标识必须来自插件下发的 cookie：直连 WS（不经对局页、没有合法 cookie）不予放行，
      // 否则攻击者绕开页面直接发 source 就能自选 machineId，等于没修。
      const deviceId = deviceTokenOf(req);
      if (!deviceId) {
        socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        return socket.destroy();
      }
      const wss = roomWsServers.get(roomKey)
        ?? (roomWsServers.set(roomKey, new WebSocketServer({ noServer: true, maxPayload: WS_MAX_PAYLOAD_BYTES })), roomWsServers.get(roomKey));
      const ip = clientIpOf(req);
      wss.handleUpgrade(req, socket, head, (ws) => {
        ws.isAlive = true; // 心跳存活标记；pong 回包时复位（WSS 懒创建，监听必须挂在这里，setup 末尾遍历的是空 map）
        ws.on('pong', () => { ws.isAlive = true; });
        room.wsClients.add(ws);
        room.lastActiveAt = Date.now();
        room.emptySince = null;
        ws.on('close', () => {
          room.wsClients.delete(ws);
          room.lastActiveAt = Date.now();
          if (room.wsClients.size === 0 && room.emptySince === null) room.emptySince = Date.now();
        });
        pipeToGame(ws, room, user, ip, deviceId);
      });
    };
    server.on('upgrade', onUpgrade);

    // 消息透传：WS <-> TCP GameServer（换行 JSON 协议原样复用，join 名强制绑定账号，source 补 IP 与设备标识）。
    function pipeToGame(ws, room, user, ip, deviceId) {
      const tcp = createConnection({ host: '127.0.0.1', port: room.port });
      const parser = new JsonLineParser();
      let tcpReady = false;
      let closed = false;
      const pending = [];
      let pendingChars = 0;
      // 超限/异常时同时断开两端（1009 = Message Too Big，1008 = Policy Violation）。
      const abort = (code, reason) => {
        if (closed) return;
        closed = true;
        pending.length = 0;
        pendingChars = 0;
        tcp.destroy();
        try { ws.close(code, reason); } catch { ws.terminate(); }
      };
      const enqueue = (text) => {
        if (pending.length >= MAX_PENDING_MESSAGES || pendingChars + text.length > MAX_PENDING_CHARS) {
          abort(1008, 'pending queue overflow');
          return false;
        }
        pending.push(text);
        pendingChars += text.length;
        return true;
      };
      const flush = () => {
        while (tcpReady && pending.length > 0 && !tcp.destroyed) {
          const text = pending.shift();
          if (text === undefined) continue;
          pendingChars -= text.length;
          tcp.write(`${text}\n`);
        }
        // 背压：GameServer 读得慢、写缓冲积压过高时断开该连接，避免在插件进程里无限堆积。
        if (!closed && tcp.writableLength > MAX_BUFFERED_BYTES) abort(1008, 'game server backpressure');
      };
      tcp.setEncoding('utf8');
      tcp.on('connect', () => { tcpReady = true; flush(); });
      tcp.on('data', (chunk) => {
        let messages;
        try {
          messages = parser.push(chunk);
        } catch {
          abort(1011, 'bad game server stream');
          return;
        }
        for (const msg of messages) {
          if (closed) return;
          // 慢客户端：浏览器迟迟不读、ws 发送缓冲过高时断开，避免服务端推送在内存里无限积压。
          if (ws.bufferedAmount > MAX_BUFFERED_BYTES) {
            abort(1008, 'client too slow');
            return;
          }
          ws.send(JSON.stringify(msg));
        }
      });
      tcp.on('error', () => abort(1011, 'game server error'));
      tcp.on('close', () => { if (!closed) { closed = true; ws.close(); } });
      // 是否已向 GameServer 发过 source：客户端若故意不发 source，服务端会把它当“未验证连接”
      // 跳过同机校验，因此 join 前必须保证 source 已发（客户端发了就改写它，没发就由插件代发）。
      let sourceSent = false;
      ws.on('message', (raw, isBinary) => {
        if (closed) return;
        // 协议是文本 JSON 行：二进制帧、超出 GameServer 单行上限的消息直接断开，不进缓冲。
        if (isBinary) {
          abort(1003, 'binary frames not supported');
          return;
        }
        let payload = String(raw);
        if (payload.length > MAX_WS_MESSAGE_CHARS) {
          abort(1009, 'message too big');
          return;
        }
        // 换行会被 GameServer 当作行分隔符，拆成多条消息（可借此绕过下面的 join/source 改写），统一拒绝。
        if (payload.includes('\n') || payload.includes('\r')) {
          abort(1008, 'newline in message');
          return;
        }
        try {
          const parsed = JSON.parse(payload);
          if (parsed?.type === 'source') {
            // 不信任客户端 machineId：改用插件下发的设备 cookie 值，改 localStorage 再也绕不过。
            payload = JSON.stringify({ type: 'source', ip, machineId: deviceId });
            sourceSent = true;
          } else if (parsed?.type === 'join') {
            if (!sourceSent) {
              if (!enqueue(JSON.stringify({ type: 'source', ip, machineId: deviceId }))) return;
              sourceSent = true;
            }
            // 自动绑定 polychat 账号：不信任客户端自填名
            payload = JSON.stringify({ type: 'join', name: user.username, version: Number(parsed.version ?? 4) });
          }
        } catch { /* 非 JSON 原样转发（GameServer 会按协议报错） */ }
        if (!enqueue(payload)) return;
        flush();
      });
      ws.on('close', () => { closed = true; tcp.destroy(); });
      ws.on('error', () => { closed = true; tcp.destroy(); });
    }

    // 心跳：WS 心跳 + 空闲房间回收 + 对局结束检测（轮询 GameServer 状态，全玩家掉线也能发现）
    registry.registerHeartbeat(() => {
      for (const [key, room] of rooms) {
        for (const ws of room.wsClients) {
          if (ws.isAlive === false) {
            ws.terminate();
            room.wsClients.delete(ws);
            if (room.wsClients.size === 0 && room.emptySince === null) room.emptySince = Date.now();
            continue;
          }
          ws.isAlive = false;
          ws.ping();
        }
        // 对局结束 → 公告「确认续局」（只公告一次；续局/新开局后复位）
        const result = room.server.getGameResult();
        if (result && !room.gameOverNotified) {
          room.gameOverNotified = true;
          if (cfg.chatEvents) {
            postChatMessage(room.chatRoomId, room.creatorId, `${result.message} 发送 /sanguosha 确认开下一局（对局页玩家保持连接，确认后自动进入新局）。`);
          }
        } else if (!result && room.gameOverNotified) {
          room.gameOverNotified = false;
        }
        // 空闲回收：按「房间连续无人在线」的时长计时（emptySince），不看对局开始了多久。
        // 全员同时掉线时从掉线那一刻起算，至少保留 idleTimeoutMs，GameServer 的 60 秒重连窗口因此始终有效。
        const now = Date.now();
        if (room.wsClients.size === 0) {
          room.emptySince ??= now;
          if (now - room.emptySince > cfg.idleTimeoutMs) void destroyRoom(key, '长时间无人在线');
        } else {
          room.emptySince = null;
        }
      }
    });

    return () => {
      eventBus.off('message:sent', onMessageSent);
      server.off('upgrade', onUpgrade);
      for (const key of [...rooms.keys()]) void destroyRoom(key, '插件停用');
    };
  },
};
