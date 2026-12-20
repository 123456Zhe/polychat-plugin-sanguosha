// 由 scripts/build-generals.mjs 从上游 generals/张角/雷击.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "雷击",
  displayName: "雷击",
  kind: "triggered",
  optional: true,
  triggers: ["card_used"],
  description: "当你使用或打出【闪】时，你可以令一名其他角色（引擎自动选择体力最低者）进行判定，若结果为黑桃，你对其造成 2 点雷电伤害。",
  onTrigger: {
    card_used: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive || !ctx.hasSkill(actor, "张角/雷击")) {
        return;
      }
      if (payload.card?.type !== "闪") {
        return;
      }
      if (payload.reason !== "使用" && payload.reason !== "打出") {
        return;
      }
      const others = ctx.players.filter((player) => player.alive && player.id !== actor.id);
      if (others.length === 0) {
        return;
      }
      const target = [...others].sort((a, b) => a.hp - b.hp || a.hand.length - b.hand.length)[0];
      if (!target) {
        return;
      }
      if (!await ctx.shouldActivateOptionalEffect(actor, "张角/雷击")) {
        return;
      }
      logs.push(`${actor.name} 发动雷击，指定 ${target.name}，开始判定`);
      const judgment = await ctx.drawJudgmentCard(`${actor.name} 的雷击`, logs, actor);
      if (!judgment) {
        return;
      }
      if (judgment.suit !== "spade") {
        logs.push(`${actor.name} 的雷击判定失败（非黑桃），${target.name} 未受到伤害`);
        return;
      }
      logs.push(`${actor.name} 的雷击判定成功，对 ${target.name} 造成 2 点雷电伤害`);
      await ctx.applyDamage(actor, target, 2, "雷击", logs, judgment, "thunder");
      await ctx.resolveDeaths();
      ctx.resolveWinner();
      await ctx.advanceIfCurrentPlayerDead(logs);
    }
  }
};
export {
  skill_default as default
};
