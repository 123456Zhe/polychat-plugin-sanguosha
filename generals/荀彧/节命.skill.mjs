// 由 scripts/build-generals.mjs 从上游 generals/荀彧/节命.skill.ts 转译生成，勿手改。
const MAX_HAND_TARGET = 5;
const pickBeneficiary = (ctx) => ctx.players.filter((player) => player.alive).sort((a, b) => a.hand.length - b.hand.length || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0];
var skill_default = {
  id: "节命",
  displayName: "节命",
  kind: "triggered",
  optional: true,
  triggers: ["after_damage"],
  description: "当你受到 1 点伤害后，你可以令一名角色将手牌补至其体力上限（最多摸至 5 张，超出则弃至上限）。",
  onTrigger: {
    after_damage: async (ctx, payload, logs) => {
      const target = payload.target;
      if (!target) {
        return;
      }
      if (!ctx.hasSkill(target, "荀彧/节命")) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(target, "荀彧/节命")) {
        return;
      }
      const beneficiary = pickBeneficiary(ctx);
      if (!beneficiary) {
        return;
      }
      const ceiling = Math.max(0, Math.min(MAX_HAND_TARGET, beneficiary.maxHp));
      if (beneficiary.hand.length > ceiling) {
        const excess = beneficiary.hand.length - ceiling;
        const discarded = await ctx.discardFromPlayerHand(beneficiary, excess, logs);
        logs.push(`${target.name} 的节命生效，令 ${beneficiary.name} 将手牌弃至 ${ceiling}（弃 ${discarded} 张）`);
        return;
      }
      const drawn = Math.max(0, ceiling - beneficiary.hand.length);
      if (drawn === 0) {
        logs.push(`${target.name} 的节命未能为 ${beneficiary.name} 补牌：其手牌已达上限 ${ceiling}`);
        return;
      }
      const actual = ctx.drawCards(beneficiary.id, drawn);
      logs.push(`${target.name} 的节命生效，令 ${beneficiary.name} 将手牌补至 ${ceiling}（摸 ${actual} 张）`);
    }
  }
};
export {
  skill_default as default
};
