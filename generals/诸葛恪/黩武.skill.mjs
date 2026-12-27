// 由 scripts/build-generals.mjs 从上游 generals/诸葛恪/黩武.skill.ts 转译生成，勿手改。
const SKILL_ID = "诸葛恪/黩武";
const disabledThisTurn = /* @__PURE__ */ new WeakSet();
const pendingRescue = /* @__PURE__ */ new WeakMap();
const backlash = async (ctx, holder, target, logs) => {
  pendingRescue.delete(target);
  if (!holder.alive) return;
  await ctx.loseHp(holder, 1, "黩武", logs);
  logs.push(`${holder.name} 的【黩武】：${target.name} 进入濒死后被救回，${holder.name} 失去 1 点体力，本回合【黩武】失效`);
  disabledThisTurn.add(holder);
  ctx.setPublicStatus(holder, SKILL_ID, "黩武·本回合失效");
};
var skill_default = {
  id: "黩武",
  displayName: "黩武",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动【黩武】（弃置目标体力值张牌，对其造成 1 点伤害）",
  description: "出牌阶段，你可以弃置X张牌，对你攻击范围内的一名其他角色造成1点伤害（X为该角色的体力值）。若其因此进入濒死状态且被救回，你失去1点体力且本回合此技能失效。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if (disabledThisTurn.has(player)) return false;
    return true;
  },
  getTargets: (ctx, player) => {
    const usable = ctx.buildUsableSources(player).length;
    return ctx.players.filter((candidate) => candidate.alive && candidate.id !== player.id).filter((candidate) => ctx.getDistance(player, candidate) <= ctx.getAttackRange(player)).filter((candidate) => candidate.hp <= usable).map((candidate) => candidate.id);
  },
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find(
      (candidate) => candidate.id === targetId && candidate.alive
    );
    if (!target) {
      return [`${player.name} 发动【黩武】失败：目标不合法`];
    }
    const count = target.hp;
    const picked = await ctx.requestDiscardSelection(
      player,
      count,
      `【黩武】：弃置 ${count} 张牌，对 ${target.name} 造成 1 点伤害`
    );
    if (picked.length < count) {
      return [`${player.name} 发动【黩武】失败：弃置的牌不足 ${count} 张`];
    }
    await ctx.discardCards(picked, player, "弃置", logs);
    logs.push(`${player.name} 发动【黩武】：弃置 ${count} 张牌，对 ${target.name} 造成 1 点伤害`);
    await ctx.applyDamage(player, target, 1, "黩武", logs);
    if (target.alive && target.hp <= 0) {
      pendingRescue.set(target, player);
    }
    logs.push(...await ctx.resolveDeaths());
    if (pendingRescue.get(target) === player && target.alive && target.hp > 0) {
      await backlash(ctx, player, target, logs);
      logs.push(...await ctx.resolveDeaths());
    }
    if (!target.alive) pendingRescue.delete(target);
    logs.push(...ctx.resolveWinner());
    await ctx.advanceIfCurrentPlayerDead(logs);
    return logs;
  },
  // heal 的受回复者是目标（不是持有者），需全局监听；各钩子内自行判持有者。
  globalHook: true,
  triggers: ["turn_start", "heal"],
  onTrigger: {
    turn_start: (ctx, payload) => {
      for (const candidate of ctx.players) pendingRescue.delete(candidate);
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      disabledThisTurn.delete(actor);
      ctx.setPublicStatus(actor, SKILL_ID, null);
    },
    heal: async (ctx, payload, logs) => {
      const target = payload.target;
      if (!target) return;
      const holder = pendingRescue.get(target);
      if (!holder) return;
      if (!target.alive || target.hp <= 0) return;
      if (target.hp - (payload.amount ?? 0) > 0) {
        pendingRescue.delete(target);
        return;
      }
      await backlash(ctx, holder, target, logs);
    }
  }
};
export {
  skill_default as default
};
