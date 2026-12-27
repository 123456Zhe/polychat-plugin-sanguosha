// 由 scripts/build-generals.mjs 从上游 generals/界张飞/咆哮.skill.ts 转译生成，勿手改。
const SKILL_ID = "界张飞/咆哮";
const bonusPending = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "咆哮",
  displayName: "咆哮",
  kind: "triggered",
  // 需在任何角色的回合开始时清理持有者的 flag（不只是持有者自己的回合）。
  globalHook: true,
  rules: { slashLimitExempt: true },
  label: "咆哮（锁定技，杀无次数限制；杀被抵消后下次伤害+1）",
  description: "锁定技，你使用【杀】无次数限制。当你使用的【杀】被抵消后，你本回合下一次造成的伤害+1。",
  triggers: ["turn_start", "slash_dodged", "before_damage"],
  onTrigger: {
    turn_start: (ctx) => {
      for (const player of ctx.players) {
        if (!bonusPending.has(player)) continue;
        bonusPending.delete(player);
        ctx.setPublicStatus(player, SKILL_ID, null);
      }
    },
    slash_dodged: (ctx, payload, logs) => {
      const attacker = payload.source;
      if (!attacker || payload.via !== "dodge") return;
      if (!ctx.hasSkill(attacker, SKILL_ID)) return;
      bonusPending.set(attacker, ctx.currentPlayer);
      ctx.setPublicStatus(attacker, SKILL_ID, "咆哮·下次伤害+1");
      logs.push(`${attacker.name} 的【咆哮】：使用的【杀】被抵消，本回合下一次造成的伤害+1`);
    },
    before_damage: (ctx, payload) => {
      const source = payload.source;
      if (!source) return;
      const turnOwner = bonusPending.get(source);
      if (turnOwner === void 0) return;
      if (turnOwner !== ctx.currentPlayer) {
        bonusPending.delete(source);
        ctx.setPublicStatus(source, SKILL_ID, null);
        return;
      }
      if (payload.damage === void 0) return;
      bonusPending.delete(source);
      ctx.setPublicStatus(source, SKILL_ID, null);
      payload.damage += 1;
    }
  }
};
export {
  skill_default as default
};
