// 由 scripts/build-generals.mjs 从上游 generals/界糜竺/资援.skill.ts 转译生成，勿手改。
function findThirteenSubset(hand) {
  const dp = Array.from({ length: 14 }, () => null);
  dp[0] = [];
  for (const card of hand) {
    if (card.rank > 13) continue;
    for (let sum = 13 - card.rank; sum >= 0; sum -= 1) {
      const prev = dp[sum] ?? null;
      if (prev === null) continue;
      const next = dp[sum + card.rank] ?? null;
      if (next === null || prev.length + 1 < next.length) {
        dp[sum + card.rank] = [...prev, card];
      }
    }
  }
  return dp[13] ?? null;
}
function fmt(c) {
  return `${c.type}${c.rank}`;
}
var skill_default = {
  id: "资援",
  displayName: "资援",
  kind: "active",
  description: "出牌阶段限一次，你可以将任意张点数之和为13的手牌交给一名其他角色，然后该角色回复1点体力。",
  requiresTarget: true,
  targetIntent: "ally",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if (ctx.skillUsedThisTurn.get(player.id)?.has("资援")) return false;
    if (findThirteenSubset(player.hand) === null) return false;
    return ctx.players.some((p) => p.alive && p.id !== player.id);
  },
  getTargets: (ctx, player) => ctx.players.filter((p) => p.alive && p.id !== player.id).map((p) => p.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find((p) => p.id === targetId);
    if (!target || !target.alive) {
      logs.push(`${player.name} 发动【资援】失败：未选中有效角色`);
      return logs;
    }
    const subset = findThirteenSubset(player.hand);
    if (subset === null) {
      logs.push(`${player.name} 发动【资援】失败：手牌中无点数之和为13的子集`);
      return logs;
    }
    const subsetIds = new Set(subset.map((c) => c.id));
    const indices = [];
    player.hand.forEach((c, i) => {
      if (subsetIds.has(c.id)) indices.push(i);
    });
    indices.sort((a, b) => b - a);
    const given = [];
    for (const i of indices) {
      const card = await ctx.removeHandCardAt(player, i, logs);
      if (card) given.push(card);
    }
    target.hand.push(...given);
    const beforeHp = target.hp;
    target.hp = Math.min(
      target.maxHp,
      target.hp + 1
    );
    ctx.markSkillUsed(player.id, "资援");
    logs.push(
      `${player.name} 发动【资援】，将 ${given.map(fmt).join("、")} 交给 ${target.name}，${target.name}回复 1 点体力（${beforeHp}→${target.hp}）`
    );
    return logs;
  }
};
export {
  skill_default as default
};
