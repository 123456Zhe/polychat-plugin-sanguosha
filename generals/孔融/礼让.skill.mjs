// 由 scripts/build-generals.mjs 从上游 generals/孔融/礼让.skill.ts 转译生成，勿手改。
const SKILL_ID = "孔融/礼让";
var skill_default = {
  id: "礼让",
  displayName: "礼让",
  kind: "triggered",
  triggers: ["card_discarded"],
  optional: true,
  description: "当你的牌因弃置而置入弃牌堆时，你可以将其中任意张牌交给其他角色。",
  onTrigger: {
    card_discarded: async (ctx, payload, logs) => {
      if (payload.reason !== "弃置") return;
      const holder = payload.actor;
      const card = payload.card;
      if (!holder || !card) return;
      if (!ctx.hasSkill(holder, SKILL_ID)) return;
      const index = ctx.discardPile.findIndex((item) => item.id === card.id);
      if (index < 0) return;
      const others = ctx.players.filter(
        (p) => p.alive && p.id !== holder.id
      );
      if (others.length === 0) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const recipient = [...others].sort(
        (a, b) => a.hand.length - b.hand.length || a.id.localeCompare(b.id)
      )[0];
      if (!recipient) return;
      const [taken] = ctx.discardPile.splice(index, 1);
      if (!taken) return;
      recipient.hand.push(taken);
      logs.push(
        `${holder.name} 发动【礼让】，将一张弃置的牌交给 ${recipient.name}`
      );
    }
  }
};
export {
  skill_default as default
};
