// 由 scripts/build-generals.mjs 从上游 generals/界马谡/心战.skill.ts 转译生成，勿手改。
var skill_default = {
  id: "心战",
  displayName: "心战",
  kind: "active",
  description: "出牌阶段，若你的手牌数大于你的体力上限，你可以观看牌堆顶的三张牌，然后展示其中任意数量♥的牌并获得之，其余以任意顺序置于牌堆顶。每回合限一次。",
  canUse: (ctx, player) => {
    if (!player.alive || ctx.phase !== "出牌阶段") return false;
    if (ctx.skillUsedThisTurn.get(player.id)?.has("心战")) return false;
    return player.hand.length > player.maxHp;
  },
  play: async (ctx, player) => {
    const logs = [];
    const revealed = ctx.drawTopCards(3);
    if (revealed.length === 0) {
      logs.push(`${player.name} 发动【心战】，但牌堆顶无牌`);
      return logs;
    }
    const hearts = revealed.filter((c) => c.suit === "heart");
    const rest = revealed.filter((c) => c.suit !== "heart");
    player.hand.push(...hearts);
    ctx.placeCardsOnTop(rest);
    ctx.markSkillUsed(player.id, "心战");
    logs.push(
      `${player.name} 发动【心战】，观看牌堆顶 ${revealed.length} 张牌，获得红桃 ${hearts.map((c) => `${c.type}${c.rank}`).join("、") || "无"}，其余 ${rest.length} 张置于牌堆顶`
    );
    return logs;
  }
};
export {
  skill_default as default
};
