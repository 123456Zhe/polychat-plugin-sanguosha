// 由 scripts/build-generals.mjs 从上游 generals/张星彩/枪舞.skill.ts 转译生成，勿手改。
const SKILL_ID = "张星彩/枪舞";
var skill_default = {
  id: "枪舞",
  displayName: "枪舞",
  kind: "active",
  requiresTarget: false,
  label: "发动【枪舞】（进行判定，本回合按判定点数改杀规则）",
  description: "出牌阶段限一次，你可以进行判定，然后直到回合结束，你使用点数小于判定结果的【杀】无距离限制，且你使用点数大于判定结果的【杀】不计入使用次数且无次数限制。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    return (ctx.skillCountsThisTurn.get(player.id)?.get(SKILL_ID) ?? 0) < 1;
  },
  play: async (ctx, player) => {
    const logs = [];
    const judged = await ctx.drawJudgmentCard("枪舞", logs, player);
    if (!judged) {
      return [`${player.name} 发动【枪舞】失败：没有判定牌`];
    }
    const rank = judged.rank;
    ctx.addSlashBonus(player, {
      ignoreDistanceIf: (card) => card !== void 0 && card.rank < rank,
      uncountedIf: (card) => card !== void 0 && card.rank > rank
    });
    const counts = ctx.skillCountsThisTurn.get(player.id) ?? /* @__PURE__ */ new Map();
    counts.set(SKILL_ID, (counts.get(SKILL_ID) ?? 0) + 1);
    ctx.skillCountsThisTurn.set(player.id, counts);
    ctx.markSkillUsed(player.id, SKILL_ID);
    ctx.setPublicStatus(player, SKILL_ID, `枪舞·判定${rank}点`);
    logs.push(
      `${player.name} 发动【枪舞】：判定结果为 ${rank} 点，本回合使用点数小于 ${rank} 的【杀】无距离限制，点数大于 ${rank} 的【杀】不计入使用次数且无次数限制`
    );
    return logs;
  },
  triggers: ["end_phase_start", "turn_start"],
  onTrigger: {
    end_phase_start: (ctx, payload) => {
      if (payload.actor) ctx.setPublicStatus(payload.actor, SKILL_ID, null);
    },
    turn_start: (ctx, payload) => {
      if (payload.actor) ctx.setPublicStatus(payload.actor, SKILL_ID, null);
    }
  }
};
export {
  skill_default as default
};
