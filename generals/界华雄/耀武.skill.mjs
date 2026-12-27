// 由 scripts/build-generals.mjs 从上游 generals/界华雄/耀武.skill.ts 转译生成，勿手改。
const SKILL_ID = "界华雄/耀武";
var skill_default = {
  id: "耀武",
  displayName: "耀武",
  kind: "triggered",
  triggers: ["after_damage"],
  description: "锁定技，当你受到【杀】造成的伤害时，若此【杀】为红色，伤害来源回复1点体力或摸一张牌；若此【杀】不为红色，则你摸一张牌。",
  onTrigger: {
    after_damage: async (ctx, payload, logs) => {
      const holder = payload.target;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      if (payload.reason !== "杀") return;
      if ((payload.damage ?? 0) <= 0) return;
      const source = payload.source;
      if (payload.card?.color === "red") {
        if (!source || !source.alive) return;
        let heal = false;
        if (source.hp < source.maxHp) {
          const choice = await ctx.decide({
            kind: "optional-effect",
            requestId: ctx.nextInteractionId(),
            playerId: source.id,
            effect: "界华雄/耀武回复体力",
            reason: `【耀武】：你使用红色【杀】对 ${holder.name} 造成伤害，回复1点体力（是），还是摸一张牌（否）？`
          });
          heal = choice.choice === "effect" && choice.enabled;
        }
        if (heal) {
          await ctx.healPlayer(source, 1, holder, "耀武", logs);
          logs.push(
            `${holder.name} 的【耀武】生效：${source.name} 使用红色【杀】造成伤害，回复1点体力`
          );
        } else {
          ctx.drawCards(source.id, 1);
          logs.push(
            `${holder.name} 的【耀武】生效：${source.name} 使用红色【杀】造成伤害，摸一张牌`
          );
        }
        return;
      }
      if (!holder.alive) return;
      ctx.drawCards(holder.id, 1);
      logs.push(`${holder.name} 的【耀武】生效：受到不为红色的【杀】造成的伤害，摸一张牌`);
    }
  }
};
export {
  skill_default as default
};
