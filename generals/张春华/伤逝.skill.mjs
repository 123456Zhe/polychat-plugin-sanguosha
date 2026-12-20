// 由 scripts/build-generals.mjs 从上游 generals/张春华/伤逝.skill.ts 转译生成，勿手改。
const SKILL_ID = "张春华/伤逝";
const verifyCounters = { "伤逝": 0 };
async function tryShangShi(ctx, holder, logs) {
  if (!holder.alive || holder.hp <= 0) return;
  if (ctx.phase === "弃牌阶段") return;
  const lost = holder.maxHp - holder.hp;
  const before = holder.hand.length;
  const need = lost - before;
  if (need <= 0) return;
  if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
  const drawn = ctx.drawCards(holder.id, need);
  if (drawn > 0) {
    verifyCounters["伤逝"] += 1;
    logs.push(
      `${holder.name} 发动【伤逝】，手牌 ${before} 张小于已损失体力 ${lost}，摸了 ${drawn} 张牌`
    );
  }
}
var skill_default = {
  id: "伤逝",
  displayName: "伤逝",
  kind: "triggered",
  triggers: ["hand_card_lost", "after_damage", "end_phase_start"],
  optional: true,
  description: "当你的手牌数小于X时，你可以将手牌摸至X张（X为你已损失的体力值）。",
  onTrigger: {
    hand_card_lost: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      await tryShangShi(ctx, holder, logs);
    },
    after_damage: async (ctx, payload, logs) => {
      const holder = payload.target;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      await tryShangShi(ctx, holder, logs);
    },
    end_phase_start: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      await tryShangShi(ctx, holder, logs);
    }
  }
};
export {
  skill_default as default,
  verifyCounters
};
