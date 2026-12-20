// 由 scripts/build-generals.mjs 从上游 generals/张星彩/甚贤.skill.ts 转译生成，勿手改。
const SKILL_ID = "张星彩/甚贤";
const BASIC_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀", "闪", "桃", "酒"]);
const triggeredThisTurn = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "甚贤",
  displayName: "甚贤",
  kind: "triggered",
  globalHook: true,
  label: "甚贤（当其他角色因弃置而失去基本牌后，可摸一张牌）",
  description: "每名其他角色的回合限一次，当其他角色因弃置而失去基本牌后，你可以摸一张牌。",
  triggers: ["turn_start", "card_discarded"],
  onTrigger: {
    turn_start: (ctx, payload) => {
      const actor = payload.actor;
      if (!actor) return;
      for (const holder of ctx.players.filter(
        (candidate) => candidate.alive && ctx.hasSkill(candidate, SKILL_ID)
      )) {
        triggeredThisTurn.delete(holder);
        ctx.setPublicStatus(holder, SKILL_ID, null);
      }
    },
    card_discarded: async (ctx, payload, logs) => {
      const actor = payload.actor;
      const card = payload.card;
      if (!actor || !card) return;
      if (payload.reason !== "弃置") return;
      if (!BASIC_TYPES.has(card.type)) return;
      for (const holder of ctx.players.filter(
        (candidate) => candidate.alive && ctx.hasSkill(candidate, SKILL_ID)
      )) {
        if (actor.id === holder.id) continue;
        const triggered = triggeredThisTurn.get(holder);
        if (triggered?.has(actor.id)) continue;
        const choice = await ctx.decide({
          kind: "optional-effect",
          requestId: ctx.nextInteractionId(),
          playerId: holder.id,
          effect: `${SKILL_ID}摸一张牌`,
          reason: `【甚贤】：${actor.name} 因弃置失去了一张基本牌（${card.type}），是否摸一张牌？`
        });
        if (choice.choice !== "effect" || !choice.enabled) continue;
        const set = triggeredThisTurn.get(holder) ?? /* @__PURE__ */ new Set();
        set.add(actor.id);
        triggeredThisTurn.set(holder, set);
        const names = [...set].map(
          (id) => ctx.players.find((candidate) => candidate.id === id)?.name ?? id
        );
        ctx.setPublicStatus(holder, SKILL_ID, `甚贤·本回合已触发：${names.join("、")}`);
        ctx.drawCards(holder.id, 1);
        logs.push(`${holder.name} 发动【甚贤】：${actor.name} 因弃置失去基本牌，${holder.name} 摸一张牌`);
      }
    }
  }
};
export {
  skill_default as default
};
