// 由 scripts/build-generals.mjs 从上游 generals/界吴懿/奔袭.skill.ts 转译生成，勿手改。
const BENXI_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀", "闪"]);
const USE_REASONS = /* @__PURE__ */ new Set(["使用", "打出"]);
const handSources = (ctx, player) => ctx.buildUsableSources(player).filter(
  (source) => source.origin === "hand" && source.card !== void 0
);
var skill_default = {
  id: "奔袭",
  displayName: "奔袭",
  kind: "triggered",
  optional: true,
  triggers: ["card_used"],
  description: "每当你使用或打出【杀】或【闪】时，你可以弃置一张手牌，然后摸一张牌。",
  onTrigger: {
    card_used: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) {
        return;
      }
      if (!ctx.hasSkill(actor, "界吴懿/奔袭")) {
        return;
      }
      if (!USE_REASONS.has(payload.reason ?? "")) {
        return;
      }
      const cardType = payload.card?.type;
      if (!cardType || !BENXI_TYPES.has(cardType)) {
        return;
      }
      const sources = handSources(ctx, actor);
      if (sources.length === 0) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(actor, "界吴懿/奔袭")) {
        return;
      }
      const pick = await ctx.decide({
        kind: "choose-discard",
        requestId: ctx.nextInteractionId(),
        playerId: actor.id,
        reason: "奔袭：选择一张手牌弃置",
        sources,
        count: 1,
        allowPass: false
      });
      if (pick.choice !== "card") {
        logs.push(`${actor.name} 发动奔袭失败：未选择要弃置的手牌`);
        return;
      }
      const removed = await ctx.removeUsableCardBySourceId(actor, pick.sourceId);
      if (removed) {
        await ctx.discardCards([removed], actor, "弃置", logs);
      }
      const drawn = ctx.drawCards(actor.id, 1);
      logs.push(
        `${actor.name} 发动奔袭（${payload.reason}），弃置 1 张手牌，摸 ${drawn} 张牌`
      );
    }
  }
};
export {
  skill_default as default
};
