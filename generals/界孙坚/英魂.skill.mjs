// 由 scripts/build-generals.mjs 从上游 generals/界孙坚/英魂.skill.ts 转译生成，勿手改。
const pickBeneficiary = (ctx, actor) => ctx.players.filter((player) => player.alive && player.id !== actor.id).sort((a, b) => a.hand.length - b.hand.length || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0];
var skill_default = {
  id: "英魂",
  displayName: "英魂",
  kind: "triggered",
  optional: true,
  triggers: ["turn_start"],
  description: "回合开始阶段，若你已受伤，你可以令一名其他角色摸 X 张牌然后弃置一张牌（X 为你已损失的体力值且至少为 1；X 为 1 时改为摸一张牌）。目标由引擎自动选择手牌最少者。",
  onTrigger: {
    turn_start: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) {
        return;
      }
      if (!ctx.hasSkill(actor, "界孙坚/英魂")) {
        return;
      }
      const lost = actor.maxHp - actor.hp;
      if (lost <= 0) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(actor, "界孙坚/英魂")) {
        return;
      }
      const beneficiary = pickBeneficiary(ctx, actor);
      if (!beneficiary) {
        logs.push(`${actor.name} 发动英魂，但没有其他存活角色`);
        return;
      }
      const x = Math.max(1, lost);
      if (x >= 2) {
        const actual = ctx.drawCards(beneficiary.id, x);
        logs.push(`${actor.name} 发动英魂，令 ${beneficiary.name} 摸 ${actual} 张牌`);
        if (beneficiary.hand.length > 0) {
          const discarded = await ctx.requestDiscardSelection(beneficiary, 1, "英魂：弃置一张牌");
          for (const card of discarded) {
            await ctx.discardCards([card], beneficiary, "弃置", logs);
          }
          logs.push(`${beneficiary.name} 弃置 ${discarded.length} 张牌`);
        }
      } else {
        const actual = ctx.drawCards(beneficiary.id, 1);
        logs.push(`${actor.name} 发动英魂，令 ${beneficiary.name} 摸 ${actual} 张牌`);
      }
    }
  }
};
export {
  skill_default as default
};
