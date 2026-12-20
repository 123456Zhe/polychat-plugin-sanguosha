// 由 scripts/build-generals.mjs 从上游 generals/曹植/落英.skill.ts 转译生成，勿手改。
const SKILL_ID = "曹植/落英";
var skill_default = {
  id: "落英",
  displayName: "落英",
  kind: "triggered",
  triggers: ["card_discarded"],
  globalHook: true,
  optional: true,
  description: "当其他角色的梅花牌因判定或弃置而进入弃牌堆时，你可以获得之。",
  onTrigger: {
    card_discarded: async (ctx, payload, logs) => {
      const actor = payload.actor;
      const card = payload.card;
      if (!actor || !card) return;
      if (card.suit !== "club") return;
      const holders = ctx.players.filter((p) => p.alive && ctx.hasSkill(p, SKILL_ID));
      for (const holder of holders) {
        if (actor.id === holder.id) continue;
        const index = ctx.discardPile.findIndex((item) => item.id === card.id);
        if (index < 0) return;
        if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) continue;
        const [taken] = ctx.discardPile.splice(index, 1);
        if (!taken) return;
        holder.hand.push(taken);
        logs.push(
          `${holder.name} 发动【落英】，获得 ${actor.name} ${payload.reason === "判定" ? "判定" : "弃置"}的梅花牌`
        );
        return;
      }
    }
  }
};
export {
  skill_default as default
};
