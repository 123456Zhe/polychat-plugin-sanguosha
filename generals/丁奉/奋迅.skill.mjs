// 由 scripts/build-generals.mjs 从上游 generals/丁奉/奋迅.skill.ts 转译生成，勿手改。
const SKILL_ID = "丁奉/奋迅";
const fenxunTarget = /* @__PURE__ */ new WeakMap();
const fenxunDamaged = /* @__PURE__ */ new WeakSet();
const usedCount = (ctx, playerId) => ctx.skillCountsThisTurn.get(playerId)?.get("奋迅") ?? 0;
const markUsed = (ctx, playerId) => {
  const counts = ctx.skillCountsThisTurn.get(playerId) ?? /* @__PURE__ */ new Map();
  counts.set("奋迅", (counts.get("奋迅") ?? 0) + 1);
  ctx.skillCountsThisTurn.set(playerId, counts);
  ctx.markSkillUsed(playerId, "奋迅");
};
var skill_default = {
  id: "奋迅",
  displayName: "奋迅",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动奋迅（本回合与一名其他角色的距离视为1）",
  description: "出牌阶段限一次，你可以选择一名其他角色，然后本回合你计算与其的距离视为1；若你直到回合结束时未对其造成过伤害，你弃置一张牌。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if (usedCount(ctx, player.id) > 0) return false;
    return ctx.players.some((candidate) => candidate.alive && candidate.id !== player.id);
  },
  getTargets: (ctx, player) => ctx.players.filter((candidate) => candidate.alive && candidate.id !== player.id).map((candidate) => candidate.id),
  play: async (ctx, player, targetId) => {
    const target = ctx.players.find(
      (candidate) => candidate.id === targetId && candidate.alive
    );
    if (!target || usedCount(ctx, player.id) > 0) {
      return [`${player.name} 发动【奋迅】失败：目标不合法或本回合已发动过`];
    }
    ctx.setDistanceForTurn(player, target, 1);
    fenxunTarget.set(player, target.id);
    ctx.setPublicStatus(player, SKILL_ID, `奋迅·未伤${target.name}则回合结束弃牌`);
    markUsed(ctx, player.id);
    return [
      `${player.name} 发动【奋迅】：本回合与 ${target.name} 的距离视为 1（若回合结束时未对其造成过伤害，弃置一张牌）`
    ];
  },
  onTrigger: {
    turn_start: (ctx, payload) => {
      if (payload.actor) {
        fenxunTarget.delete(payload.actor);
        fenxunDamaged.delete(payload.actor);
        ctx.setPublicStatus(payload.actor, SKILL_ID, null);
      }
    },
    after_damage: (ctx, payload) => {
      const source = payload.source;
      const target = payload.target;
      if (!source || !target) return;
      const marked = fenxunTarget.get(source);
      if (marked === void 0 || marked !== target.id) return;
      fenxunDamaged.add(source);
      ctx.setPublicStatus(source, SKILL_ID, null);
    },
    end_phase_start: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      const targetId = fenxunTarget.get(actor);
      ctx.setPublicStatus(actor, SKILL_ID, null);
      if (targetId === void 0) return;
      fenxunTarget.delete(actor);
      const target = ctx.players.find((player) => player.id === targetId);
      if (!target || !target.alive) return;
      if (fenxunDamaged.has(actor)) {
        fenxunDamaged.delete(actor);
        return;
      }
      fenxunDamaged.delete(actor);
      if (actor.hand.length === 0) {
        logs.push(`${actor.name} 的【奋迅】：回合结束时未对 ${target.name} 造成过伤害，但没有手牌可弃`);
        return;
      }
      const picked = await ctx.requestDiscardSelection(
        actor,
        1,
        `【奋迅】：回合结束时未对 ${target.name} 造成过伤害，弃置一张牌`
      );
      if (picked.length > 0) {
        await ctx.discardCards(picked, actor, "弃置", logs);
        logs.push(`${actor.name} 的【奋迅】：回合结束时未对 ${target.name} 造成过伤害，弃置一张牌`);
      }
    }
  }
};
export {
  skill_default as default
};
