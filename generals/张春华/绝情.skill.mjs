// 由 scripts/build-generals.mjs 从上游 generals/张春华/绝情.skill.ts 转译生成，勿手改。
const SKILL_ID = "张春华/绝情";
const verifyCounters = { "绝情": 0 };
var skill_default = {
  id: "绝情",
  displayName: "绝情",
  kind: "triggered",
  triggers: ["before_damage"],
  optional: false,
  description: "锁定技，你即将造成的伤害视为失去体力。",
  onTrigger: {
    before_damage: (ctx, payload, logs) => {
      const holder = payload.source;
      const target = payload.target;
      if (!holder || !target) return;
      if (!ctx.hasSkill(holder, SKILL_ID)) return;
      const amount = payload.damage ?? 0;
      if (amount <= 0) return;
      if (payload.reason === "闪电") return;
      if (holder.id === target.id) return;
      payload.damage = 0;
      target.hp -= amount;
      verifyCounters["绝情"] += 1;
      logs.push(
        `${holder.name} 发动【绝情】，${target.name} 失去 ${amount} 点体力（伤害视为体力流失）`
      );
    }
  }
};
export {
  skill_default as default,
  verifyCounters
};
