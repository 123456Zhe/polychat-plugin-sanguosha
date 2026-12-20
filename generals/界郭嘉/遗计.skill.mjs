// 由 scripts/build-generals.mjs 从上游 generals/界郭嘉/遗计.skill.ts 转译生成，勿手改。
const SKILL_ID = "界郭嘉/遗计";
var skill_default = {
  id: "遗计",
  displayName: "遗计",
  kind: "triggered",
  triggers: ["after_damage"],
  optional: true,
  description: "当你受到1点伤害后，你可以摸两张牌，然后你可以将至多两张手牌交给一或两名其他角色。",
  onTrigger: {
    after_damage: async (ctx, payload, logs) => {
      const holder = payload.target;
      if (!holder || !holder.alive) return;
      if (!ctx.hasSkill(holder, SKILL_ID)) return;
      const points = Math.max(0, payload.damage ?? 0);
      if (points === 0) return;
      if (holder.hp <= 0) return;
      for (let i = 0; i < points; i += 1) {
        if (!holder.alive || holder.hp <= 0) return;
        if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) continue;
        const drawn = ctx.drawCards(holder.id, 2);
        logs.push(`${holder.name} 发动【遗计】，摸 ${drawn} 张牌`);
        const others = ctx.players.filter((player) => player.alive && player.id !== holder.id).sort(
          (a, b) => a.hand.length - b.hand.length || a.id.localeCompare(b.id)
        );
        if (others.length === 0) continue;
        const first = others[0];
        if (!first) continue;
        const plan = others.length === 1 ? [first, first] : others.slice(0, 2);
        const giveCount = Math.min(2, holder.hand.length);
        let given = 0;
        for (const recipient of plan) {
          if (given >= giveCount) break;
          if (holder.hand.length === 0) break;
          const card = holder.hand[holder.hand.length - 1];
          if (!card) break;
          const index = holder.hand.findIndex((item) => item.id === card.id);
          if (index < 0) break;
          const removed = await ctx.removeHandCardAt(holder, index, logs);
          if (!removed) break;
          recipient.hand.push(removed);
          given += 1;
          logs.push(
            `${holder.name} 发动【遗计】，将一张手牌交给 ${recipient.name}`
          );
        }
      }
    }
  }
};
export {
  skill_default as default
};
