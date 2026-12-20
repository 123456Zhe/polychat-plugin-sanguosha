// 由 scripts/build-generals.mjs 从上游 generals/界郭嘉/天妒.skill.ts 转译生成，勿手改。
const SKILL_ID = "界郭嘉/天妒";
var skill_default = {
  id: "天妒",
  displayName: "天妒",
  kind: "triggered",
  triggers: ["judgment"],
  optional: true,
  description: "当你的判定牌生效后，你可以获得此牌。",
  onTrigger: {
    judgment: async (ctx, payload, logs) => {
      const actor = payload.actor;
      const card = payload.judgmentCard;
      if (!actor || !card) return;
      if (!actor.alive || !ctx.hasSkill(actor, SKILL_ID)) return;
      const index = ctx.discardPile.findIndex((item) => item.id === card.id);
      if (index < 0) return;
      if (!await ctx.shouldActivateOptionalEffect(actor, SKILL_ID)) return;
      const stillThere = ctx.discardPile.findIndex((item) => item.id === card.id);
      if (stillThere < 0) return;
      const [taken] = ctx.discardPile.splice(stillThere, 1);
      if (!taken) return;
      actor.hand.push(taken);
      logs.push(`${actor.name} 发动【天妒】，获得判定牌`);
    }
  }
};
export {
  skill_default as default
};
