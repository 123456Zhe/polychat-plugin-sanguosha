// 由 scripts/build-generals.mjs 从上游 generals/张梁/集军.skill.ts 转译生成，勿手改。
import { addFang, getFang, syncFangStatus } from "./fang-state.js";
const SKILL_ID = "张梁/集军";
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
var skill_default = {
  id: "集军",
  displayName: "集军",
  kind: "triggered",
  triggers: ["card_used"],
  optional: true,
  description: "当你于出牌阶段内使用武器牌或非装备牌指定你为目标后，你可以进行判定，然后当此生效的判定牌进入弃牌堆后，你可以将之置于武将牌上，称为“方”。",
  onTrigger: {
    card_used: async (ctx, payload, logs) => {
      if (payload.reason !== "使用") return;
      if (ctx.phase !== "出牌阶段") return;
      const holder = payload.actor;
      const card = payload.card;
      if (!holder || !card) return;
      if (!ctx.hasSkill(holder, SKILL_ID)) return;
      const isWeapon = WEAPON_TYPES.has(card.type);
      const targetsSelf = !ctx.isEquipCard(card.type) && (payload.targets ?? []).some((target) => target.id === holder.id);
      if (!isWeapon && !targetsSelf) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const judged = await ctx.drawJudgmentCard("集军", logs, holder);
      if (!judged) return;
      const index = ctx.discardPile.findIndex((item) => item.id === judged.id);
      if (index < 0) {
        logs.push(
          `${holder.name} 发动【集军】，判定结果为${judged.type}，判定牌已被其他技能取走，未能获得“方”`
        );
        return;
      }
      const [taken] = ctx.discardPile.splice(index, 1);
      if (!taken) return;
      addFang(holder, taken);
      syncFangStatus(ctx, holder);
      const pile = getFang(holder);
      logs.push(
        `${holder.name} 发动【集军】，判定结果为${taken.type}（${taken.rank}点），将其置于武将牌上称为“方”（当前${pile.length}张：${pile.map((item) => `${item.type}${item.rank}`).join("、")}）`
      );
    }
  }
};
export {
  skill_default as default
};
