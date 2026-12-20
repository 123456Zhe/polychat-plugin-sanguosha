// 由 scripts/build-generals.mjs 从上游 generals/界太史慈/酣战.skill.ts 转译生成，勿手改。
const SKILL_ID = "界太史慈/酣战";
const isSlashCard = (type) => type === "杀" || type === "火杀" || type === "雷杀";
var skill_default = {
  id: "酣战",
  displayName: "酣战",
  kind: "triggered",
  triggers: ["pindian_resolved"],
  description: "当你与其他角色拼点或其他角色与你拼点时，你可以令其改为用随机一张手牌拼点。当你拼点后，你可以获得其中点数最大的【杀】。",
  onTrigger: {
    pindian_resolved: async (ctx, payload, logs) => {
      const holder = [payload.actor, payload.target].find(
        (player) => player !== void 0 && player !== null && ctx.hasSkill(player, SKILL_ID)
      );
      if (!holder || !payload.winner || !payload.initiatorCard || !payload.targetCard) return;
      if (payload.winner.id === holder.id) return;
      const slashes = [payload.initiatorCard, payload.targetCard].filter(
        (card) => isSlashCard(card.type)
      );
      if (slashes.length === 0) return;
      const maxRank = Math.max(...slashes.map((card) => card.rank));
      const take = slashes.filter((card) => card.rank === maxRank);
      for (const card of take) {
        const index = payload.winner.hand.findIndex((item) => item.id === card.id);
        if (index < 0) continue;
        const removed = await ctx.removeHandCardAt(payload.winner, index, logs);
        if (!removed) continue;
        holder.hand.push(removed);
        logs.push(
          `${holder.name} 的【酣战】：获得拼点牌中点数最大的【杀】${removed.type}（点数 ${removed.rank}）`
        );
      }
    }
  }
};
export {
  skill_default as default
};
