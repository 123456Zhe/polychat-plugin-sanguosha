// 由 scripts/build-generals.mjs 从上游 generals/界魏延/狂骨.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "狂骨",
  displayName: "狂骨",
  kind: "triggered",
  optional: true,
  triggers: ["after_damage"],
  description: "每当你对一名角色造成伤害后，你可以回复 1 点体力（已受伤时）或摸一张牌（满血时）。",
  onTrigger: {
    after_damage: async (ctx, payload, logs) => {
      const source = payload.source;
      const target = payload.target;
      if (!source || !target || !source.alive) {
        return;
      }
      if (!ctx.hasSkill(source, "界魏延/狂骨")) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(source, "界魏延/狂骨")) {
        return;
      }
      if (source.hp < source.maxHp) {
        source.hp = Math.min(source.maxHp, source.hp + 1);
        logs.push(`${source.name} 发动狂骨，回复 1 点体力（对 ${target.name} 造成伤害）`);
      } else {
        const actual = ctx.drawCards(source.id, 1);
        logs.push(`${source.name} 发动狂骨，摸 ${actual} 张牌（对 ${target.name} 造成伤害）`);
      }
    }
  }
};
export {
  skill_default as default
};
