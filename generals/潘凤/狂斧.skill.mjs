// 由 scripts/build-generals.mjs 从上游 generals/潘凤/狂斧.skill.ts 转译生成，勿手改。
const SKILL_ID = "潘凤/狂斧";
const SLOTS = ["weapon", "armor", "defenseHorse", "attackHorse", "treasure"];
const slotValue = (player, slot) => player[slot];
const setSlot = (player, slot, value) => {
  player[slot] = value;
};
const rebuild = (ctx, type) => ({
  id: `狂斧-${type}-${ctx.nextInteractionId()}`,
  type,
  color: "colorless",
  suit: "none",
  rank: 0
});
var skill_default = {
  id: "狂斧",
  displayName: "狂斧",
  kind: "triggered",
  optional: true,
  triggers: ["after_damage"],
  description: "当你使用【杀】对目标角色造成伤害后，你可以将其装备区里的一张牌置入你的装备区或弃置之。",
  onTrigger: {
    after_damage: async (ctx, payload, logs) => {
      const holder = payload.source;
      const target = payload.target;
      if (!holder || !holder.alive || !ctx.hasSkill(holder, SKILL_ID)) return;
      if (!target || target.id === holder.id || !target.alive || target.hp <= 0) return;
      if (payload.reason !== "杀" || (payload.damage ?? 0) <= 0) return;
      const equipped = SLOTS.filter((slot2) => slotValue(target, slot2) !== null);
      if (equipped.length === 0) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const sources = equipped.map((slot2) => {
        const type2 = slotValue(target, slot2);
        return {
          sourceId: `kuangfu:${slot2}`,
          origin: "equip",
          card: rebuild(ctx, type2),
          label: `${target.name} 装备区的${type2}`
        };
      });
      const pick = await ctx.decide({
        kind: "choose-discard",
        requestId: ctx.nextInteractionId(),
        playerId: holder.id,
        reason: `【狂斧】：选择 ${target.name} 装备区里的一张牌`,
        sources,
        count: 1,
        allowPass: true,
        passLabel: "放弃发动"
      });
      if (pick.choice !== "card") return;
      const slot = pick.sourceId.replace("kuangfu:", "");
      if (!SLOTS.includes(slot)) return;
      const type = slotValue(target, slot);
      if (!type) return;
      const choice = await ctx.decide({
        kind: "optional-effect",
        requestId: ctx.nextInteractionId(),
        playerId: holder.id,
        effect: "潘凤/狂斧置入装备区",
        reason: `【狂斧】：将 ${target.name} 的${type}置入你的装备区（是），还是弃置之（否）？`
      });
      const move = choice.choice === "effect" && choice.enabled;
      setSlot(target, slot, null);
      if (!move) {
        if (slot === "treasure" && target.treasureCards.length > 0) {
          const stored = [...target.treasureCards];
          target.treasureCards = [];
          await ctx.discardCards(stored, target, "弃置", logs);
        }
        await ctx.discardCards([rebuild(ctx, type)], target, "弃置", logs);
        logs.push(`${holder.name} 发动【狂斧】：弃置 ${target.name} 装备区的${type}`);
        return;
      }
      const replaced = slotValue(holder, slot);
      const targetStored = slot === "treasure" ? [...target.treasureCards] : [];
      if (slot === "treasure") target.treasureCards = [];
      if (replaced) {
        if (slot === "treasure" && holder.treasureCards.length > 0) {
          const stored = [...holder.treasureCards];
          holder.treasureCards = [];
          await ctx.discardCards(stored, holder, "弃置", logs);
        }
        await ctx.discardCards([rebuild(ctx, replaced)], holder, "弃置", logs);
        logs.push(`${holder.name} 的${replaced}被替换，置入弃牌堆`);
      }
      setSlot(holder, slot, type);
      if (slot === "treasure") holder.treasureCards = targetStored;
      logs.push(
        `${holder.name} 发动【狂斧】：将 ${target.name} 装备区的${type}置入自己的装备区`
      );
    }
  }
};
export {
  skill_default as default
};
