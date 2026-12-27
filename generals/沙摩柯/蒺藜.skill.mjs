// 由 scripts/build-generals.mjs 从上游 generals/沙摩柯/蒺藜.skill.ts 转译生成，勿手改。
const SKILL_ID = "沙摩柯/蒺藜";
const usedCount = /* @__PURE__ */ new WeakMap();
var skill_default = {
  id: "蒺藜",
  displayName: "蒺藜",
  kind: "triggered",
  optional: true,
  globalHook: true,
  triggers: ["turn_start", "card_used", "end_phase_start"],
  description: "当你于一回合内使用或打出第X张牌时，你可以摸X张牌（X为你的攻击范围）。",
  onTrigger: {
    turn_start: (ctx) => {
      for (const player of ctx.players) {
        if (!ctx.hasSkill(player, SKILL_ID)) continue;
        usedCount.delete(player);
        ctx.setPublicStatus(player, SKILL_ID, null);
      }
    },
    end_phase_start: (ctx) => {
      for (const player of ctx.players) {
        if (!ctx.hasSkill(player, SKILL_ID)) continue;
        ctx.setPublicStatus(player, SKILL_ID, null);
      }
    },
    card_used: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !holder.alive || !ctx.hasSkill(holder, SKILL_ID)) return;
      const count = (usedCount.get(holder) ?? 0) + 1;
      usedCount.set(holder, count);
      const range = ctx.getAttackRange(holder);
      ctx.setPublicStatus(
        holder,
        SKILL_ID,
        `蒺藜·本回合用牌${count}（攻击范围${range}）`
      );
      if (count !== range) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const drawn = ctx.drawCards(holder.id, range);
      logs.push(
        `${holder.name} 发动【蒺藜】：本回合使用/打出第 ${count} 张牌，攻击范围为 ${range}，摸了 ${drawn} 张牌`
      );
    }
  }
};
export {
  skill_default as default
};
