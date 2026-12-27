// 由 scripts/build-generals.mjs 从上游 generals/诸葛恪/傲才.skill.ts 转译生成，勿手改。
const SKILL_ID = "诸葛恪/傲才";
const NEED_TYPES = {
  dodge: /* @__PURE__ */ new Set(["闪"]),
  slash: /* @__PURE__ */ new Set(["杀", "火杀", "雷杀"]),
  peach: /* @__PURE__ */ new Set(["桃"])
};
const offered = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "傲才",
  displayName: "傲才",
  kind: "triggered",
  label: "傲才（回合外需要使用或打出基本牌时，可用牌堆顶的基本牌响应）",
  description: "当你于回合外需要使用或打出基本牌时，你可以观看牌堆顶的两张牌（若你没有手牌，则改为四张牌），并可以使用或打出其中的基本牌。",
  triggers: ["provide_response", "card_used", "turn_start"],
  onTrigger: {
    provide_response: (ctx, payload) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      offered.delete(actor);
      const need = payload.need;
      if (!need) return;
      const wanted = NEED_TYPES[need];
      if (!wanted) return;
      if (ctx.currentPlayer.id === actor.id) return;
      const count = actor.hand.length === 0 ? 4 : 2;
      const top = ctx.peekTopCards(count);
      const usable = top.filter((card) => wanted.has(card.type));
      if (usable.length === 0) return;
      const sources = payload.responseSources;
      if (!sources) return;
      for (const card of usable) {
        sources.push({
          sourceId: `deck:${card.id}`,
          origin: "deck",
          card,
          label: `牌堆顶${card.type}`,
          viaSkill: SKILL_ID
        });
      }
      offered.set(actor, new Set(usable.map((card) => card.id)));
    },
    card_used: (ctx, payload, logs) => {
      const actor = payload.actor;
      const card = payload.card;
      if (!actor || !card) return;
      const ids = offered.get(actor);
      if (!ids) return;
      offered.delete(actor);
      if (!ids.has(card.id) || !ctx.hasSkill(actor, SKILL_ID)) return;
      const verb = payload.reason === "打出" ? "打出" : "使用";
      logs.push(`${actor.name} 发动【傲才】，${verb}了牌堆顶的【${card.type}】`);
    },
    turn_start: (_ctx, payload) => {
      if (payload.actor) offered.delete(payload.actor);
    }
  }
};
export {
  skill_default as default
};
