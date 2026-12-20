// 由 scripts/build-generals.mjs 从上游 generals/界周瑜/反间.skill.ts 转译生成，勿手改。
const SKILL_ID = "界周瑜/反间";
const SUIT_NAMES = { heart: "红桃", diamond: "方片", club: "梅花", spade: "黑桃", none: "无花色" };
const usedCount = (ctx, playerId) => ctx.skillCountsThisTurn.get(playerId)?.get("反间") ?? 0;
const markUsed = (ctx, playerId) => {
  const counts = ctx.skillCountsThisTurn.get(playerId) ?? /* @__PURE__ */ new Map();
  counts.set("反间", (counts.get("反间") ?? 0) + 1);
  ctx.skillCountsThisTurn.set(playerId, counts);
  ctx.markSkillUsed(playerId, "反间");
};
var skill_default = {
  id: "反间",
  displayName: "反间",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动反间（展示一张手牌交给一名其他角色）",
  description: "出牌阶段限一次，你可以展示一张手牌并交给一名其他角色，令其选择一项：1. 展示所有手牌，然后弃置与此牌花色相同的所有牌；2. 失去1点体力。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if (player.hand.length === 0) return false;
    if (usedCount(ctx, player.id) > 0) return false;
    return ctx.players.some(
      (candidate) => candidate.alive && candidate.id !== player.id
    );
  },
  getTargets: (ctx, player) => ctx.players.filter((candidate) => candidate.alive && candidate.id !== player.id).map((candidate) => candidate.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find(
      (candidate) => candidate.id === targetId && candidate.alive
    );
    if (!target || usedCount(ctx, player.id) > 0) {
      return [`${player.name} 发动【反间】失败：目标不合法或本回合已发动过`];
    }
    if (player.hand.length === 0) {
      return [`${player.name} 发动【反间】失败：没有手牌可展示`];
    }
    const sources = ctx.buildUsableSources(player).filter((source) => source.origin === "hand" && source.card !== void 0);
    if (sources.length === 0) {
      return [`${player.name} 发动【反间】失败：没有手牌可展示`];
    }
    const pick = await ctx.decide({
      kind: "choose-discard",
      requestId: ctx.nextInteractionId(),
      playerId: player.id,
      reason: "【反间】：选择一张手牌展示并交给目标",
      sources,
      count: 1,
      allowPass: true,
      passLabel: "放弃发动"
    });
    if (pick.choice !== "card") {
      return [`${player.name} 放弃发动【反间】`];
    }
    const card = await ctx.removeUsableCardBySourceId(player, pick.sourceId);
    if (!card) {
      return [`${player.name} 发动【反间】失败：未找到所选手牌`];
    }
    target.hand.push(card);
    markUsed(ctx, player.id);
    logs.push(
      `${player.name} 发动【反间】，展示 ${SUIT_NAMES[card.suit]}${card.rank} ${card.type} 并交给 ${target.name}`
    );
    const choice = await ctx.decide({
      kind: "optional-effect",
      requestId: ctx.nextInteractionId(),
      playerId: target.id,
      effect: "界周瑜/反间弃置同花色",
      reason: `【反间】：展示所有手牌并弃置与${SUIT_NAMES[card.suit]}花色相同的所有牌（是），还是失去 1 点体力（否）？`
    });
    if (choice.choice === "effect" && choice.enabled) {
      const shown = target.hand.map((c) => `${SUIT_NAMES[c.suit]}${c.rank} ${c.type}`).join("、");
      const sameSuit = target.hand.filter((c) => c.suit === card.suit);
      const discarded = [];
      for (const doomed of sameSuit) {
        const index = target.hand.findIndex((c) => c.id === doomed.id);
        if (index < 0) continue;
        const removed = await ctx.removeHandCardAt(target, index, logs);
        if (removed) discarded.push(removed);
      }
      if (discarded.length > 0) {
        await ctx.discardCards(discarded, target, "弃置", logs);
      }
      logs.push(
        `${target.name} 选择展示所有手牌（${shown || "无牌"}），弃置其中与${SUIT_NAMES[card.suit]}花色相同的 ${discarded.length} 张牌`
      );
    } else {
      target.hp -= 1;
      logs.push(`${target.name} 选择失去 1 点体力（剩余 ${target.hp}）`);
      logs.push(...await ctx.resolveDeaths());
      logs.push(...ctx.resolveWinner());
      await ctx.advanceIfCurrentPlayerDead(logs);
    }
    return logs;
  }
};
export {
  skill_default as default
};
