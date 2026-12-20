// 由 scripts/build-generals.mjs 从上游 generals/界张飞/替身.skill.ts 转译生成，勿手改。
const SKILL_ID = "界张飞/替身";
const lastEndHp = /* @__PURE__ */ new WeakMap();
const usedThisGame = /* @__PURE__ */ new WeakSet();
var skill_default = {
  id: "替身",
  displayName: "替身",
  kind: "triggered",
  label: "替身（限定技，准备阶段将体力回复至上回合结束后的体力并摸牌）",
  description: "限定技，准备阶段，你可以将体力回复至等同于你上回合结束后的体力，然后摸X张牌（X为你回复的体力值）。",
  triggers: ["discard_phase_end", "prepare_phase_start"],
  onTrigger: {
    discard_phase_end: (ctx, payload) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      lastEndHp.set(actor, actor.hp);
      if (!usedThisGame.has(actor)) {
        ctx.setPublicStatus(actor, SKILL_ID, `替身·上回合结束体力${actor.hp}`);
      }
    },
    prepare_phase_start: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      if (usedThisGame.has(actor)) return;
      const recorded = lastEndHp.get(actor);
      if (recorded === void 0) return;
      const choice = await ctx.decide({
        kind: "optional-effect",
        requestId: ctx.nextInteractionId(),
        playerId: actor.id,
        effect: `${SKILL_ID}回复并摸牌`,
        reason: `【替身】：是否将体力回复至等同于你上回合结束后的体力（${recorded} 点），然后摸等量的牌？`
      });
      if (choice.choice !== "effect" || !choice.enabled) return;
      usedThisGame.add(actor);
      ctx.setPublicStatus(actor, SKILL_ID, "替身·已用（限定技）");
      let healed = 0;
      if (actor.hp < recorded) {
        healed = await ctx.healPlayer(actor, recorded - actor.hp, null, "替身", logs);
      }
      if (healed > 0) {
        ctx.drawCards(actor.id, healed);
      }
      logs.push(`${actor.name} 发动【替身】：体力回复至 ${recorded} 点（回复了 ${healed} 点），摸 ${healed} 张牌`);
    }
  }
};
export {
  skill_default as default
};
