// 由 scripts/build-generals.mjs 从上游 generals/群杜预/灭吴.skill.ts 转译生成，勿手改。
import { consumeMark, getMarks, syncWukuStatus } from "./wuku-state.js";
const SKILL_ID = "群杜预/灭吴";
const countKey = (to) => `灭吴:${to}`;
const TARGETS = [
  "杀",
  "火杀",
  "雷杀",
  "桃",
  "酒",
  "闪",
  "无懈可击",
  "过河拆桥",
  "顺手牵羊",
  "决斗",
  "无中生有",
  "南蛮入侵",
  "万箭齐发",
  "借刀杀人",
  "火攻",
  "铁索连环",
  "桃园结义",
  "五谷丰登"
];
const RESPONSE_MAP = {
  杀: ["slash"],
  火杀: ["slash"],
  雷杀: ["slash"],
  桃: ["peach"],
  闪: ["dodge"],
  无懈可击: ["negate"]
};
var skill_default = {
  id: "灭吴",
  displayName: "灭吴",
  kind: "conversion",
  description: "每回合每种牌名限一次，你可以移去1枚“武库”标记，然后将一张牌当任意一种基本牌或普通锦囊牌使用或打出。",
  conversions: TARGETS.map((to) => {
    const conversion = {
      from: { suit: ["heart", "diamond", "club", "spade"] },
      to
    };
    const asResponse = RESPONSE_MAP[to];
    if (asResponse) {
      conversion.asResponse = asResponse;
    }
    return conversion;
  }),
  canUseConversion: (ctx, player, conversion) => {
    if (!ctx.hasSkill(player, SKILL_ID)) {
      return false;
    }
    if (getMarks(player) < 1) {
      return false;
    }
    const used = ctx.skillCountsThisTurn.get(player.id)?.get(countKey(conversion.to)) ?? 0;
    return used === 0;
  },
  onConversionUsed: (ctx, player, conversion, logs) => {
    consumeMark(player);
    syncWukuStatus(ctx, player);
    const counts = ctx.skillCountsThisTurn.get(player.id) ?? /* @__PURE__ */ new Map();
    counts.set(countKey(conversion.to), (counts.get(countKey(conversion.to)) ?? 0) + 1);
    ctx.skillCountsThisTurn.set(player.id, counts);
    logs.push(`${player.name} 发动灭吴当${conversion.to}，移去 1 枚武库标记（剩余 ${getMarks(player)} 枚）`);
  }
};
export {
  skill_default as default
};
