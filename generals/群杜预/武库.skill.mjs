// 由 scripts/build-generals.mjs 从上游 generals/群杜预/武库.skill.ts 转译生成，勿手改。
import { addMark, syncWukuStatus } from "./wuku-state.js";
const SKILL_ID = "群杜预/武库";
const findHolder = (ctx) => ctx.players.find((player) => player.alive && ctx.hasSkill(player, SKILL_ID));
var skill_default = {
  id: "武库",
  displayName: "武库",
  kind: "triggered",
  globalHook: true,
  triggers: ["card_used", "equip_lost"],
  description: "锁定技，当你使用装备牌时或其他角色失去装备区内的一张牌时，你获得1枚“武库”标记（至多为3）。",
  onTrigger: {
    card_used: (ctx, payload, logs) => {
      const holder = findHolder(ctx);
      if (!holder || payload.actor?.id !== holder.id) {
        return;
      }
      if (payload.reason !== "使用" || !payload.card || !ctx.isEquipCard(payload.card.type)) {
        return;
      }
      const marks = addMark(holder);
      syncWukuStatus(ctx, holder);
      logs.push(`${holder.name} 使用装备${payload.card.type}，【武库】标记 +1（当前 ${marks} 枚）`);
    },
    equip_lost: (ctx, payload, logs) => {
      const holder = findHolder(ctx);
      if (!holder || !payload.equip) {
        return;
      }
      if (payload.actor?.id === holder.id) {
        return;
      }
      const marks = addMark(holder);
      syncWukuStatus(ctx, holder);
      logs.push(
        `${payload.actor?.name ?? "一名角色"}失去装备${payload.equip}，${holder.name} 【武库】标记 +1（当前 ${marks} 枚）`
      );
    }
  }
};
export {
  skill_default as default
};
