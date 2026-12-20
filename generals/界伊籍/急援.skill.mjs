// 由 scripts/build-generals.mjs 从上游 generals/界伊籍/急援.skill.ts 转译生成，勿手改。
const SKILL_ID = "界伊籍/急援";
const askAndDraw = async (ctx, holder, beneficiary, reason, logs) => {
  const choice = await ctx.decide({
    kind: "optional-effect",
    requestId: ctx.nextInteractionId(),
    playerId: holder.id,
    effect: `${SKILL_ID}令其摸一张牌`,
    reason: `【急援】：${reason}，是否令 ${beneficiary.name} 摸一张牌？`
  });
  if (choice.choice !== "effect" || !choice.enabled) return;
  ctx.drawCards(beneficiary.id, 1);
  logs.push(`${holder.name} 发动【急援】：${reason}，${beneficiary.name} 摸一张牌`);
};
var skill_default = {
  id: "急援",
  displayName: "急援",
  kind: "triggered",
  globalHook: true,
  label: "急援（当一名角色进入濒死或你交给一名其他角色牌时，可令该角色摸一张牌）",
  description: "当一名角色进入濒死或你交给一名其他角色牌时，你可以令该角色摸一张牌。",
  triggers: ["dying", "card_given"],
  onTrigger: {
    dying: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor) return;
      for (const holder of ctx.players.filter(
        (candidate) => candidate.alive && ctx.hasSkill(candidate, SKILL_ID)
      )) {
        await askAndDraw(ctx, holder, actor, `${actor.name} 进入濒死`, logs);
      }
    },
    card_given: async (ctx, payload, logs) => {
      const actor = payload.actor;
      const target = payload.target;
      if (!actor || !target) return;
      for (const holder of ctx.players.filter(
        (candidate) => candidate.alive && ctx.hasSkill(candidate, SKILL_ID)
      )) {
        if (actor.id !== holder.id || target.id === holder.id) continue;
        await askAndDraw(ctx, holder, target, `${holder.name} 将牌交给了 ${target.name}`, logs);
      }
    }
  }
};
export {
  skill_default as default
};
