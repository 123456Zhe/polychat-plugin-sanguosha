// 由 scripts/build-generals.mjs 从上游 generals/卞夫人/挽危.skill.ts 转译生成，勿手改。
const SKILL_ID = "卞夫人/挽危";
function healForWanWei(holder, target) {
  const heal = holder.hp + 1;
  const before = target.hp;
  let after;
  let toOne = false;
  if (target.hp <= 0 && 1 - target.hp > heal) {
    after = 1;
    toOne = true;
  } else {
    after = Math.min(target.maxHp, target.hp + heal);
  }
  target.hp = after;
  return { before, after, toOne };
}
var skill_default = {
  id: "挽危",
  displayName: "挽危",
  kind: "active",
  description: "每轮限一次，出牌阶段，你可以令一名其他角色回复X+1点体力；一名其他角色进入濒死状态时，你可以令其回复X+1点体力（若其脱离濒死状态需回复的体力值大于X+1则改为将体力回复至1点），然后你失去X点体力（X为你的体力值）。",
  triggers: ["dying"],
  requiresTarget: true,
  targetIntent: "ally",
  globalHook: true,
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if (ctx.isSkillUsedThisRound(player.id, "挽危")) return false;
    return ctx.players.some((p) => p.alive && p.id !== player.id && p.hp < p.maxHp);
  },
  getTargets: (ctx, player) => ctx.players.filter((p) => p.alive && p.id !== player.id && p.hp < p.maxHp).sort((a, b) => a.hp - b.hp || a.id.localeCompare(b.id)).map((p) => p.id),
  play: async (ctx, player, targetId) => {
    const logs = [];
    const target = ctx.players.find((p) => p.id === targetId);
    if (!target || !target.alive || target.id === player.id) {
      logs.push(`${player.name} 发动【挽危】失败：未选中有效角色`);
      return logs;
    }
    const x = player.hp;
    const { before, after, toOne } = healForWanWei(player, target);
    player.hp -= x;
    ctx.markSkillUsedThisRound(player.id, "挽危");
    logs.push(
      `${player.name} 发动【挽危】，令 ${target.name} 回复体力（${before}→${after}${toOne ? "，改为回复至 1 点" : ""}），自己失去 ${x} 点体力`
    );
    logs.push(...await ctx.resolveDeaths());
    logs.push(...ctx.resolveWinner());
    await ctx.advanceIfCurrentPlayerDead(logs);
    return logs;
  },
  onTrigger: {
    dying: async (ctx, payload, logs) => {
      const holder = ctx.players.find((p) => ctx.hasSkill(p, SKILL_ID));
      if (!holder || !holder.alive) return;
      const dying = payload.actor;
      if (!dying || !dying.alive || dying.id === holder.id) return;
      if (dying.hp > 0) return;
      if (ctx.isSkillUsedThisRound(holder.id, "挽危")) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const x = holder.hp;
      const { before, after, toOne } = healForWanWei(holder, dying);
      holder.hp -= x;
      ctx.markSkillUsedThisRound(holder.id, "挽危");
      logs.push(
        `${holder.name} 发动【挽危】，令濒死的 ${dying.name} 回复体力（${before}→${after}${toOne ? "，改为回复至 1 点" : ""}），自己失去 ${x} 点体力`
      );
    }
  }
};
export {
  skill_default as default
};
