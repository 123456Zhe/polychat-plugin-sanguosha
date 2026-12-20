// 由 scripts/build-generals.mjs 从上游 generals/魏杜预/倾势.skill.ts 转译生成，勿手改。
const SKILL_ID = "魏杜预/倾势";
const QINGSHI_CARD_TYPES = /* @__PURE__ */ new Set([
  "杀",
  "火杀",
  "雷杀",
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
  "铁索连环",
  "乐不思蜀",
  "兵粮寸断",
  "闪电"
]);
const usedThisTurn = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "倾势",
  displayName: "倾势",
  kind: "triggered",
  triggers: ["turn_start", "card_used", "end_phase_start"],
  optional: true,
  description: "当你于回合内使用【杀】或锦囊牌指定目标后，若此牌为你本回合使用的第X张牌（X为你的手牌数），你可以对一名其他目标角色造成1点伤害。",
  onTrigger: {
    turn_start: (ctx, payload, _logs) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      usedThisTurn.set(actor, 0);
      ctx.setPublicStatus(actor, SKILL_ID, null);
    },
    end_phase_start: (ctx, payload, _logs) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      ctx.setPublicStatus(actor, SKILL_ID, null);
    },
    card_used: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) return;
      if (!ctx.hasSkill(actor, SKILL_ID)) return;
      if (payload.reason !== "使用") return;
      if (ctx.currentPlayer.id !== actor.id) return;
      const count = (usedThisTurn.get(actor) ?? 0) + 1;
      usedThisTurn.set(actor, count);
      ctx.setPublicStatus(actor, SKILL_ID, `倾势·本回合用牌${count}（手牌${actor.hand.length}）`);
      const card = payload.card;
      if (!card || !QINGSHI_CARD_TYPES.has(card.type)) return;
      const targets = payload.targets ?? [];
      const victims = targets.filter((t) => t.id !== actor.id && t.alive);
      if (victims.length === 0) return;
      if (count !== actor.hand.length) return;
      if (!await ctx.shouldActivateOptionalEffect(actor, SKILL_ID)) return;
      const victim = victims.sort((a, b) => a.id < b.id ? -1 : 1)[0];
      if (!victim) return;
      logs.push(
        `${actor.name} 发动【倾势】：本回合第 ${count} 张牌（手牌数 ${actor.hand.length}），对 ${victim.name} 造成 1 点伤害`
      );
      await ctx.applyDamage(actor, victim, 1, "倾势", logs, card);
    }
  }
};
export {
  skill_default as default
};
