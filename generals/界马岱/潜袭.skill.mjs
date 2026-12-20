// 由 scripts/build-generals.mjs 从上游 generals/界马岱/潜袭.skill.ts 转译生成，勿手改。
const SLASH_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀"]);
var skill_default = {
  id: "潜袭",
  displayName: "潜袭",
  kind: "triggered",
  description: "每当你使用对目标角色造成伤害时，你可以进行一次判定，若判定结果不为红桃，则此伤害+1。",
  triggers: ["before_damage"],
  onTrigger: {
    before_damage: async (ctx, payload, logs) => {
      const source = payload.source;
      if (!source || !source.alive) {
        return;
      }
      if (!ctx.hasSkill(source, "界马岱/潜袭")) {
        return;
      }
      if (!payload.card || !SLASH_TYPES.has(payload.card.type)) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(source, "界马岱/潜袭")) {
        return;
      }
      const judgment = await ctx.drawJudgmentCard("潜袭", logs, source);
      if (!judgment) {
        logs.push(`${source.name} 发动潜袭，但牌堆已空无法判定`);
        return;
      }
      const suitName = judgment.suit === "heart" ? "红桃" : judgment.suit === "diamond" ? "方块" : judgment.suit === "club" ? "梅花" : judgment.suit === "spade" ? "黑桃" : "无花色";
      if (judgment.suit !== "heart") {
        payload.damage = (payload.damage ?? 1) + 1;
        logs.push(
          `${source.name} 发动潜袭，判定为${suitName}${judgment.type}（非红桃），本次伤害+1`
        );
      } else {
        logs.push(`${source.name} 发动潜袭，判定为红桃${judgment.type}，伤害不变`);
      }
    }
  }
};
export {
  skill_default as default
};
