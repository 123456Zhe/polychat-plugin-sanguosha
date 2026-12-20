// 由 scripts/build-generals.mjs 从上游 generals/界刘谌/战绝.skill.ts 转译生成，勿手改。
const drawnViaZhanJue = (ctx, playerId) => ctx.skillCountsThisTurn.get(playerId)?.get("战绝摸牌") ?? 0;
const addDrawnViaZhanJue = (ctx, playerId, count) => {
  const counts = ctx.skillCountsThisTurn.get(playerId) ?? /* @__PURE__ */ new Map();
  counts.set("战绝摸牌", (counts.get("战绝摸牌") ?? 0) + count);
  ctx.skillCountsThisTurn.set(playerId, counts);
};
var skill_default = {
  id: "战绝",
  displayName: "战绝",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动战绝（将全部手牌当决斗使用，结算后你和受伤的角色各摸一张牌）",
  description: "出牌阶段，你可以将所有手牌当【决斗】使用，然后你和受伤的角色各摸一张牌。若你此法摸过两张或更多的牌，则本回合战绝失效。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") {
      return false;
    }
    if (player.hand.length < 1) {
      return false;
    }
    if (drawnViaZhanJue(ctx, player.id) >= 2) {
      return false;
    }
    return ctx.players.some((p) => p.alive && p.id !== player.id);
  },
  getTargets: (ctx, player) => ctx.players.filter((p) => p.alive && p.id !== player.id).map((p) => p.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find((p) => p.id === targetId && p.alive);
    if (!target) {
      return [`${player.name} 发动战绝失败：目标不合法`];
    }
    if (player.hand.length < 1) {
      return [`${player.name} 发动战绝失败：没有手牌`];
    }
    if (drawnViaZhanJue(ctx, player.id) >= 2) {
      return [`${player.name} 发动战绝失败：本回合战绝已失效`];
    }
    const handCopy = [...player.hand];
    for (const card of handCopy) {
      const removed = await ctx.removeUsableCardBySourceId(player, `hand:${card.id}`);
      if (removed) {
        await ctx.discardCards([removed], player, "弃置", logs);
      }
    }
    logs.push(`${player.name} 发动战绝，将 ${handCopy.length} 张手牌当【决斗】对 ${target.name} 使用`);
    const playerHpBefore = player.hp;
    const targetHpBefore = target.hp;
    logs.push(...await ctx.resolveDuel(player, target));
    logs.push(...await ctx.resolveDeaths());
    logs.push(...ctx.resolveWinner());
    await ctx.advanceIfCurrentPlayerDead(logs);
    const playerInjured = player.hp < playerHpBefore;
    const targetInjured = target.hp < targetHpBefore;
    let playerDrawn = 0;
    if (player.alive) {
      const drawn = ctx.drawCards(player.id, 1);
      playerDrawn += drawn;
      logs.push(`${player.name} 发动战绝摸 ${drawn} 张牌`);
    }
    if (targetInjured && target.alive) {
      const drawn = ctx.drawCards(target.id, 1);
      logs.push(`${target.name} 因战绝受伤，摸 ${drawn} 张牌`);
    }
    if (playerInjured && player.alive) {
      const drawn = ctx.drawCards(player.id, 1);
      playerDrawn += drawn;
      logs.push(`${player.name} 既是发动者又是受伤者，再摸 ${drawn} 张牌`);
    }
    if (playerDrawn > 0) {
      addDrawnViaZhanJue(ctx, player.id, playerDrawn);
      if (drawnViaZhanJue(ctx, player.id) >= 2) {
        logs.push(`${player.name} 本回合经战绝已摸 ${drawnViaZhanJue(ctx, player.id)} 张牌，战绝失效`);
      }
    }
    return logs;
  }
};
export {
  skill_default as default
};
