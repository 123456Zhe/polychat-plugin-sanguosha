// 由 scripts/build-generals.mjs 从上游 generals/界鲁肃/缔盟.skill.ts 转译生成，勿手改。
const pickExtreme = (candidates, pickMax) => {
  if (candidates.length === 0) {
    return void 0;
  }
  const sorted = [...candidates].sort((a, b) => {
    const diff = pickMax ? b.hand.length - a.hand.length : a.hand.length - b.hand.length;
    if (diff !== 0) {
      return diff;
    }
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  return sorted[0];
};
const findPair = (ctx, actor) => {
  const others = ctx.players.filter((p) => p.alive && p.id !== actor.id);
  if (others.length < 2) {
    return void 0;
  }
  const most = pickExtreme(others, true);
  const fewest = pickExtreme(others, false);
  if (most.id === fewest.id || most.hand.length === fewest.hand.length) {
    return void 0;
  }
  return [most, fewest];
};
var skill_default = {
  id: "缔盟",
  displayName: "缔盟",
  kind: "active",
  requiresTarget: false,
  targetIntent: "ally",
  label: "发动缔盟（令手牌最多者与最少者交换手牌，每回合限一次）",
  description: "出牌阶段限一次：令两名手牌数不同的其他角色交换手牌（自动选手牌最多者与最少者）。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") {
      return false;
    }
    if (ctx.skillUsedThisTurn.get(player.id)?.has("缔盟")) {
      return false;
    }
    return findPair(ctx, player) !== void 0;
  },
  play: async (ctx, player) => {
    const pair = findPair(ctx, player);
    if (!pair) {
      return [`${player.name} 发动缔盟失败：没有手牌数不同的两名其他角色`];
    }
    const [most, fewest] = pair;
    const mostCount = most.hand.length;
    const fewestCount = fewest.hand.length;
    ctx.markSkillUsed(player.id, "缔盟");
    const mostCards = most.hand.splice(0, most.hand.length);
    const fewestCards = fewest.hand.splice(0, fewest.hand.length);
    most.hand.push(...fewestCards);
    fewest.hand.push(...mostCards);
    return [
      `${player.name} 发动缔盟，${most.name}（${mostCount} 张）与${fewest.name}（${fewestCount} 张）交换手牌`
    ];
  }
};
export {
  skill_default as default
};
