// 由 scripts/build-generals.mjs 从上游 generals/界周仓/忠勇.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "忠勇",
  displayName: "忠勇",
  kind: "triggered",
  description: "当你于出牌阶段内使用指定目标后，你可以令其弃置一张牌。",
  triggers: ["slash_targeted"],
  onTrigger: {
    slash_targeted: async (ctx, payload, logs) => {
      const source = payload.source;
      const target = payload.target;
      if (!source || !source.alive || !target || !target.alive) {
        return;
      }
      if (source.id === target.id) {
        return;
      }
      if (!ctx.hasSkill(source, "界周仓/忠勇")) {
        return;
      }
      if (ctx.currentPlayer.id !== source.id || ctx.phase !== "出牌阶段") {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(source, "界周仓/忠勇")) {
        return;
      }
      const handSources = ctx.buildUsableSources(target).filter((s) => s.origin === "hand");
      if (handSources.length === 0) {
        logs.push(`${source.name} 发动忠勇，但 ${target.name} 没有手牌可弃`);
        return;
      }
      const [discarded] = await ctx.requestDiscardSelection(
        target,
        1,
        "忠勇：弃置一张牌",
        handSources
      );
      if (!discarded) {
        return;
      }
      logs.push(`${source.name} 发动忠勇，令 ${target.name} 弃置 ${discarded.type}`);
      await ctx.discardCards([discarded], target, "弃置", logs);
    }
  }
};
export {
  skill_default as default
};
