// 由 scripts/build-generals.mjs 从上游 generals/界文聘/镇卫.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "镇卫",
  displayName: "镇卫",
  kind: "triggered",
  description: "当你成为其他角色使用【杀】的目标后，你可以摸一张牌（成为【决斗】目标的部分暂不支持，见 general.md）。",
  triggers: ["slash_targeted"],
  onTrigger: {
    slash_targeted: async (ctx, payload, logs) => {
      const target = payload.target;
      const source = payload.source;
      if (!target || !target.alive) {
        return;
      }
      if (!source || source.id === target.id) {
        return;
      }
      if (!ctx.hasSkill(target, "界文聘/镇卫")) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(target, "界文聘/镇卫")) {
        return;
      }
      const drawn = ctx.drawCards(target.id, 1);
      logs.push(`${target.name} 发动【镇卫】（成为 ${source.name} 的【杀】目标），摸 ${drawn} 张牌`);
    }
  }
};
export {
  skill_default as default
};
