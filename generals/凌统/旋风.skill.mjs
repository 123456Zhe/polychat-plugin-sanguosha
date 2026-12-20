// 由 scripts/build-generals.mjs 从上游 generals/凌统/旋风.skill.ts 转译生成，勿手改。
const pickVictims = (ctx, actor) => ctx.players.filter((player) => player.alive && player.id !== actor.id && ctx.hasRemovableCard(player)).sort((a, b) => b.hand.length - a.hand.length || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).slice(0, 2);
var skill_default = {
  id: "旋风",
  displayName: "旋风",
  kind: "triggered",
  optional: true,
  triggers: ["equip_lost"],
  description: "每当你失去装备区里的一张牌时，你可以依次弃置一至两名其他角色的各一张牌。",
  onTrigger: {
    equip_lost: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor) {
        return;
      }
      if (!ctx.hasSkill(actor, "凌统/旋风")) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(actor, "凌统/旋风")) {
        return;
      }
      const victims = pickVictims(ctx, actor);
      if (victims.length === 0) {
        logs.push(`${actor.name} 发动旋风，但没有可弃牌的其他角色`);
        return;
      }
      logs.push(`${actor.name} 失去装备${payload.equip ?? ""}，发动旋风弃置 ${victims.map((victim) => victim.name).join("、")} 的牌`);
      for (const victim of victims) {
        if (!victim.alive || !ctx.hasRemovableCard(victim)) {
          continue;
        }
        logs.push(...await ctx.removeRandomCardFromPlayer(victim, "弃置", void 0));
      }
      logs.push(`${actor.name} 的旋风结算完毕`);
    }
  }
};
export {
  skill_default as default
};
