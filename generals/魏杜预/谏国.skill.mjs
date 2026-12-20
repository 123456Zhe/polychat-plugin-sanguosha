// 由 scripts/build-generals.mjs 从上游 generals/魏杜预/谏国.skill.ts 转译生成，勿手改。
const KEY_DRAW_DISCARD = "魏杜预/谏国·摸弃";
const KEY_DISCARD_DRAW = "魏杜预/谏国·弃摸";
function branchFor(user, target) {
  if (target.id === user.id && target.hand.length >= 2) return "discard-draw";
  return "draw-discard";
}
function branchKey(branch) {
  return branch === "draw-discard" ? KEY_DRAW_DISCARD : KEY_DISCARD_DRAW;
}
function branchUsed(ctx, user, branch) {
  return ctx.skillUsedThisTurn.get(user.id)?.has(branchKey(branch)) ?? false;
}
var skill_default = {
  id: "谏国",
  displayName: "谏国",
  kind: "active",
  description: "出牌阶段每项限一次，你可以令一名角色摸一张牌，然后弃置一半数量的手牌；或令其弃置一张牌，然后摸当前手牌数一半数量的牌。（向上取整）",
  requiresTarget: true,
  targetIntent: "any",
  canUse: (ctx, player) => {
    if (!player.alive) return false;
    return ctx.players.some(
      (t) => t.alive && !branchUsed(ctx, player, branchFor(player, t))
    );
  },
  getTargets: (ctx, player) => ctx.players.filter((t) => t.alive && !branchUsed(ctx, player, branchFor(player, t))).map((t) => t.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find((p) => p.id === targetId);
    if (!target || !target.alive) {
      logs.push(`${player.name} 发动【谏国】失败：未选中有效角色`);
      return logs;
    }
    const branch = branchFor(player, target);
    if (branchUsed(ctx, player, branch)) {
      logs.push(`${player.name} 发动【谏国】失败：该项本回合已用过`);
      return logs;
    }
    ctx.markSkillUsed(player.id, branchKey(branch));
    if (branch === "draw-discard") {
      const drawn = ctx.drawCards(target.id, 1);
      const handSources = ctx.buildUsableSources(target).filter((s) => s.origin === "hand");
      const half = Math.ceil(target.hand.length / 2);
      const discarded = half > 0 ? await ctx.requestDiscardSelection(target, half, "谏国：弃置一半数量的手牌", handSources) : [];
      for (const card of discarded) await ctx.discardCards([card], target, "弃置", logs);
      logs.push(
        `${player.name} 发动【谏国】：${target.name} 摸 ${drawn} 张牌，然后弃置 ${discarded.length} 张手牌`
      );
    } else {
      const handSources = ctx.buildUsableSources(target).filter((s) => s.origin === "hand");
      const discarded = await ctx.requestDiscardSelection(target, 1, "谏国：弃置一张牌", handSources);
      for (const card of discarded) await ctx.discardCards([card], target, "弃置", logs);
      const half = Math.ceil(target.hand.length / 2);
      const drawn = half > 0 ? ctx.drawCards(target.id, half) : 0;
      logs.push(
        `${player.name} 发动【谏国】：${target.name} 弃置 ${discarded.length} 张牌，然后摸 ${drawn} 张牌`
      );
    }
    return logs;
  }
};
export {
  skill_default as default
};
