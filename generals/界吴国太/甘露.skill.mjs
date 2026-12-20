// 由 scripts/build-generals.mjs 从上游 generals/界吴国太/甘露.skill.ts 转译生成，勿手改。
const EQUIP_SLOTS = ["weapon", "armor", "defenseHorse", "attackHorse", "treasure"];
function equipCount(p) {
  let n = 0;
  for (const slot of EQUIP_SLOTS) {
    if (p[slot] != null) n += 1;
  }
  return n;
}
function lostHp(p) {
  return p.maxHp - p.hp;
}
function validPartner(ctx, user, a) {
  const limit = lostHp(user);
  const aCount = equipCount(a);
  let best;
  let bestCount = -1;
  for (const cand of ctx.players) {
    if (!cand.alive || cand.id === a.id) continue;
    if (Math.abs(equipCount(cand) - aCount) > limit) continue;
    const c = equipCount(cand);
    if (c > bestCount || c === bestCount && best !== void 0 && cand.id < best.id) {
      best = cand;
      bestCount = c;
    }
  }
  return best;
}
var skill_default = {
  id: "甘露",
  displayName: "甘露",
  kind: "active",
  description: "出牌阶段限一次，你可以选择两名装备区里的牌数之差不大于你已损失体力值的角色，交换他们装备区里的牌。",
  requiresTarget: true,
  targetIntent: "any",
  canUse: (ctx, player) => {
    if (!player.alive) return false;
    if (ctx.skillUsedThisTurn.get(player.id)?.has("界吴国太/甘露")) return false;
    for (const a of ctx.players) {
      if (!a.alive) continue;
      if (validPartner(ctx, player, a)) return true;
    }
    return false;
  },
  getTargets: (ctx, player) => ctx.players.filter((a) => a.alive && validPartner(ctx, player, a) !== void 0).map((a) => a.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const a = ctx.players.find((p) => p.id === targetId);
    if (!a || !a.alive) {
      logs.push(`${player.name} 发动甘露失败：未选中有效角色`);
      return logs;
    }
    const b = validPartner(ctx, player, a);
    if (!b) {
      logs.push(`${player.name} 发动甘露失败：没有满足条件的第二名角色`);
      return logs;
    }
    const diff = Math.abs(equipCount(a) - equipCount(b));
    for (const slot of EQUIP_SLOTS) {
      const recA = a;
      const recB = b;
      const tmp = recA[slot];
      recA[slot] = recB[slot];
      recB[slot] = tmp;
    }
    const tmpCards = a.treasureCards;
    a.treasureCards = b.treasureCards;
    b.treasureCards = tmpCards;
    ctx.markSkillUsed(player.id, "界吴国太/甘露");
    logs.push(
      `${player.name} 发动：交换 ${a.name} 与 ${b.name} 装备区里的牌（装备数之差 ${diff}，已损失体力 ${lostHp(player)}）`
    );
    return logs;
  }
};
export {
  skill_default as default
};
