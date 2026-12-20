// 由 scripts/build-generals.mjs 从上游 generals/界王平/飞军.skill.ts 转译生成，勿手改。
const equipCount = (player) => [player.weapon, player.armor, player.defenseHorse, player.attackHorse, player.treasure].filter(
  (slot) => slot !== null
).length;
const validTargets = (ctx, player) => ctx.players.filter(
  (p) => p.alive && p.id !== player.id && (p.hand.length > player.hand.length || equipCount(p) > equipCount(player))
);
const firstEquipSlot = (player) => {
  if (player.weapon !== null) return { slot: "weapon", name: player.weapon };
  if (player.armor !== null) return { slot: "armor", name: player.armor };
  if (player.defenseHorse !== null) return { slot: "defenseHorse", name: player.defenseHorse };
  if (player.attackHorse !== null) return { slot: "attackHorse", name: player.attackHorse };
  if (player.treasure !== null) return { slot: "treasure", name: player.treasure };
  return void 0;
};
var skill_default = {
  id: "飞军",
  displayName: "飞军",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动飞军（弃置一张牌，令手牌/装备多于你的角色给你牌或弃装备，每回合限一次）",
  description: "出牌阶段限一次：你可以弃置一张牌，然后令一名手牌数大于你的角色交给你一张牌，或令一名装备区里牌数大于你的角色弃置一张装备牌。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") {
      return false;
    }
    if (ctx.skillUsedThisTurn.get(player.id)?.has("飞军")) {
      return false;
    }
    if (player.hand.length < 1) {
      return false;
    }
    return validTargets(ctx, player).length > 0;
  },
  getTargets: (ctx, player) => validTargets(ctx, player).map((p) => p.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find((p) => p.id === targetId && p.alive);
    if (!target) {
      return [`${player.name} 发动飞军失败：目标不合法`];
    }
    if (player.hand.length < 1) {
      return [`${player.name} 发动飞军失败：没有可弃置的手牌`];
    }
    const flags = ctx.skillFlagsThisTurn.get(player.id) ?? /* @__PURE__ */ new Set();
    ctx.skillFlagsThisTurn.set(player.id, flags);
    flags.add(`飞军发动:${target.id}`);
    const handSources = ctx.buildUsableSources(player).filter((s) => s.origin === "hand");
    const [discarded] = await ctx.requestDiscardSelection(player, 1, "飞军：弃置一张牌", handSources);
    if (!discarded) {
      flags.delete(`飞军发动:${target.id}`);
      return [`${player.name} 发动飞军失败：未弃置手牌`];
    }
    logs.push(`${player.name} 发动飞军，弃置 ${discarded.type}`);
    await ctx.discardCards([discarded], player, "弃置", logs);
    ctx.markSkillUsed(player.id, "飞军");
    const handCondition = target.hand.length > player.hand.length;
    const equipCondition = equipCount(target) > equipCount(player);
    let doGive = handCondition;
    if (handCondition && equipCondition) {
      const decision = await ctx.decide({
        kind: "optional-effect",
        requestId: ctx.nextInteractionId(),
        playerId: player.id,
        effect: "界王平/飞军给牌",
        reason: "飞军：令其交给你一张牌（是）还是令其弃置一张装备牌（否）？"
      });
      doGive = decision.choice === "effect" && decision.enabled;
    }
    if (doGive) {
      if (target.hand.length < 1) {
        logs.push(`${target.name} 没有手牌可交，飞军给牌效果落空`);
      } else {
        const targetSources = ctx.buildUsableSources(target).filter((s) => s.origin === "hand");
        const [given] = await ctx.requestDiscardSelection(
          target,
          1,
          `飞军：交给${player.name}一张牌`,
          targetSources
        );
        if (given) {
          player.hand.push(given);
          logs.push(`${target.name} 将 ${given.type} 交给 ${player.name}`);
        }
      }
    } else {
      const slot = firstEquipSlot(target);
      if (!slot) {
        logs.push(`${target.name} 装备区已空，飞军弃装备效果落空`);
      } else {
        target[slot.slot] = null;
        ctx.discardPile.push({
          id: `feijun-equip-${ctx.nextInteractionId()}`,
          type: slot.name,
          suit: "none",
          rank: 0,
          color: "colorless"
        });
        logs.push(`${target.name} 因飞军弃置装备 ${slot.name}`);
      }
    }
    flags.delete(`飞军发动:${target.id}`);
    return logs;
  }
};
export {
  skill_default as default
};
