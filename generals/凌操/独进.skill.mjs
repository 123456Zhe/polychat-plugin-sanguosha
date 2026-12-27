// 由 scripts/build-generals.mjs 从上游 generals/凌操/独进.skill.ts 转译生成，勿手改。
const SKILL_ID = "凌操/独进";
const equipCountOf = (player) => [player.weapon, player.armor, player.defenseHorse, player.attackHorse, player.treasure].filter(
  (slot) => slot !== null
).length;
var skill_default = {
  id: "独进",
  displayName: "独进",
  kind: "triggered",
  optional: true,
  triggers: ["before_draw"],
  description: "摸牌阶段，你可以多摸X+1张牌（X为你装备区里的牌数的一半且向下取整）。",
  onTrigger: {
    before_draw: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !holder.alive || !ctx.hasSkill(holder, SKILL_ID)) return;
      const drawCount = payload.drawCount ?? 0;
      if (drawCount <= 0) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const extra = Math.floor(equipCountOf(holder) / 2) + 1;
      payload.drawCount = drawCount + extra;
      logs.push(
        `${holder.name} 发动【独进】：装备区有 ${equipCountOf(holder)} 张牌，摸牌阶段多摸 ${extra} 张牌`
      );
    }
  }
};
export {
  skill_default as default
};
