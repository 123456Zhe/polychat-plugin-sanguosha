// 由 scripts/build-generals.mjs 从上游 generals/郭淮/精策.skill.ts 转译生成，勿手改。
const SKILL_ID = "郭淮/精策";
const usedCount = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "精策",
  displayName: "精策",
  kind: "triggered",
  triggers: ["turn_start", "card_used", "discard_phase_start"],
  optional: true,
  description: "出牌阶段结束时，若你本阶段使用过的牌数不小于体力值，你可以摸两张牌。",
  onTrigger: {
    turn_start: (ctx, payload) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      usedCount.delete(holder);
      ctx.setPublicStatus(holder, SKILL_ID, null);
    },
    card_used: (ctx, payload) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      if (ctx.currentPlayer !== holder) return;
      if (ctx.phase !== "出牌阶段") return;
      if (payload.targets === void 0) return;
      const count = (usedCount.get(holder) ?? 0) + 1;
      usedCount.set(holder, count);
      ctx.setPublicStatus(holder, SKILL_ID, `精策·用牌${count}（需≥体力${holder.hp}）`);
    },
    discard_phase_start: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      const count = usedCount.get(holder) ?? 0;
      ctx.setPublicStatus(holder, SKILL_ID, null);
      if (count < holder.hp) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const drawn = ctx.drawCards(holder.id, 2);
      logs.push(
        `${holder.name} 发动【精策】，本阶段使用过 ${count} 张牌（体力值 ${holder.hp}），摸了 ${drawn} 张牌`
      );
    }
  }
};
export {
  skill_default as default
};
