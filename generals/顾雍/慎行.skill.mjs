// 由 scripts/build-generals.mjs 从上游 generals/顾雍/慎行.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "慎行",
  displayName: "慎行",
  kind: "active",
  description: "出牌阶段，你可以弃置两张牌，然后摸一张牌。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    return player.hand.length >= 2;
  },
  play: async (ctx, player) => {
    const logs = [];
    const sources = ctx.buildUsableSources(player).filter((s) => s.origin === "hand");
    const discarded = await ctx.requestDiscardSelection(player, 2, "慎行：弃置两张牌", sources);
    if (discarded.length < 2) {
      logs.push(`${player.name} 发动【慎行】失败：未弃足两张牌`);
      return logs;
    }
    for (const card of discarded) {
      await ctx.discardCards([card], player, "弃置", logs);
    }
    ctx.drawCards(player.id, 1);
    logs.push(
      `${player.name} 发动【慎行】，弃置 ${discarded.map((c) => `${c.type}${c.rank}`).join("、")}，摸一张牌`
    );
    return logs;
  }
};
export {
  skill_default as default
};
