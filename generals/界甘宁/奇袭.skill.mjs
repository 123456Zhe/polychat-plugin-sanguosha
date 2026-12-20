// 由 scripts/build-generals.mjs 从上游 generals/界甘宁/奇袭.skill.ts 转译生成，勿手改。
const blackSources = (ctx, player) => ctx.buildUsableSources(player).filter(
  (source) => (source.origin === "hand" || source.origin === "treasure") && source.card?.color === "black"
);
var skill_default = {
  id: "奇袭",
  displayName: "奇袭",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动奇袭（弃一张黑色牌，弃置一名其他角色一张牌）",
  description: "出牌阶段限一次，你可以将一张黑色牌当【过河拆桥】使用，弃置一名其他角色区域里的一张牌（被弃的牌由引擎随机选择；装备区牌受引擎限制不能用作奇袭来源）。",
  canUse: (ctx, player) => blackSources(ctx, player).length > 0 && !(ctx.skillUsedThisTurn.get(player.id)?.has("奇袭") ?? false),
  getTargets: (ctx, player) => ctx.players.filter((candidate) => candidate.alive && candidate.id !== player.id).map((candidate) => candidate.id),
  play: async (ctx, player, targetId) => {
    const target = ctx.players.find((candidate) => candidate.id === targetId && candidate.alive);
    if (!target) {
      return [`${player.name} 发动奇袭失败：目标不合法`];
    }
    const sources = blackSources(ctx, player);
    if (sources.length === 0) {
      return [`${player.name} 发动奇袭失败：没有黑色牌`];
    }
    const decision = await ctx.decide({
      kind: "choose-discard",
      requestId: ctx.nextInteractionId(),
      playerId: player.id,
      reason: "奇袭：选择一张黑色牌当【过河拆桥】使用",
      sources,
      count: 1,
      allowPass: false
    });
    if (decision.choice !== "card") {
      return [`${player.name} 发动奇袭失败：未选择黑色牌`];
    }
    const removed = await ctx.removeUsableCardBySourceId(player, decision.sourceId);
    const logs = [];
    if (!removed) {
      logs.push(`${player.name} 发动奇袭失败：所选牌已不在可用区域中`);
      return logs;
    }
    logs.push(`${player.name} 将一张黑色牌当【过河拆桥】使用，指定 ${target.name}`);
    await ctx.discardCards([removed], player, "弃置", logs);
    logs.push(...await ctx.removeRandomCardFromPlayer(target, "弃置", void 0));
    ctx.markSkillUsed(player.id, "奇袭");
    return logs;
  }
};
export {
  skill_default as default
};
