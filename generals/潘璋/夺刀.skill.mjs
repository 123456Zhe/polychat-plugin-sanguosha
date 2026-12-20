// 由 scripts/build-generals.mjs 从上游 generals/潘璋/夺刀.skill.ts 转译生成，勿手改。
const SKILL_ID = "潘璋/夺刀";
const SLASH_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀"]);
var skill_default = {
  id: "夺刀",
  displayName: "夺刀",
  kind: "triggered",
  triggers: ["after_damage"],
  description: "当你受到造成的伤害后，你可以弃置一张牌，然后获得伤害来源装备区里的武器牌。",
  onTrigger: {
    after_damage: async (ctx, payload, logs) => {
      const target = payload.target;
      const source = payload.source;
      if (!target || !target.alive) return;
      if (!ctx.hasSkill(target, SKILL_ID)) return;
      const card = payload.card;
      if (!card || !SLASH_TYPES.has(card.type)) return;
      if (!source || !source.alive) return;
      const weaponType = source.weapon;
      if (!weaponType) return;
      if (target.hand.length < 1) return;
      if (!await ctx.shouldActivateOptionalEffect(target, SKILL_ID)) return;
      const sources = ctx.buildUsableSources(target).filter((s) => s.origin === "hand");
      const [discarded] = await ctx.requestDiscardSelection(
        target,
        1,
        "夺刀：弃置一张牌",
        sources
      );
      if (!discarded) {
        logs.push(`${target.name} 发动【夺刀】失败：未弃置牌`);
        return;
      }
      await ctx.discardCards([discarded], target, "弃置", logs);
      source.weapon = null;
      const loot = {
        id: `夺刀-${weaponType}-${ctx.nextInteractionId()}`,
        type: weaponType,
        color: "colorless",
        suit: "none",
        rank: 0
      };
      target.hand.push(loot);
      logs.push(
        `${target.name} 发动【夺刀】，弃置 ${discarded.type}，获得 ${source.name} 的 ${weaponType}`
      );
    }
  }
};
export {
  skill_default as default
};
