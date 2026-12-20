// 由 scripts/build-generals.mjs 从上游 generals/界许褚/裸衣.skill.ts 转译生成，勿手改。
const SKILL_ID = "界许褚/裸衣";
const WEAPON_TYPES = /* @__PURE__ */ new Set([
  "诸葛连弩",
  "雌雄双股剑",
  "青釭剑",
  "寒冰剑",
  "银月枪",
  "古锭刀",
  "丈八蛇矛",
  "青龙偃月刀",
  "贯石斧",
  "方天画戟",
  "麒麟弓",
  "朱雀羽扇"
]);
const BASIC_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀", "闪", "桃", "酒"]);
const isEligible = (cardType) => cardType === "决斗" || BASIC_TYPES.has(cardType) || WEAPON_TYPES.has(cardType);
const isDamageBoostCard = (cardType) => cardType === "杀" || cardType === "火杀" || cardType === "雷杀" || cardType === "决斗";
const damageBoost = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "裸衣",
  displayName: "裸衣",
  kind: "triggered",
  triggers: ["turn_start", "before_draw", "before_damage"],
  optional: true,
  description: "摸牌阶段开始时，你展示牌堆顶的三张牌，然后你可以：获得其中的基本牌、武器牌或【决斗】，并放弃摸牌，然后直到你的下回合开始，你为伤害来源的【杀】或【决斗】造成的伤害+1。",
  onTrigger: {
    turn_start: (ctx, payload) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      damageBoost.delete(holder);
      ctx.setPublicStatus(holder, SKILL_ID, null);
    },
    before_draw: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      const shown = ctx.drawTopCards(3);
      if (shown.length === 0) return;
      const decision = await ctx.decide({
        kind: "optional-effect",
        requestId: ctx.nextInteractionId(),
        playerId: holder.id,
        effect: SKILL_ID,
        reason: "裸衣：获得展示牌中的基本牌/武器牌/【决斗】并放弃摸牌（是），还是正常摸牌（否）？"
      });
      const take = decision.choice === "effect" && decision.enabled;
      const kept = take ? shown.filter((card) => isEligible(card.type)) : [];
      for (const card of kept) {
        holder.hand.push(card);
      }
      for (const card of shown) {
        if (!kept.includes(card)) {
          ctx.discardPile.push(card);
        }
      }
      if (take) {
        payload.drawCount = 0;
        damageBoost.set(holder, true);
        ctx.setPublicStatus(holder, SKILL_ID, "裸衣·增伤");
        logs.push(
          `${holder.name} 发动【裸衣】，展示牌堆顶 ${shown.length} 张牌，获得其中 ${kept.length} 张并放弃摸牌，直到下回合开始杀/决斗伤害+1`
        );
      } else {
        logs.push(
          `${holder.name} 的【裸衣】展示牌堆顶 ${shown.length} 张牌，其选择正常摸牌（展示牌置入弃牌堆）`
        );
      }
    },
    before_damage: (ctx, payload, logs) => {
      const holder = payload.source;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      if (!damageBoost.get(holder)) return;
      if ((payload.damage ?? 0) <= 0) return;
      const cardType = payload.card?.type;
      if (!isDamageBoostCard(cardType)) return;
      payload.damage = (payload.damage ?? 0) + 1;
      logs.push(`${holder.name} 的【裸衣】生效，本次${cardType}伤害+1`);
    }
  }
};
export {
  skill_default as default
};
