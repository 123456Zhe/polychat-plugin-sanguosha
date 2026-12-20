// 由 scripts/build-generals.mjs 从上游 generals/界黄盖/诈降.skill.ts 转译生成，勿手改。
const SKILL_ID = "界黄盖/诈降";
var skill_default = {
  id: "诈降",
  displayName: "诈降",
  kind: "triggered",
  label: "诈降（锁定技，失去体力后摸三张牌；出牌阶段内红杀增益）",
  description: "锁定技，当你失去1点体力后，你摸三张牌。若此时在你的出牌阶段内，则直到回合结束你使用红色【杀】无距离限制且不能被响应，且你可以多使用一张【杀】。",
  triggers: ["hp_lost"],
  onTrigger: {
    hp_lost: (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !ctx.hasSkill(actor, SKILL_ID)) return;
      ctx.drawCards(actor.id, 3);
      logs.push(`${actor.name} 发动【诈降】：失去体力，摸三张牌`);
      if (ctx.phase === "出牌阶段" && ctx.currentPlayer.id === actor.id) {
        ctx.addSlashBonus(actor, {
          extraUses: 1,
          ignoreDistanceIf: (card) => card !== void 0 && card.color === "red",
          unrespondableIf: (card) => card !== void 0 && card.color === "red"
        });
        logs.push(`${actor.name} 的【诈降】：直到回合结束，使用红色【杀】无距离限制且不能被响应，且可以多使用一张【杀】`);
      }
    }
  }
};
export {
  skill_default as default
};
