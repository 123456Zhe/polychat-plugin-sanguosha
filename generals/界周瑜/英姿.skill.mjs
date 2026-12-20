// 由 scripts/build-generals.mjs 从上游 generals/界周瑜/英姿.skill.ts 转译生成，勿手改。
const SKILL_ID = "界周瑜/英姿";
var skill_default = {
  id: "英姿",
  displayName: "英姿",
  kind: "triggered",
  description: "锁定技，摸牌阶段，你多摸一张牌；你的手牌上限等于你的体力上限。",
  triggers: ["before_draw"],
  handLimit: (player) => Math.max(0, player.maxHp - player.hp),
  onTrigger: {
    before_draw: (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      const drawCount = payload.drawCount ?? 0;
      if (drawCount <= 0) return;
      payload.drawCount = drawCount + 1;
      logs.push(`${holder.name} 的【英姿】生效，摸牌阶段多摸 1 张牌`);
    }
  }
};
export {
  skill_default as default
};
