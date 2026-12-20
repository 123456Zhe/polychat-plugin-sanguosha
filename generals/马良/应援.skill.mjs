// 由 scripts/build-generals.mjs 从上游 generals/马良/应援.skill.ts 转译生成，勿手改。
const BASIC_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀", "闪", "桃", "酒"]);
const TRICK_TYPES = /* @__PURE__ */ new Set([
  "过河拆桥",
  "顺手牵羊",
  "决斗",
  "无中生有",
  "南蛮入侵",
  "万箭齐发",
  "借刀杀人",
  "无懈可击",
  "桃园结义",
  "五谷丰登",
  "火攻",
  "铁索连环"
]);
const EQUIP_TYPES = /* @__PURE__ */ new Set([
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
  "朱雀羽扇",
  "八卦阵",
  "仁王盾",
  "藤甲",
  "白银狮子",
  "的卢",
  "绝影",
  "爪黄飞电",
  "骅骝",
  "赤兔",
  "大宛",
  "紫骍",
  "木牛流马"
]);
const isYingYuanCard = (cardType) => BASIC_TYPES.has(cardType) || TRICK_TYPES.has(cardType) || EQUIP_TYPES.has(cardType);
const pickBeneficiary = (ctx, actor) => ctx.players.filter((player) => player.alive && player.id !== actor.id).sort((a, b) => a.hand.length - b.hand.length || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0];
var skill_default = {
  id: "应援",
  displayName: "应援",
  kind: "triggered",
  optional: true,
  triggers: ["card_used"],
  description: "每当你于回合内使用一张基本牌、锦囊牌或装备牌时，你可以令一名其他角色摸一张牌（引擎自动选择手牌最少者）。",
  onTrigger: {
    card_used: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) {
        return;
      }
      if (!ctx.hasSkill(actor, "马良/应援")) {
        return;
      }
      if (payload.reason !== "使用") {
        return;
      }
      if (ctx.currentPlayer.id !== actor.id) {
        return;
      }
      const cardType = payload.card?.type;
      if (!cardType || !isYingYuanCard(cardType)) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(actor, "马良/应援")) {
        return;
      }
      const beneficiary = pickBeneficiary(ctx, actor);
      if (!beneficiary) {
        logs.push(`${actor.name} 发动应援，但没有其他存活角色`);
        return;
      }
      const actual = ctx.drawCards(beneficiary.id, 1);
      logs.push(`${actor.name} 发动应援，令 ${beneficiary.name} 摸 ${actual} 张牌`);
    }
  }
};
export {
  skill_default as default
};
