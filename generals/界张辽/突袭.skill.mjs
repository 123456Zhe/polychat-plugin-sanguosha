// 由 scripts/build-generals.mjs 从上游 generals/界张辽/突袭.skill.ts 转译生成，勿手改。
const SKILL_ID = "界张辽/突袭";
var skill_default = {
  id: "突袭",
  displayName: "突袭",
  kind: "triggered",
  description: "摸牌阶段，你可以少摸任意张牌并获得等量其他角色的各一张手牌。",
  triggers: ["before_draw"],
  optional: true,
  onTrigger: {
    before_draw: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      const drawCount = payload.drawCount ?? 0;
      if (drawCount <= 0) return;
      const targets = ctx.players.filter(
        (player) => player.alive && player.id !== holder.id && player.hand.length > 0
      ).sort(
        (a, b) => b.hand.length - a.hand.length || a.id.localeCompare(b.id)
      );
      if (targets.length === 0) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const count = Math.min(drawCount, targets.length);
      const chosen = targets.slice(0, count);
      payload.drawCount = drawCount - count;
      const robbed = [];
      for (const victim of chosen) {
        const taken = await ctx.takeRandomHandCard(victim, holder);
        if (taken) robbed.push(victim.name);
      }
      if (robbed.length > 0) {
        logs.push(
          `${holder.name} 发动【突袭】，少摸 ${robbed.length} 张牌，获得 ${robbed.join("、")} 的各一张手牌`
        );
      }
    }
  }
};
export {
  skill_default as default
};
