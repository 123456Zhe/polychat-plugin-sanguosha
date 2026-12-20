// 由 scripts/build-generals.mjs 从上游 generals/诸葛瑾/弘援.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "弘援",
  displayName: "弘援",
  kind: "triggered",
  description: "摸牌阶段，你可以少摸一张牌，然后令至多两名其他角色各摸一张牌。",
  triggers: ["before_draw"],
  onTrigger: {
    before_draw: async (ctx, payload, logs) => {
      const player = payload.actor;
      if (!player || !player.alive) return;
      if (!ctx.hasSkill(player, "诸葛瑾/弘援")) return;
      const count = payload.drawCount ?? 0;
      if (count < 1) return;
      if (!await ctx.shouldActivateOptionalEffect(player, "诸葛瑾/弘援")) return;
      payload.drawCount = count - 1;
      const others = ctx.players.filter((p) => p.alive && p.id !== player.id).slice(0, 2);
      for (const target of others) {
        ctx.drawCards(target.id, 1);
      }
      logs.push(
        `${player.name} 发动弘援，少摸一张牌，${others.map((p) => p.name).join("、") || "无其他角色"}各摸一张牌`
      );
    }
  }
};
export {
  skill_default as default
};
