// 由 scripts/build-generals.mjs 从上游 generals/刘禅/享乐.skill.ts 转译生成，勿手改。
const BASIC_CARD_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀", "闪", "桃", "酒"]);
const basicSourcesOf = (ctx, user) => ctx.buildUsableSources(user).filter(
  (entry) => entry.card !== void 0 && BASIC_CARD_TYPES.has(entry.card.type)
);
var skill_default = {
  id: "享乐",
  displayName: "享乐",
  kind: "triggered",
  triggers: ["slash_targeted"],
  description: "锁定技，当你成为【杀】的目标后，使用者需弃置一张基本牌，否则此【杀】对你无效。",
  onTrigger: {
    slash_targeted: async (ctx, payload, logs) => {
      const me = payload.target;
      const user = payload.source;
      if (!me || !user || me.id === user.id) {
        return;
      }
      if (!ctx.hasSkill(me, "刘禅/享乐")) {
        return;
      }
      const candidates = basicSourcesOf(ctx, user);
      if (candidates.length === 0) {
        payload.canceled = true;
        logs.push(`${me.name} 的【享乐】生效：${user.name} 没有可弃置的基本牌，本次【杀】无效`);
        return;
      }
      const discarded = await ctx.requestDiscardSelection(
        user,
        1,
        `${me.name} 的【享乐】：${user.name} 需弃置一张基本牌，否则此【杀】对 ${me.name} 无效`,
        candidates
      );
      const card = discarded[0];
      if (!card) {
        payload.canceled = true;
        logs.push(`${me.name} 的【享乐】生效：${user.name} 未弃置基本牌，本次【杀】无效`);
        return;
      }
      logs.push(`${me.name} 的【享乐】结算：${user.name} 弃置【${card.type}】，本次【杀】继续结算`);
      await ctx.discardCards([card], user, "弃置", logs);
    }
  }
};
export {
  skill_default as default
};
