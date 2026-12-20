// 由 scripts/build-generals.mjs 从上游 generals/夏侯氏/樵拾.skill.ts 转译生成，勿手改。
const SKILL_ID = "夏侯氏/樵拾";
var skill_default = {
  id: "樵拾",
  displayName: "樵拾",
  kind: "triggered",
  triggers: ["end_phase_start"],
  globalHook: true,
  optional: true,
  description: "其他角色的结束阶段开始时，若其手牌数等于你，你可以令你与其各摸一张牌。",
  onTrigger: {
    end_phase_start: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) return;
      const holder = ctx.players.find((p) => p.alive && ctx.hasSkill(p, SKILL_ID));
      if (!holder) return;
      if (actor.id === holder.id) return;
      if (actor.hand.length !== holder.hand.length) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const count = actor.hand.length;
      ctx.drawCards(holder.id, 1);
      ctx.drawCards(actor.id, 1);
      logs.push(
        `${holder.name} 发动【樵拾】：${actor.name} 的手牌数（${count}）与自己相等，各摸一张牌`
      );
    }
  }
};
export {
  skill_default as default
};
