// 由 scripts/build-generals.mjs 从上游 generals/界诸葛瞻/父荫.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "父荫",
  displayName: "父荫",
  kind: "triggered",
  description: "锁定技，你每回合第一次成为【杀】或【决斗】的目标后，若你的手牌数不大于该角色，此牌对你无效（成为【决斗】目标的部分暂不支持，见 general.md）。",
  triggers: ["slash_targeted"],
  onTrigger: {
    slash_targeted: (ctx, payload, logs) => {
      const target = payload.target;
      const source = payload.source;
      if (!target || !target.alive) {
        return;
      }
      if (!source || source.id === target.id) {
        return;
      }
      if (!ctx.hasSkill(target, "界诸葛瞻/父荫")) {
        return;
      }
      const counts = ctx.skillCountsThisTurn.get(target.id) ?? /* @__PURE__ */ new Map();
      if ((counts.get("父荫") ?? 0) >= 1) {
        return;
      }
      counts.set("父荫", 1);
      ctx.skillCountsThisTurn.set(target.id, counts);
      if (target.hand.length > source.hand.length) {
        return;
      }
      payload.canceled = true;
      logs.push(
        `${target.name} 发动【父荫】（本回合第一次成为【杀】目标，手牌 ${target.hand.length} 张不大于 ${source.name} 的 ${source.hand.length} 张），此【杀】无效`
      );
    }
  }
};
export {
  skill_default as default
};
