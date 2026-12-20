// 由 scripts/build-generals.mjs 从上游 generals/界李典/忘隙.skill.ts 转译生成，勿手改。
const SKILL_ID = "界李典/忘隙";
var skill_default = {
  id: "忘隙",
  displayName: "忘隙",
  kind: "triggered",
  triggers: ["after_damage"],
  optional: true,
  description: "当你对其他角色造成1点伤害后，或受到其他角色造成的1点伤害后，你可以与该角色各摸一张牌。",
  onTrigger: {
    after_damage: async (ctx, payload, logs) => {
      const source = payload.source ?? null;
      const target = payload.target;
      if (!target || !source) return;
      if (source.id === target.id) return;
      const pairs = [];
      if (ctx.hasSkill(source, SKILL_ID)) {
        pairs.push({ holder: source, other: target });
      }
      if (ctx.hasSkill(target, SKILL_ID)) {
        pairs.push({ holder: target, other: source });
      }
      if (pairs.length === 0) return;
      const points = Math.max(0, payload.damage ?? 0);
      if (points === 0) return;
      for (let i = 0; i < points; i += 1) {
        for (const { holder, other } of pairs) {
          if (!holder.alive || holder.hp <= 0) continue;
          if (!other.alive || other.hp <= 0) continue;
          if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) continue;
          const current = ctx.currentPlayer;
          let first = holder;
          let second = other;
          const start = ctx.players.findIndex((player) => player.id === current.id);
          if (start >= 0) {
            for (let step = 0; step < ctx.players.length; step += 1) {
              const candidate = ctx.players[(start + step) % ctx.players.length];
              if (!candidate) break;
              if (candidate.id === other.id) {
                first = other;
                second = holder;
                break;
              }
              if (candidate.id === holder.id) break;
            }
          }
          const firstDrawn = ctx.drawCards(first.id, 1);
          const secondDrawn = ctx.drawCards(second.id, 1);
          logs.push(
            `${holder.name} 发动【忘隙】，与 ${other.name} 各摸一张牌（${first.name}摸 ${firstDrawn} 张，${second.name}摸 ${secondDrawn} 张）`
          );
        }
      }
    }
  }
};
export {
  skill_default as default
};
