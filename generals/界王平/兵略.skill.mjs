// 由 scripts/build-generals.mjs 从上游 generals/界王平/兵略.skill.ts 转译生成，勿手改。
const binglueTargets = /* @__PURE__ */ new WeakMap();
const takeFeijunTarget = (ctx, playerId) => {
  const flags = ctx.skillFlagsThisTurn.get(playerId);
  if (!flags) {
    return void 0;
  }
  for (const flag of flags) {
    if (flag.startsWith("飞军发动:")) {
      flags.delete(flag);
      return flag.slice("飞军发动:".length);
    }
  }
  return void 0;
};
var skill_default = {
  id: "兵略",
  displayName: "兵略",
  kind: "triggered",
  description: "锁定技，当你对每名其他角色第一次发动“飞军”时，你摸两张牌（经飞军弃牌时的 hand_card_lost 钩子结算）。",
  triggers: ["hand_card_lost"],
  onTrigger: {
    hand_card_lost: (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) {
        return;
      }
      if (!ctx.hasSkill(actor, "界王平/兵略")) {
        return;
      }
      const targetId = takeFeijunTarget(ctx, actor.id);
      if (!targetId) {
        return;
      }
      const target = ctx.players.find((p) => p.id === targetId);
      let targets = binglueTargets.get(actor);
      if (!targets) {
        targets = /* @__PURE__ */ new Set();
        binglueTargets.set(actor, targets);
      }
      if (targets.has(targetId)) {
        return;
      }
      targets.add(targetId);
      const names = [...targets].map(
        (id) => ctx.players.find((p) => p.id === id)?.name ?? id
      );
      ctx.setPublicStatus(actor, "界王平/兵略", `兵略·已飞军：${names.join("、")}`);
      const drawn = ctx.drawCards(actor.id, 2);
      logs.push(
        `${actor.name} 的兵略生效（第一次对 ${target?.name ?? targetId} 发动飞军），摸 ${drawn} 张牌`
      );
    }
  }
};
export {
  skill_default as default
};
