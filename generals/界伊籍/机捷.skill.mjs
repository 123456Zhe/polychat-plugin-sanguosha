// 由 scripts/build-generals.mjs 从上游 generals/界伊籍/机捷.skill.ts 转译生成，勿手改。
const SKILL_ID = "界伊籍/机捷";
var skill_default = {
  id: "机捷",
  displayName: "机捷",
  kind: "active",
  requiresTarget: false,
  label: "发动【机捷】（观看牌堆底的一张牌，然后交给任意角色）",
  description: "出牌阶段限一次，你可以观看牌堆底的一张牌，然后交给任意角色。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    return (ctx.skillCountsThisTurn.get(player.id)?.get(SKILL_ID) ?? 0) < 1;
  },
  play: async (ctx, player) => {
    const logs = [];
    const bottom = ctx.peekBottomCards(1);
    if (bottom.length === 0) {
      return [`${player.name} 发动【机捷】失败：牌堆底没有牌`];
    }
    const drawn = ctx.drawBottomCards(1);
    if (drawn.length === 0) {
      return [`${player.name} 发动【机捷】失败：牌堆底没有牌`];
    }
    const card = drawn[0];
    player.hand.push(card);
    logs.push(`${player.name} 发动【机捷】，观看牌堆底的一张牌：${card.type}`);
    const recipients = [
      ...ctx.players.filter((candidate) => candidate.alive && candidate.id !== player.id),
      ...ctx.players.filter((candidate) => candidate.alive && candidate.id === player.id)
    ];
    const pick = await ctx.decide({
      kind: "choose-discard",
      requestId: ctx.nextInteractionId(),
      playerId: player.id,
      reason: "【机捷】：选择一名角色，将牌堆底的这张牌交给其",
      sources: recipients.map((candidate) => ({
        sourceId: candidate.id,
        label: candidate.name
      })),
      count: 1,
      allowPass: false
    });
    if (pick.choice !== "card") {
      return [`${player.name} 发动【机捷】失败：未选择接收者`];
    }
    const target = ctx.players.find(
      (candidate) => candidate.id === pick.sourceId && candidate.alive
    );
    if (!target) {
      return [`${player.name} 发动【机捷】失败：接收者不合法`];
    }
    await ctx.giveCards(player, target, [card], "机捷", logs);
    const counts = ctx.skillCountsThisTurn.get(player.id) ?? /* @__PURE__ */ new Map();
    counts.set(SKILL_ID, (counts.get(SKILL_ID) ?? 0) + 1);
    ctx.skillCountsThisTurn.set(player.id, counts);
    ctx.markSkillUsed(player.id, SKILL_ID);
    logs.push(`${player.name} 的【机捷】将牌堆底的一张牌交给了 ${target.name}`);
    return logs;
  }
};
export {
  skill_default as default
};
