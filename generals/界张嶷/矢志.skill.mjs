// 由 scripts/build-generals.mjs 从上游 generals/界张嶷/矢志.skill.ts 转译生成，勿手改。
const SKILL_ID = "界张嶷/矢志";
var skill_default = {
  id: "矢志",
  displayName: "矢志",
  kind: "triggered",
  triggers: ["provide_response"],
  description: "锁定技，若你的体力值为1，你的【闪】视为【杀】。",
  conversions: [
    {
      from: { type: ["闪"] },
      to: "杀",
      asResponse: ["slash"]
    }
  ],
  canUseConversion: (_ctx, player, _conversion) => player.hp === 1,
  onTrigger: {
    provide_response: (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || payload.need !== "dodge") return;
      if (!ctx.hasSkill(actor, SKILL_ID)) return;
      if (actor.hp !== 1) return;
      const sources = payload.responseSources;
      if (!sources || sources.length === 0) return;
      const before = sources.length;
      payload.responseSources = sources.filter(
        (source) => source.card?.type !== "闪" || source.viaSkill !== void 0
      );
      if (payload.responseSources.length < before) {
        logs.push(`${actor.name} 的矢志：体力为 1，【闪】视为【杀】，不能打出【闪】`);
      }
    }
  }
};
export {
  skill_default as default
};
