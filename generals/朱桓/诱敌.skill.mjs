// 由 scripts/build-generals.mjs 从上游 generals/朱桓/诱敌.skill.ts 转译生成，勿手改。
const SKILL_ID = "朱桓/诱敌";
const SLASH_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀"]);
var skill_default = {
  id: "诱敌",
  displayName: "诱敌",
  kind: "triggered",
  optional: true,
  triggers: ["end_phase_start"],
  description: "结束阶段，你可以令一名其他角色弃置你的一张牌，若弃置的牌不为【杀】，你获得其一张牌。",
  onTrigger: {
    end_phase_start: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !holder.alive || !ctx.hasSkill(holder, SKILL_ID)) return;
      if (holder.hand.length === 0) return;
      const target = ctx.players.filter(
        (player) => player.alive && player.id !== holder.id && ctx.hasRemovableCard(player)
      ).sort(
        (a, b) => b.hand.length - a.hand.length || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
      )[0];
      if (!target) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const index = ctx.randomIndex(holder.hand.length);
      const discarded = await ctx.removeHandCardAt(holder, index, logs);
      if (!discarded) return;
      await ctx.discardCards([discarded], holder, "弃置", logs);
      logs.push(
        `${holder.name} 发动【诱敌】：令 ${target.name} 弃置其一张牌（${discarded.type}）`
      );
      if (SLASH_TYPES.has(discarded.type)) {
        logs.push(`${holder.name} 被弃置的是【${discarded.type}】，【诱敌】不获得牌`);
        return;
      }
      if (!target.alive || !ctx.hasRemovableCard(target)) {
        logs.push(`${target.name} 没有可获得的牌，【诱敌】未获得牌`);
        return;
      }
      logs.push(...await ctx.removeRandomCardFromPlayer(target, "获得", holder));
      logs.push(`${holder.name} 的【诱敌】生效：获得 ${target.name} 的一张牌`);
    }
  }
};
export {
  skill_default as default
};
