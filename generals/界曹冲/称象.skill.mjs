// 由 scripts/build-generals.mjs 从上游 generals/界曹冲/称象.skill.ts 转译生成，勿手改。
function pickSubset(cards) {
  const n = cards.length;
  let best = [];
  let bestSum = 0;
  const total = 1 << n;
  for (let mask = 0; mask < total; mask += 1) {
    const subset = [];
    let sum = 0;
    for (let i = 0; i < n; i += 1) {
      if (mask & 1 << i) {
        const card = cards[i];
        subset.push(card);
        sum += card.rank;
      }
    }
    if (sum > 13) continue;
    if (sum > bestSum || sum === bestSum && subset.length > best.length) {
      best = subset;
      bestSum = sum;
    }
  }
  const keptIds = new Set(best.map((c) => c.id));
  const rest = cards.filter((c) => !keptIds.has(c.id));
  return { kept: best, rest };
}
function fmt(c) {
  return `${c.type}${c.rank}`;
}
var skill_default = {
  id: "称象",
  displayName: "称象",
  kind: "triggered",
  description: "当你受到伤害后，你可以亮出牌堆顶的四张牌，然后你获得其中的任意张点数之和不大于13的牌。",
  triggers: ["after_damage"],
  onTrigger: {
    after_damage: async (ctx, payload, logs) => {
      const target = payload.target;
      if (!target || !target.alive) return;
      if (!ctx.hasSkill(target, "界曹冲/称象")) return;
      if (!await ctx.shouldActivateOptionalEffect(target, "界曹冲/称象")) return;
      const revealed = ctx.drawTopCards(4);
      if (revealed.length === 0) {
        logs.push(`${target.name} 发动，但牌堆顶无牌`);
        return;
      }
      const { kept, rest } = pickSubset(revealed);
      target.hand.push(...kept);
      ctx.discardPile.push(...rest);
      logs.push(
        `${target.name} 发动，亮出牌堆顶 ${revealed.map(fmt).join("、")}，获得 ${kept.map(fmt).join("、")}，其余置入弃牌堆`
      );
    }
  }
};
export {
  skill_default as default
};
