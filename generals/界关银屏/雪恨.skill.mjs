// 由 scripts/build-generals.mjs 从上游 generals/界关银屏/雪恨.skill.ts 转译生成，勿手改。
function lostHp(p) {
  return p.maxHp - p.hp;
}
var skill_default = {
  id: "雪恨",
  displayName: "雪恨",
  kind: "active",
  description: "出牌阶段限一次，你可以弃置一张红色牌，然后选择至多X名角色，横置这些角色并对其中一名角色造成1点火焰伤害（X为你已损失的体力值且至少为1）。",
  requiresTarget: true,
  targetIntent: "enemy",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if (ctx.skillUsedThisTurn.get(player.id)?.has("雪恨")) return false;
    if (!player.hand.some((c) => c.color === "red")) return false;
    return ctx.players.some((p) => p.alive && p.id !== player.id);
  },
  getTargets: (ctx, player) => ctx.players.filter((p) => p.alive && p.id !== player.id).map((p) => p.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find((p) => p.id === targetId);
    if (!target || !target.alive) {
      logs.push(`${player.name} 发动雪恨失败：未选中有效角色`);
      return logs;
    }
    const redHandSources = ctx.buildUsableSources(player).filter((s) => s.origin === "hand" && s.card?.color === "red");
    const [discarded] = await ctx.requestDiscardSelection(
      player,
      1,
      "雪恨：弃置一张红色牌",
      redHandSources
    );
    if (!discarded) {
      logs.push(`${player.name} 发动雪恨失败：未弃置红色牌`);
      return logs;
    }
    await ctx.discardCards([discarded], player, "弃置", logs);
    const x = Math.max(1, lostHp(player));
    const chained = [target];
    target.chained = true;
    for (const cand of ctx.players) {
      if (chained.length >= x) break;
      if (!cand.alive || cand.id === target.id || cand.id === player.id) continue;
      if (cand.chained) continue;
      cand.chained = true;
      chained.push(cand);
    }
    ctx.markSkillUsed(player.id, "雪恨");
    logs.push(
      `${player.name} 发动，弃置红色牌，横置 ${chained.map((p) => p.name).join("、")}，对 ${target.name} 造成 1 点火焰伤害`
    );
    await ctx.applyDamage(player, target, 1, "雪恨", logs, void 0, "fire");
    const deathLogs = await ctx.resolveDeaths();
    logs.push(...deathLogs);
    const winners = ctx.resolveWinner();
    if (winners.length > 0) {
      await ctx.advanceIfCurrentPlayerDead(logs);
    }
    return logs;
  }
};
export {
  skill_default as default
};
