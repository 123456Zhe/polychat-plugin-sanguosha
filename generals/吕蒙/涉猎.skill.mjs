// 由 scripts/build-generals.mjs 从上游 generals/吕蒙/涉猎.skill.ts 转译生成，勿手改。
const SUIT_NAMES = { heart: "红桃", diamond: "方片", club: "梅花", spade: "黑桃", none: "无花色" };
const describe = (card) => `${SUIT_NAMES[card.suit]}${card.rank} ${card.type}`;
const isSheLieSuit = (card) => card.suit === "spade" || card.suit === "club";
var skill_default = {
  id: "涉猎",
  displayName: "涉猎",
  kind: "active",
  requiresTarget: true,
  label: "发动涉猎（看牌堆顶 5 张，黑桃/梅花可交给其他角色，其余置顶）",
  description: "出牌阶段限一次：观看牌堆顶的 5 张牌（不足则全看），将其中任意数量的黑桃/梅花牌交给一名其他角色，其余以任意顺序置于牌堆顶。",
  canUse: (ctx, player) => !(ctx.skillUsedThisTurn.get(player.id)?.has("涉猎") ?? false),
  getTargets: (ctx, player) => ctx.players.filter((candidate) => candidate.alive && candidate.id !== player.id).map((candidate) => candidate.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const drawn = ctx.drawTopCards(5);
    if (drawn.length === 0) {
      return [`${player.name} 发动涉猎，但牌堆已空`];
    }
    logs.push(`${player.name} 发动涉猎，观看牌堆顶 ${drawn.length} 张牌`);
    const target = ctx.players.find((candidate) => candidate.id === targetId && candidate.alive);
    const giveable = drawn.filter(isSheLieSuit);
    const remaining = [...drawn];
    const given = [];
    while (giveable.length > 0 && target) {
      const sources = giveable.map((card) => ({
        sourceId: `shelie:${card.id}`,
        origin: "hand",
        card,
        label: describe(card)
      }));
      const decision = await ctx.decide({
        kind: "choose-discard",
        requestId: ctx.nextInteractionId(),
        playerId: player.id,
        reason: `涉猎：选择要交给 ${target.name} 的黑桃/梅花牌（可跳过）`,
        sources,
        count: 1,
        allowPass: true,
        passLabel: "不再交牌"
      });
      if (decision.choice !== "card") {
        break;
      }
      const picked = giveable.find((card) => card.id === decision.sourceId.slice("shelie:".length));
      if (!picked) {
        break;
      }
      giveable.splice(giveable.indexOf(picked), 1);
      remaining.splice(remaining.indexOf(picked), 1);
      given.push(picked);
    }
    if (target && given.length > 0) {
      target.hand.push(...given);
      logs.push(`${player.name} 将 ${given.map(describe).join("、")} 交给 ${target.name}`);
    }
    const ordered = [];
    while (remaining.length > 0) {
      const sources = remaining.map((card) => ({
        sourceId: `shelie-top:${card.id}`,
        origin: "hand",
        card,
        label: describe(card)
      }));
      const decision = await ctx.decide({
        kind: "choose-discard",
        requestId: ctx.nextInteractionId(),
        playerId: player.id,
        reason: "涉猎：按从上到下的顺序选择置于牌堆顶的牌",
        sources,
        count: 1,
        allowPass: true,
        passLabel: "剩余保持原序"
      });
      if (decision.choice !== "card") {
        break;
      }
      const picked = remaining.find((card) => card.id === decision.sourceId.slice("shelie-top:".length));
      if (!picked) {
        break;
      }
      remaining.splice(remaining.indexOf(picked), 1);
      ordered.push(picked);
    }
    ctx.placeCardsOnTop([...ordered, ...remaining]);
    ctx.markSkillUsed(player.id, "涉猎");
    logs.push(`${player.name} 的涉猎结束：${given.length} 张交出，${ordered.length + remaining.length} 张置于牌堆顶`);
    return logs;
  }
};
export {
  skill_default as default
};
