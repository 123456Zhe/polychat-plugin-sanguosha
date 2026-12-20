// 由 scripts/build-generals.mjs 从上游 generals/界陆逊/连营.skill.ts 转译生成，勿手改。
const SKILL_ID = "界陆逊/连营";
const verifyCounters = { "连营": 0 };
var skill_default = {
  id: "连营",
  displayName: "连营",
  kind: "triggered",
  triggers: ["hand_card_lost"],
  optional: true,
  description: "当你失去最后的手牌后，你可以摸一张牌。",
  onTrigger: {
    hand_card_lost: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      if (!holder.alive || holder.hand.length > 0) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const drawn = ctx.drawCards(holder.id, 1);
      if (drawn > 0) {
        verifyCounters["连营"] += 1;
        logs.push(
          `${holder.name} 发动【连营】，失去最后的手牌后摸了 ${drawn} 张牌`
        );
      }
    }
  }
};
export {
  skill_default as default,
  verifyCounters
};
