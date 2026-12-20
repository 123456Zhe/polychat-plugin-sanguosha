// 由 scripts/build-generals.mjs 从上游 generals/界太史慈/天义.skill.ts 转译生成，勿手改。
const SKILL_ID = "界太史慈/天义";
const tianyiWon = /* @__PURE__ */ new WeakSet();
const usedCount = (ctx, playerId) => ctx.skillCountsThisTurn.get(playerId)?.get("天义") ?? 0;
const markUsed = (ctx, playerId) => {
  const counts = ctx.skillCountsThisTurn.get(playerId) ?? /* @__PURE__ */ new Map();
  counts.set("天义", (counts.get("天义") ?? 0) + 1);
  ctx.skillCountsThisTurn.set(playerId, counts);
  ctx.markSkillUsed(playerId, "天义");
};
var skill_default = {
  id: "天义",
  displayName: "天义",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动天义（与一名其他角色拼点）",
  description: "出牌阶段限一次，你可以与一名角色拼点，若你赢，本回合你使用【杀】无距离限制、次数上限和目标上限均+1；若你没赢，本回合你不能使用【杀】。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if (player.hand.length === 0) return false;
    if (usedCount(ctx, player.id) > 0) return false;
    return ctx.players.some(
      (candidate) => candidate.alive && candidate.id !== player.id && candidate.hand.length > 0
    );
  },
  getTargets: (ctx, player) => ctx.players.filter((candidate) => candidate.alive && candidate.id !== player.id && candidate.hand.length > 0).map((candidate) => candidate.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find(
      (candidate) => candidate.id === targetId && candidate.alive
    );
    if (!target || usedCount(ctx, player.id) > 0) {
      return [`${player.name} 发动【天义】失败：目标不合法或本回合已发动过`];
    }
    if (player.hand.length === 0 || target.hand.length === 0) {
      return [`${player.name} 发动【天义】失败：一方没有手牌，无法拼点`];
    }
    const result = await ctx.pindian(player, target, logs);
    if (!result) {
      return [`${player.name} 与 ${target.name} 拼点失败：一方没有手牌`];
    }
    markUsed(ctx, player.id);
    if (result.winner.id === player.id) {
      ctx.addSlashBonus(player, { extraUses: 1, ignoreDistance: true, extraTargets: 1 });
      tianyiWon.add(player);
      ctx.setPublicStatus(player, SKILL_ID, "天义获胜");
      logs.push(
        `${player.name} 的【天义】拼点获胜：本回合使用【杀】无距离限制、次数上限+1、目标上限+1`
      );
    } else {
      tianyiWon.delete(player);
      ctx.setPublicStatus(player, SKILL_ID, null);
      ctx.banSlashForTurn(player);
      logs.push(`${player.name} 的【天义】拼点落败：本回合不能使用【杀】`);
    }
    return logs;
  },
  onTrigger: {
    turn_start: (ctx, payload) => {
      if (payload.actor) {
        tianyiWon.delete(payload.actor);
        ctx.setPublicStatus(payload.actor, SKILL_ID, null);
      }
    },
    // 获胜加成只限自己回合：回合结束即清公开状态，不残留到他人回合误导。
    end_phase_start: (ctx, payload) => {
      if (payload.actor && ctx.hasSkill(payload.actor, SKILL_ID)) {
        ctx.setPublicStatus(payload.actor, SKILL_ID, null);
      }
    },
    slash_additional_targets: async (ctx, payload, logs) => {
      const source = payload.source;
      if (!source || !tianyiWon.has(source)) return;
      if (source.id !== ctx.currentPlayer.id) return;
      if (!payload.targets) return;
      const candidates = ctx.players.filter(
        (player) => player.alive && player.id !== source.id && player.id !== payload.target?.id
      );
      if (candidates.length === 0) return;
      const sources = candidates.map((player) => ({
        sourceId: `tianyi:${player.id}`,
        origin: "hand",
        label: player.name
      }));
      const decision = await ctx.decide({
        kind: "choose-discard",
        requestId: ctx.nextInteractionId(),
        playerId: source.id,
        reason: "【天义】：是否为本次【杀】多选择一个目标？",
        sources,
        count: 1,
        allowPass: true,
        passLabel: "不追加目标"
      });
      if (decision.choice !== "card") return;
      const extraId = decision.sourceId.slice("tianyi:".length);
      const extra = candidates.find((player) => player.id === extraId);
      if (!extra) return;
      payload.targets.push(extra);
      logs.push(`${source.name} 的【天义】：本次【杀】追加目标 ${extra.name}`);
    }
  }
};
export {
  skill_default as default
};
