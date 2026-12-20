// 由 scripts/build-generals.mjs 从上游 generals/戏志才/天妒.skill.ts 转译生成，勿手改。
const SKILL_ID = "戏志才/天妒";
var skill_default = {
  id: "天妒",
  displayName: "天妒",
  kind: "triggered",
  label: "天妒（当你的判定牌生效后，可获得之）",
  description: "当你的判定牌生效后，你可以获得之。",
  triggers: ["judgment_resolved"],
  onTrigger: {
    judgment_resolved: async (ctx, payload, logs) => {
      const owner = payload.actor;
      const card = payload.judgmentCard;
      if (!owner || !card) return;
      if (!ctx.hasSkill(owner, SKILL_ID)) return;
      const choice = await ctx.decide({
        kind: "optional-effect",
        requestId: ctx.nextInteractionId(),
        playerId: owner.id,
        effect: `${SKILL_ID}获得判定牌`,
        reason: `【天妒】：你的判定牌 ${card.type} 已生效，是否获得之？`
      });
      if (choice.choice !== "effect" || !choice.enabled) return;
      const index = ctx.discardPile.findIndex((item) => item.id === card.id);
      if (index < 0) return;
      const [taken] = ctx.discardPile.splice(index, 1);
      if (!taken) return;
      owner.hand.push(taken);
      logs.push(`${owner.name} 发动【天妒】：获得判定牌 ${taken.type}`);
    }
  }
};
export {
  skill_default as default
};
