// 由 scripts/build-generals.mjs 从上游 generals/于禁/毅重.skill.ts 转译生成，勿手改。
const SKILL_ID = "于禁/毅重";
var skill_default = {
  id: "毅重",
  displayName: "毅重",
  kind: "triggered",
  triggers: ["slash_targeted"],
  description: "锁定技，若你的装备区没有防具牌，黑色的【杀】对你无效。",
  onTrigger: {
    slash_targeted: (ctx, payload, logs) => {
      const me = payload.target;
      if (!me || !me.alive) return;
      if (!ctx.hasSkill(me, SKILL_ID)) return;
      if (me.armor !== null) return;
      if (payload.card?.color !== "black") return;
      payload.canceled = true;
      logs.push(
        `${me.name} 的【毅重】生效：装备区没有防具牌，黑色的【杀】对 ${me.name} 无效`
      );
    }
  }
};
export {
  skill_default as default
};
