// 由 scripts/build-generals.mjs 从上游 generals/卞夫人/约俭.skill.ts 转译生成，勿手改。
const SKILL_ID = "卞夫人/约俭";
var skill_default = {
  id: "约俭",
  displayName: "约俭",
  kind: "triggered",
  description: "你的手牌上限等于你的体力上限；当你进入濒死状态时，你可以弃置两张牌，然后回复1点体力。",
  triggers: ["dying"],
  handLimit: (player) => Math.max(0, player.maxHp - player.hp),
  onTrigger: {
    dying: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) return;
      if (!ctx.hasSkill(actor, SKILL_ID)) return;
      if (actor.hp > 0) return;
      if (actor.hand.length + actor.treasureCards.length < 2) return;
      if (!await ctx.shouldActivateOptionalEffect(actor, SKILL_ID)) return;
      const discarded = await ctx.requestDiscardSelection(actor, 2, "约俭：弃置两张牌");
      if (discarded.length < 2) {
        logs.push(`${actor.name} 发动【约俭】失败：未弃置两张牌`);
        return;
      }
      for (const card of discarded) {
        await ctx.discardCards([card], actor, "弃置", logs);
      }
      const before = actor.hp;
      actor.hp = Math.min(actor.maxHp, actor.hp + 1);
      logs.push(
        `${actor.name} 发动【约俭】，弃置 ${discarded.map((c) => c.type).join("、")}，回复 1 点体力（${before}→${actor.hp}）`
      );
    }
  }
};
export {
  skill_default as default
};
