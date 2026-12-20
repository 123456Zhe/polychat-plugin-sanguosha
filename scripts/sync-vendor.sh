#!/usr/bin/env bash
# 从 CLI-SanGuoSha 仓库重建 vendor 快照（编译产物 + rules.md + webui + 武将包 generals/）。
# 用法：GAME_REPO=/path/to/CLI-SanGuoSha ./scripts/sync-vendor.sh
set -euo pipefail

GAME_REPO="${GAME_REPO:-${1:-}}"
if [[ -z "$GAME_REPO" || ! -d "$GAME_REPO" ]]; then
  echo "用法: GAME_REPO=/path/to/CLI-SanGuoSha $0" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="$GAME_REPO/dist"

(cd "$GAME_REPO" && npm run build)

mkdir -p "$ROOT"/vendor/{engine,agent,network,devlog} "$ROOT"/webui
# 同步编译产物：用通配符全量拷贝（跳过 *.test.js），避免上游新增文件时硬编码列表遗漏导致插件加载失败
sync_js_dir() {
  for f in "$DIST/$1/"*.js; do
    case "$(basename "$f")" in
      *.test.js) ;;
      *) cp "$f" "$ROOT/vendor/$2/" ;;
    esac
  done
}
sync_js_dir engine engine
sync_js_dir agent agent
sync_js_dir network network
cp "$DIST/devlog/ailog.js" "$ROOT/vendor/devlog/"
cp "$GAME_REPO/rules.md" "$ROOT/rules.md"
# 新版 webui 是 Vue 3 + Vite 产物，输出在 webui/dist/（index.html + assets/）
rm -rf "$ROOT/webui" && mkdir -p "$ROOT/webui/assets"
cp "$GAME_REPO/webui/dist/index.html" "$ROOT/webui/"
cp "$GAME_REPO/webui/dist/assets/"* "$ROOT/webui/assets/"
# 外部武将包：上游 generals/ 是 TS 源码（.skill.ts 依赖 tsx 运行时），插件是纯 node 进程，
# 因此用上游的 esbuild 转译成 .skill.mjs / .js 再放进插件根目录 generals/（index.js 建房前加载）。
# 需先在 GAME_REPO 执行过 npm install（auto-sync.sh 已做）。
node "$ROOT/scripts/build-generals.mjs" "$GAME_REPO" "$ROOT/generals"
# 记录快照来源（上游 commit + 同步时间），供核对版本
{
  echo "upstream: $(cd "$GAME_REPO" && git rev-parse HEAD 2>/dev/null || echo unknown)"
  echo "synced_at: $(date -u '+%Y-%m-%dT%H:%M:%SZ')"
} > "$ROOT/vendor/VENDOR_VERSION"

echo "vendor 快照已更新（engine/agent/network/devlog + rules.md + webui + generals）"
