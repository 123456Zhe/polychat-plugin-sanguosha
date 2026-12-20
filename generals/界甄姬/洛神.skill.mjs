// 由 scripts/build-generals.mjs 从上游 generals/界甄姬/洛神.skill.ts 转译生成，勿手改。
const SKILL_ID = "界甄姬/洛神";
const SUIT_NAMES = { heart: "红桃", diamond: "方片", club: "梅花", spade: "黑桃", none: "无花色" };
var skill_default = {
  id: "洛神",
  displayName: "洛神",
  kind: "triggered",
  description: "准备阶段，你可以进行判定，若结果为黑色，你获得之并可以重复此流程。",
  triggers: ["prepare_phase_start"],
  optional: true,
  onTrigger: {
    prepare_phase_start: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !ctx.hasSkill(holder, SKILL_ID)) return;
      if (holder.faceDown) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      let gained = 0;
      while (true) {
        const card = ctx.drawCard();
        if (!card) {
          logs.push(`${holder.name} 发动【洛神】失败：牌堆为空`);
          break;
        }
        if (card.color === "black") {
          holder.hand.push(card);
          gained += 1;
          logs.push(
            `${holder.name} 发动【洛神】：判定${SUIT_NAMES[card.suit]}${card.rank} ${card.type}（黑色），获得之`
          );
          continue;
        }
        ctx.discardPile.push(card);
        logs.push(
          `${holder.name} 发动【洛神】：判定${SUIT_NAMES[card.suit]}${card.rank} ${card.type}（红色），停止判定`
        );
        break;
      }
      if (gained > 0) logs.push(`${holder.name} 的【洛神】生效，共获得 ${gained} 张牌`);
    }
  }
};
export {
  skill_default as default
};
