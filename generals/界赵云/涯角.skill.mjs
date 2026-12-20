// 由 scripts/build-generals.mjs 从上游 generals/界赵云/涯角.skill.ts 转译生成，勿手改。
const BASIC = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀", "闪", "桃", "酒"]);
const EQUIP = /* @__PURE__ */ new Set([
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
const category = (type) => BASIC.has(type) ? "基本牌" : EQUIP.has(type) ? "装备牌" : "锦囊牌";
var skill_default = {
  id: "涯角",
  displayName: "涯角",
  kind: "triggered",
  optional: true,
  triggers: ["card_used"],
  description: "当你于回合外使用或打出一张手牌时，你可以展示牌堆顶的一张牌，若此牌与你使用的牌类别相同，你可以将此牌交给一名角色（触发钩子无法交互选目标，自动交给自己），否则你将此牌置入弃牌堆。",
  onTrigger: {
    card_used: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) {
        return;
      }
      if (!ctx.hasSkill(actor, "界赵云/涯角")) {
        return;
      }
      if (ctx.currentPlayer && actor.id === ctx.currentPlayer.id) {
        return;
      }
      if (payload.reason !== "使用" && payload.reason !== "打出") {
        return;
      }
      const used = payload.card;
      if (!used) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(actor, "界赵云/涯角")) {
        return;
      }
      const drawn = ctx.drawTopCards(1);
      if (drawn.length === 0) {
        logs.push(`${actor.name} 发动涯角失败：牌堆已空`);
        return;
      }
      const top = drawn[0];
      if (category(top.type) === category(used.type)) {
        actor.hand.push(top);
        logs.push(
          `${actor.name} 发动涯角：牌堆顶 ${top.type}（${category(top.type)}）与使用的 ${used.type}（${category(used.type)}）类别相同，交给自己`
        );
      } else {
        ctx.discardPile.push(top);
        logs.push(
          `${actor.name} 发动涯角：牌堆顶 ${top.type}（${category(top.type)}）与使用的 ${used.type}（${category(used.type)}）类别不同，置入弃牌堆`
        );
      }
    }
  }
};
export {
  skill_default as default
};
