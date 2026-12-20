// 由 scripts/build-generals.mjs 从上游 generals/颜良文丑/双雄.skill.ts 转译生成，勿手改。
const SKILL_ID = "颜良文丑/双雄";
const judgeColors = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "双雄",
  displayName: "双雄",
  kind: "triggered",
  triggers: ["turn_start", "before_draw", "end_phase_start"],
  optional: true,
  description: "摸牌阶段，你可以放弃摸牌，改为进行一次判定，你获得此判定牌，且此回合你的每张与该判定牌不同颜色的手牌均可当【决斗】使用。",
  conversions: [
    { from: { color: ["black"] }, to: "决斗" },
    { from: { color: ["red"] }, to: "决斗" }
  ],
  canUseConversion: (_ctx, player, conversion) => {
    const judged = judgeColors.get(player);
    if (!judged || judged === "colorless") return false;
    const fromColors = conversion.from.color ?? [];
    return fromColors.some((color) => color !== judged);
  },
  onTrigger: {
    turn_start: async (ctx, payload) => {
      const actor = payload.actor;
      if (actor && ctx.hasSkill(actor, SKILL_ID)) {
        judgeColors.delete(actor);
        ctx.setPublicStatus(actor, SKILL_ID, null);
      }
    },
    end_phase_start: async (ctx, payload) => {
      const actor = payload.actor;
      if (actor && ctx.hasSkill(actor, SKILL_ID)) {
        judgeColors.delete(actor);
        ctx.setPublicStatus(actor, SKILL_ID, null);
      }
    },
    before_draw: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      payload.drawCount = 0;
      const card = await ctx.drawJudgmentCard("双雄", logs, holder);
      if (!card) return;
      judgeColors.set(holder, card.color);
      ctx.setPublicStatus(holder, SKILL_ID, card.color === "red" ? "双雄·红" : "双雄·黑");
      const index = ctx.discardPile.findIndex((item) => item.id === card.id);
      let gained = false;
      if (index >= 0) {
        const [taken] = ctx.discardPile.splice(index, 1);
        if (taken) {
          holder.hand.push(taken);
          gained = true;
        }
      }
      logs.push(
        `${holder.name} 发动【双雄】，放弃摸牌进行判定，结果为${card.color === "red" ? "红色" : "黑色"}${gained ? "，获得判定牌" : ""}，本回合异色手牌可当【决斗】使用`
      );
    }
  }
};
export {
  skill_default as default
};
