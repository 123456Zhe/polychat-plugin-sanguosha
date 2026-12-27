// 由 scripts/build-generals.mjs 从上游 generals/曹性/流矢.skill.ts 转译生成，勿手改。
import { liushiAffected, markLiushiHit } from "./流矢-state.js";
const pendingLiushi = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "流矢",
  displayName: "流矢",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动流矢（将一张红桃牌置于牌堆顶，视为使用一张【杀】）",
  description: "出牌阶段，你可以将一张红桃牌置于牌堆顶，视为对一名角色使用一张【杀】（不计入次数且无距离限制）。若此【杀】造成伤害，该角色手牌上限-1。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    return ctx.buildUsableSources(player).some((source) => source.card !== void 0 && source.card.suit === "heart");
  },
  getTargets: (ctx, player) => ctx.players.filter((candidate) => candidate.alive && candidate.id !== player.id).map((candidate) => candidate.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find(
      (candidate) => candidate.id === targetId && candidate.alive
    );
    if (!target) {
      return [`${player.name} 发动【流矢】失败：目标不合法`];
    }
    const sources = ctx.buildUsableSources(player).filter((source) => source.card !== void 0 && source.card.suit === "heart");
    if (sources.length === 0) {
      return [`${player.name} 发动【流矢】失败：没有红桃牌可置于牌堆顶`];
    }
    const pick = await ctx.decide({
      kind: "choose-discard",
      requestId: ctx.nextInteractionId(),
      playerId: player.id,
      reason: "【流矢】：选择一张红桃牌置于牌堆顶（放弃则不发动）",
      sources,
      count: 1,
      allowPass: true,
      passLabel: "放弃发动"
    });
    if (pick.choice !== "card") {
      return [`${player.name} 放弃发动【流矢】`];
    }
    const heartCard = await ctx.removeUsableCardBySourceId(player, pick.sourceId);
    if (!heartCard) {
      return [`${player.name} 发动【流矢】失败：未找到所选红桃牌`];
    }
    ctx.placeCardsOnTop([heartCard]);
    logs.push(`${player.name} 发动【流矢】，将一张红桃牌置于牌堆顶，视为对 ${target.name} 使用一张【杀】`);
    const syntheticId = `liushi:${heartCard.id}`;
    ctx.addSlashBonus(player, {
      uncountedIf: (card) => card?.id === syntheticId
    });
    const pending = { slashId: syntheticId, targetId: target.id, damaged: false };
    pendingLiushi.set(player, pending);
    try {
      logs.push(
        ...await ctx.useSlash(player, target, {
          card: { id: syntheticId, type: "杀", color: "red", suit: "heart", rank: heartCard.rank }
        })
      );
    } finally {
      if (pendingLiushi.get(player) === pending) pendingLiushi.delete(player);
    }
    if (pending.damaged && target.alive) {
      ctx.addHandLimitDelta(target, -1);
      markLiushiHit(player, target);
      ctx.setPublicStatus(
        target,
        "engine:hand-limit-delta",
        `流矢·手牌上限-${liushiAffected.get(target)?.delta ?? 1}`
      );
      logs.push(`${player.name} 的【流矢】造成伤害，${target.name} 的手牌上限-1`);
    }
    return logs;
  },
  onTrigger: {
    // 来源（曹性）持有流矢，默认过滤即可触发，无需 globalHook。
    after_damage: (_ctx, payload) => {
      const source = payload.source;
      const target = payload.target;
      if (!source || !target) return;
      const pending = pendingLiushi.get(source);
      if (!pending || pending.targetId !== target.id) return;
      if (payload.card?.id !== pending.slashId) return;
      if ((payload.damage ?? 0) <= 0) return;
      pending.damaged = true;
    }
  }
};
export {
  skill_default as default
};
