// 由 scripts/build-generals.mjs 从上游 generals/丁奉/短兵.skill.ts 转译生成，勿手改。
const SKILL_ID = "丁奉/短兵";
var skill_default = {
  id: "短兵",
  displayName: "短兵",
  kind: "triggered",
  triggers: ["slash_additional_targets", "slash_targeted"],
  description: "你使用【杀】可以多选择一名距离为1的角色为目标。你对距离为1的角色使用【杀】时，其需使用两张【闪】才能抵消。",
  onTrigger: {
    slash_additional_targets: async (ctx, payload, logs) => {
      const source = payload.source;
      if (!source || !ctx.hasSkill(source, SKILL_ID)) return;
      if (!payload.targets) return;
      const existing = new Set(payload.targets.map((player) => player.id));
      if (payload.target) existing.add(payload.target.id);
      const candidates = ctx.players.filter(
        (player) => player.alive && player.id !== source.id && !existing.has(player.id) && ctx.getDistance(source, player) === 1
      );
      if (candidates.length === 0) return;
      const sources = candidates.map((player) => ({
        sourceId: `duanbing:${player.id}`,
        origin: "hand",
        label: player.name
      }));
      const decision = await ctx.decide({
        kind: "choose-discard",
        requestId: ctx.nextInteractionId(),
        playerId: source.id,
        reason: "【短兵】：是否为本次【杀】多选择一名距离为1的角色为目标？",
        sources,
        count: 1,
        allowPass: true,
        passLabel: "不追加目标"
      });
      if (decision.choice !== "card") return;
      const extraId = decision.sourceId.slice("duanbing:".length);
      const extra = candidates.find((player) => player.id === extraId);
      if (!extra) return;
      payload.targets.push(extra);
      logs.push(`${source.name} 的【短兵】：本次【杀】追加目标 ${extra.name}`);
    },
    slash_targeted: (ctx, payload, logs) => {
      const source = payload.source;
      const target = payload.target;
      if (!source || !target) return;
      if (!ctx.hasSkill(source, SKILL_ID)) return;
      if (ctx.getDistance(source, target) !== 1) return;
      payload.requireDodgeCount = 2;
      payload.requireDodgeCountLabel = "短兵";
      logs.push(`${source.name} 的【短兵】：${target.name} 需使用两张【闪】才能抵消本次【杀】`);
    }
  }
};
export {
  skill_default as default
};
