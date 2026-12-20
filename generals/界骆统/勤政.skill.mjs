// 由 scripts/build-generals.mjs 从上游 generals/界骆统/勤政.skill.ts 转译生成，勿手改。
const MILESTONES = {
  3: ["杀", "闪"],
  5: ["桃", "酒"],
  8: ["无中生有", "决斗"]
};
const SUITS = ["heart", "diamond", "club", "spade"];
const synthesizeCard = (ctx, type) => {
  const suit = SUITS[ctx.randomIndex(SUITS.length)];
  const color = suit === "heart" || suit === "diamond" ? "red" : "black";
  return {
    id: `qinzhen-${type}-${ctx.nextInteractionId()}`,
    type,
    suit,
    rank: ctx.randomIndex(13) + 1,
    color
  };
};
var skill_default = {
  id: "勤政",
  displayName: "勤政",
  kind: "triggered",
  description: "锁定技，你每使用或打出三张牌时，你随机获得一张【杀】或【闪】；每使用或打出五张牌时，你随机获得一张【桃】或【酒】；每使用或打出八张牌时，你随机获得一张【无中生有】或【决斗】。",
  triggers: ["card_used", "turn_start", "end_phase_start"],
  onTrigger: {
    turn_start: (ctx, payload) => {
      const actor = payload.actor;
      if (actor && ctx.hasSkill(actor, "界骆统/勤政")) {
        ctx.setPublicStatus(actor, "界骆统/勤政", null);
      }
    },
    end_phase_start: (ctx, payload) => {
      const actor = payload.actor;
      if (actor && ctx.hasSkill(actor, "界骆统/勤政")) {
        ctx.setPublicStatus(actor, "界骆统/勤政", null);
      }
    },
    card_used: (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) {
        return;
      }
      if (!ctx.hasSkill(actor, "界骆统/勤政")) {
        return;
      }
      if (payload.reason !== "使用" && payload.reason !== "打出") {
        return;
      }
      const counts = ctx.skillCountsThisTurn.get(actor.id) ?? /* @__PURE__ */ new Map();
      const count = (counts.get("勤政计数") ?? 0) + 1;
      counts.set("勤政计数", count);
      ctx.skillCountsThisTurn.set(actor.id, counts);
      ctx.setPublicStatus(actor, "界骆统/勤政", `勤政·已用/打出${count}/8`);
      const pair = MILESTONES[count];
      if (!pair) {
        return;
      }
      const type = pair[ctx.randomIndex(pair.length)];
      const card = synthesizeCard(ctx, type);
      actor.hand.push(card);
      logs.push(
        `${actor.name} 发动【勤政】（本回合已使用/打出 ${count} 张牌），随机获得一张【${card.type}】`
      );
    }
  }
};
export {
  skill_default as default
};
