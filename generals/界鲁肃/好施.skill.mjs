// 由 scripts/build-generals.mjs 从上游 generals/界鲁肃/好施.skill.ts 转译生成，勿手改。
const pickFewestHand = (ctx, actor) => {
  const others = ctx.players.filter((p) => p.alive && p.id !== actor.id);
  if (others.length === 0) {
    return void 0;
  }
  const minCount = Math.min(...others.map((p) => p.hand.length));
  return others.filter((p) => p.hand.length === minCount).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)[0];
};
var skill_default = {
  id: "好施",
  displayName: "好施",
  kind: "triggered",
  description: "摸牌阶段，你可以额外摸两张牌，然后将两张手牌交给一名手牌最少的其他角色（界版绑定效果暂不支持）。",
  triggers: ["before_draw"],
  onTrigger: {
    before_draw: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) {
        return;
      }
      if (!ctx.hasSkill(actor, "界鲁肃/好施")) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(actor, "界鲁肃/好施")) {
        return;
      }
      const drawn = ctx.drawCards(actor.id, 2);
      logs.push(`${actor.name} 发动好施，额外摸 ${drawn} 张牌`);
      const target = pickFewestHand(ctx, actor);
      if (!target) {
        logs.push(`${actor.name} 发动好施，但没有其他存活角色可给牌`);
        return;
      }
      const handSources = ctx.buildUsableSources(actor).filter((s) => s.origin === "hand");
      const given = await ctx.requestDiscardSelection(
        actor,
        2,
        `好施：选择两张手牌交给${target.name}`,
        handSources
      );
      for (const card of given) {
        target.hand.push(card);
      }
      logs.push(`${actor.name} 将 ${given.length} 张手牌交给${target.name}（${target.name}手牌 ${target.hand.length} 张）`);
    }
  }
};
export {
  skill_default as default
};
