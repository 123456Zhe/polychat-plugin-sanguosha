// 由 scripts/build-generals.mjs 从上游 generals/神赵云/绝境.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "绝境",
  displayName: "绝境",
  kind: "triggered",
  description: "锁定技，摸牌阶段：你额外摸 X 张牌（X 为你已损失的体力值）；你的手牌上限 +X。",
  triggers: ["before_draw"],
  handLimit: (player) => Math.max(0, player.maxHp - player.hp),
  onTrigger: {
    before_draw: (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || payload.drawCount === void 0) {
        return;
      }
      const lost = Math.max(0, actor.maxHp - actor.hp);
      if (lost <= 0) {
        return;
      }
      payload.drawCount += lost;
      logs.push(`${actor.name} 的绝境生效，额外摸 ${lost} 张牌`);
    }
  }
};
export {
  skill_default as default
};
