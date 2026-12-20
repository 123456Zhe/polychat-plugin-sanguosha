// 由 scripts/build-generals.mjs 从上游 generals/戏志才/先辅.skill.ts 转译生成，勿手改。
const SKILL_ID = "戏志才/先辅";
const chosenTarget = /* @__PURE__ */ new WeakMap();
const pendingTransfer = /* @__PURE__ */ new WeakMap();
let transferring = false;
const holdersWithSkill = (ctx) => ctx.players.filter((candidate) => candidate.alive && ctx.hasSkill(candidate, SKILL_ID));
const transferDamage = async (ctx, holder, target, damage, logs) => {
  if (transferring || !holder.alive || damage <= 0) return;
  transferring = true;
  try {
    await ctx.applyDamage(null, holder, damage, "先辅", logs);
    logs.push(`${holder.name} 的【先辅】：${target.name} 受到 ${damage} 点伤害，${holder.name} 受到等量的无来源伤害`);
    logs.push(...await ctx.resolveDeaths());
    logs.push(...ctx.resolveWinner());
    await ctx.advanceIfCurrentPlayerDead(logs);
  } finally {
    transferring = false;
  }
};
const transferHeal = async (ctx, holder, target, amount, logs) => {
  if (transferring || !holder.alive || amount <= 0) return;
  transferring = true;
  try {
    await ctx.healPlayer(holder, amount, null, "先辅", logs);
    logs.push(`${holder.name} 的【先辅】：${target.name} 回复了 ${amount} 点体力，${holder.name} 回复等量的体力`);
  } finally {
    transferring = false;
  }
};
var skill_default = {
  id: "先辅",
  displayName: "先辅",
  kind: "triggered",
  globalHook: true,
  label: "先辅（锁定技，辅佐对象受伤/回血时跟随）",
  description: "锁定技，游戏开始时选择一名其他角色，当该角色受到伤害后，若其存活，你受到等量的无来源伤害；当其回复体力后，你回复等量的体力。",
  triggers: ["game_start", "after_damage", "heal", "turn_start"],
  onTrigger: {
    game_start: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      if (chosenTarget.has(actor)) return;
      const others = ctx.players.filter(
        (candidate) => candidate.alive && candidate.id !== actor.id
      );
      if (others.length === 0) return;
      const pick = await ctx.decide({
        kind: "choose-discard",
        requestId: ctx.nextInteractionId(),
        playerId: actor.id,
        reason: "【先辅】：游戏开始时选择一名其他角色作为辅佐对象",
        sources: others.map((candidate) => ({
          sourceId: candidate.id,
          label: candidate.name
        })),
        count: 1,
        allowPass: false
      });
      const target = pick.choice === "card" ? others.find((candidate) => candidate.id === pick.sourceId) : void 0;
      const chosen = target ?? others[0];
      if (!chosen) return;
      chosenTarget.set(actor, chosen.id);
      ctx.setPublicStatus(actor, SKILL_ID, `先辅·辅佐${chosen.name}`);
      logs.push(`${actor.name} 的【先辅】：选择 ${chosen.name} 作为辅佐对象`);
    },
    after_damage: async (ctx, payload, logs) => {
      if (transferring) return;
      const target = payload.target;
      const damage = payload.damage;
      if (!target || damage === void 0 || damage <= 0) return;
      for (const holder of holdersWithSkill(ctx)) {
        if (chosenTarget.get(holder) !== target.id) continue;
        if (target.hp > 0) {
          await transferDamage(ctx, holder, target, damage, logs);
        } else {
          pendingTransfer.set(holder, { targetId: target.id, damage });
          ctx.setPublicStatus(holder, `${SKILL_ID}:pending`, `先辅·待转移${damage}点伤害`);
        }
      }
    },
    heal: async (ctx, payload, logs) => {
      if (transferring) return;
      const actor = payload.actor;
      const amount = payload.amount;
      if (!actor) return;
      for (const holder of holdersWithSkill(ctx)) {
        const pending = pendingTransfer.get(holder);
        if (pending && pending.targetId === actor.id && actor.hp > 0) {
          pendingTransfer.delete(holder);
          ctx.setPublicStatus(holder, `${SKILL_ID}:pending`, null);
          await transferDamage(ctx, holder, actor, pending.damage, logs);
        }
        if (chosenTarget.get(holder) !== actor.id) continue;
        if (amount === void 0 || amount <= 0) continue;
        await transferHeal(ctx, holder, actor, amount, logs);
      }
    },
    turn_start: (ctx) => {
      for (const holder of ctx.players) {
        pendingTransfer.delete(holder);
        ctx.setPublicStatus(holder, `${SKILL_ID}:pending`, null);
      }
    }
  }
};
export {
  skill_default as default
};
