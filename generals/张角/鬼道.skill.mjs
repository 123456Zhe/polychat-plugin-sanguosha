// 由 scripts/build-generals.mjs 从上游 generals/张角/鬼道.skill.ts 转译生成，勿手改。
const SUIT_NAMES = { heart: "红桃", diamond: "方片", club: "梅花", spade: "黑桃", none: "无花色" };
const describe = (card) => `${SUIT_NAMES[card.suit]}${card.rank} ${card.type}`;
var skill_default = {
  id: "鬼道",
  displayName: "鬼道",
  kind: "triggered",
  optional: true,
  triggers: ["judgment"],
  description: "当你的判定牌生效前，你可以打出一张黑色手牌（黑桃/梅花）替换之。",
  onTrigger: {
    judgment: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, "张角/鬼道")) {
        return;
      }
      const current = payload.judgmentCard;
      if (!current) {
        return;
      }
      const candidates = actor.hand.map((card, index2) => ({ card, index: index2 })).filter((item) => item.card.color === "black");
      if (candidates.length === 0) {
        return;
      }
      const decision = await ctx.decide({
        kind: "choose-discard",
        requestId: ctx.nextInteractionId(),
        playerId: actor.id,
        reason: `${payload.reason ?? "判定"}：${actor.name} 是否发动鬼道，打出一张黑色手牌替换判定牌？`,
        sources: candidates.map((item) => ({
          sourceId: `guidao:${item.card.id}`,
          origin: "hand",
          card: item.card,
          label: describe(item.card)
        })),
        count: 1,
        allowPass: true,
        passLabel: "不发动鬼道"
      });
      if (decision.choice !== "card") {
        return;
      }
      const picked = candidates.find((item) => `guidao:${item.card.id}` === decision.sourceId);
      if (!picked) {
        return;
      }
      const index = actor.hand.findIndex((card) => card.id === picked.card.id);
      if (index < 0) {
        return;
      }
      const replacement = await ctx.removeHandCardAt(actor, index, logs);
      if (!replacement) {
        return;
      }
      payload.judgmentCard = replacement;
      logs.push(`${actor.name} 发动鬼道，以 ${describe(replacement)} 替换判定牌 ${describe(current)}`);
    }
  }
};
export {
  skill_default as default
};
