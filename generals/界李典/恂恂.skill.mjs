// 由 scripts/build-generals.mjs 从上游 generals/界李典/恂恂.skill.ts 转译生成，勿手改。
const SKILL_ID = "界李典/恂恂";
const SUIT_NAMES = { heart: "红桃", diamond: "方片", club: "梅花", spade: "黑桃", none: "无花色" };
var skill_default = {
  id: "恂恂",
  displayName: "恂恂",
  kind: "triggered",
  description: "摸牌阶段开始时，你可以观看牌堆顶的四张牌，然后将其中的两张牌置于牌堆顶，将其馀的牌置于牌堆底。",
  triggers: ["before_draw"],
  optional: true,
  onTrigger: {
    before_draw: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const revealed = ctx.drawTopCards(4);
      if (revealed.length === 0) {
        logs.push(`${holder.name} 发动【恂恂】失败：牌堆为空`);
        return;
      }
      const keepCount = Math.min(2, revealed.length);
      const kept = [];
      const remaining = [...revealed];
      while (kept.length < keepCount) {
        const sources = remaining.map((card) => ({
          sourceId: `xunxun:${card.id}`,
          origin: "hand",
          card,
          label: `${SUIT_NAMES[card.suit]}${card.rank} ${card.type}`
        }));
        const decision = await ctx.decide({
          kind: "choose-discard",
          requestId: ctx.nextInteractionId(),
          playerId: holder.id,
          reason: `【恂恂】：选择置于牌堆顶的牌（还需选 ${keepCount - kept.length} 张）`,
          sources,
          count: 1,
          allowPass: true,
          passLabel: "放弃置牌"
        });
        if (decision.choice !== "card") break;
        const picked = remaining.find(
          (card) => card.id === decision.sourceId.slice("xunxun:".length)
        );
        if (!picked) break;
        remaining.splice(remaining.indexOf(picked), 1);
        kept.push(picked);
      }
      if (kept.length < keepCount) {
        ctx.placeCardsOnTop(revealed);
        logs.push(`${holder.name} 发动【恂恂】，放弃置牌，牌堆顶恢复原样`);
        return;
      }
      ctx.placeCardsOnTop(kept);
      ctx.placeCardsOnBottom(remaining);
      logs.push(
        `${holder.name} 发动【恂恂】，观看牌堆顶 ${revealed.length} 张牌，将 ${kept.length} 张置于牌堆顶、其余 ${remaining.length} 张置于牌堆底`
      );
    }
  }
};
export {
  skill_default as default
};
