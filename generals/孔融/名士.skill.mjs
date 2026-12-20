// 由 scripts/build-generals.mjs 从上游 generals/孔融/名士.skill.ts 转译生成，勿手改。
const SKILL_ID = "孔融/名士";
var skill_default = {
  id: "名士",
  displayName: "名士",
  kind: "triggered",
  triggers: ["before_damage"],
  optional: true,
  description: "当你受到伤害时，若伤害来源的手牌数大于你，除非其弃置一张手牌，否则此伤害-1。",
  onTrigger: {
    before_damage: async (ctx, payload, logs) => {
      const holder = payload.target;
      const source = payload.source;
      if (!holder || !source) return;
      if (source.id === holder.id) return;
      if ((payload.damage ?? 0) <= 0) return;
      if (source.hand.length <= holder.hand.length) return;
      const willing = source.hand.length > 0 && await ctx.shouldActivateOptionalEffect(source, SKILL_ID);
      if (willing) {
        const discarded = await ctx.requestDiscardSelection(
          source,
          1,
          "名士"
        );
        if (discarded.length > 0) {
          await ctx.discardCards(discarded, source, "弃置", logs);
          logs.push(
            `${source.name} 弃置一张手牌，${holder.name} 的【名士】未减伤`
          );
          return;
        }
      }
      payload.damage = (payload.damage ?? 0) - 1;
      logs.push(
        `${holder.name} 发动【名士】，本次伤害-1（来源手牌 ${source.hand.length} 大于其手牌 ${holder.hand.length}）`
      );
    }
  }
};
export {
  skill_default as default
};
