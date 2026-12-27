// 由 scripts/build-generals.mjs 从上游 generals/界黄盖/苦肉.skill.ts 转译生成，勿手改。
const SKILL_ID = "界黄盖/苦肉";
var skill_default = {
  id: "苦肉",
  displayName: "苦肉",
  kind: "active",
  requiresTarget: false,
  label: "发动【苦肉】（弃置一张牌，然后失去 1 点体力）",
  description: "出牌阶段限一次，你可以弃置一张牌，然后失去1点体力。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if ((ctx.skillCountsThisTurn.get(player.id)?.get(SKILL_ID) ?? 0) >= 1) return false;
    return ctx.buildAnyDiscardSources(player).length > 0;
  },
  play: async (ctx, player) => {
    const logs = [];
    const discardLogs = [];
    const discarded = await ctx.requestDiscardAnyCard(
      player,
      "【苦肉】：弃置一张牌（含装备区），然后失去 1 点体力（放弃则不发动）",
      discardLogs,
      true
    );
    if (!discarded) {
      return [`${player.name} 放弃发动【苦肉】`];
    }
    const counts = ctx.skillCountsThisTurn.get(player.id) ?? /* @__PURE__ */ new Map();
    counts.set(SKILL_ID, (counts.get(SKILL_ID) ?? 0) + 1);
    ctx.skillCountsThisTurn.set(player.id, counts);
    ctx.markSkillUsed(player.id, SKILL_ID);
    logs.push(`${player.name} 发动【苦肉】：弃置 ${discarded.type}，失去 1 点体力`);
    logs.push(...discardLogs);
    await ctx.loseHp(player, 1, "苦肉", logs);
    logs.push(...await ctx.resolveDeaths());
    logs.push(...ctx.resolveWinner());
    await ctx.advanceIfCurrentPlayerDead(logs);
    return logs;
  }
};
export {
  skill_default as default
};
