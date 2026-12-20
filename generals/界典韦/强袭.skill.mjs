// 由 scripts/build-generals.mjs 从上游 generals/界典韦/强袭.skill.ts 转译生成，勿手改。
const WEAPON_TYPES = /* @__PURE__ */ new Set([
  "诸葛连弩",
  "雌雄双股剑",
  "青釭剑",
  "寒冰剑",
  "银月枪",
  "古锭刀",
  "丈八蛇矛",
  "青龙偃月刀",
  "贯石斧",
  "方天画戟",
  "麒麟弓",
  "朱雀羽扇"
]);
const usedOn = (ctx, playerId, targetId) => (ctx.skillCountsThisTurn.get(playerId)?.get(`强袭:${targetId}`) ?? 0) > 0;
const markUsedOn = (ctx, playerId, targetId) => {
  const counts = ctx.skillCountsThisTurn.get(playerId) ?? /* @__PURE__ */ new Map();
  counts.set(`强袭:${targetId}`, (counts.get(`强袭:${targetId}`) ?? 0) + 1);
  ctx.skillCountsThisTurn.set(playerId, counts);
};
const availableTargets = (ctx, player) => ctx.players.filter(
  (candidate) => candidate.alive && candidate.id !== player.id && !usedOn(ctx, player.id, candidate.id)
);
const handWeaponSources = (ctx, player) => ctx.buildUsableSources(player).filter(
  (source) => source.origin === "hand" && source.card !== void 0 && WEAPON_TYPES.has(source.card.type)
);
var skill_default = {
  id: "强袭",
  displayName: "强袭",
  kind: "active",
  requiresTarget: true,
  targetIntent: "enemy",
  label: "发动强袭（失去1体力/弃武器牌，对一名其他角色造成1点伤害，每名角色每回合限一次）",
  description: "出牌阶段对每名角色各限一次：你可以失去 1 点体力或弃置一张武器牌（手牌或已装备的），然后对一名其他角色造成 1 点伤害（暂不计距离/马匹修正）。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") {
      return false;
    }
    return availableTargets(ctx, player).length > 0;
  },
  getTargets: (ctx, player) => availableTargets(ctx, player).map((candidate) => candidate.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find((candidate) => candidate.id === targetId && candidate.alive);
    if (!target || usedOn(ctx, player.id, target.id)) {
      return [`${player.name} 发动强袭失败：目标不合法或本回合已对其发动过`];
    }
    const weapons = handWeaponSources(ctx, player);
    const hasWeapon = weapons.length > 0 || player.weapon !== null;
    let discardWeapon = false;
    if (hasWeapon) {
      const decision = await ctx.decide({
        kind: "optional-effect",
        requestId: ctx.nextInteractionId(),
        playerId: player.id,
        effect: "界典韦/强袭弃置武器",
        reason: "强袭：弃置一张武器牌（是）还是失去 1 点体力（否）？"
      });
      discardWeapon = decision.choice === "effect" && decision.enabled;
    }
    if (discardWeapon) {
      if (weapons.length > 0) {
        const pick = await ctx.decide({
          kind: "choose-discard",
          requestId: ctx.nextInteractionId(),
          playerId: player.id,
          reason: "强袭：选择一张武器牌弃置",
          sources: weapons,
          count: 1,
          allowPass: false
        });
        if (pick.choice !== "card") {
          return [`${player.name} 发动强袭失败：未选择武器牌`];
        }
        const removed = await ctx.removeUsableCardBySourceId(player, pick.sourceId);
        if (removed) {
          await ctx.discardCards([removed], player, "弃置", logs);
        }
        logs.push(`${player.name} 发动强袭，弃置一张武器手牌`);
      } else if (player.weapon !== null) {
        const discarded = player.weapon;
        player.weapon = null;
        ctx.discardPile.push({
          id: `qiangxi-weapon-${ctx.nextInteractionId()}`,
          type: discarded,
          suit: "none",
          rank: 0,
          color: "colorless"
        });
        logs.push(`${player.name} 发动强袭，弃置已装备的武器 ${discarded}`);
      }
    } else {
      player.hp -= 1;
      logs.push(`${player.name} 发动强袭，失去 1 点体力（剩余 ${player.hp}）`);
      if (player.hp <= 0) {
        logs.push(...await ctx.resolveDeaths());
        const winnerLogs = ctx.resolveWinner();
        logs.push(...winnerLogs);
        await ctx.advanceIfCurrentPlayerDead(logs);
        if (winnerLogs.length > 0) {
          return logs;
        }
      }
    }
    markUsedOn(ctx, player.id, target.id);
    ctx.markSkillUsed(player.id, "强袭");
    logs.push(`${player.name} 的强袭对 ${target.name} 造成 1 点伤害`);
    await ctx.applyDamage(player, target, 1, "强袭", logs);
    logs.push(...await ctx.resolveDeaths());
    logs.push(...ctx.resolveWinner());
    await ctx.advanceIfCurrentPlayerDead(logs);
    return logs;
  }
};
export {
  skill_default as default
};
