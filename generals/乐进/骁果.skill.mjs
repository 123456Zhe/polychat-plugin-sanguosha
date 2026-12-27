// 由 scripts/build-generals.mjs 从上游 generals/乐进/骁果.skill.ts 转译生成，勿手改。
const SKILL_ID = "乐进/骁果";
const BASIC_CARD_TYPES = /* @__PURE__ */ new Set(["杀", "火杀", "雷杀", "闪", "桃", "酒"]);
const basicSourcesOf = (ctx, player) => ctx.buildUsableSources(player).filter(
  (entry) => entry.card !== void 0 && BASIC_CARD_TYPES.has(entry.card.type)
);
const equipSourcesOf = (ctx, player) => ctx.buildUsableSources(player).filter(
  (entry) => entry.card !== void 0 && ctx.isEquipCard(entry.card.type)
);
var skill_default = {
  id: "骁果",
  displayName: "骁果",
  kind: "triggered",
  triggers: ["end_phase_start"],
  globalHook: true,
  optional: true,
  description: "其他角色的结束阶段，你可以弃置一张基本牌，然后该角色选择一项：1.弃置一张装备牌，你摸一张牌；2.受到你造成的1点伤害。",
  onTrigger: {
    end_phase_start: async (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor || !actor.alive) return;
      const holders = ctx.players.filter(
        (player) => player.alive && player.id !== actor.id && ctx.hasSkill(player, SKILL_ID)
      );
      for (const holder of holders) {
        if (!actor.alive) return;
        const basics = basicSourcesOf(ctx, holder);
        if (basics.length === 0) continue;
        if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) continue;
        const cost = await ctx.requestDiscardSelection(
          holder,
          1,
          `【骁果】：弃置一张基本牌，令 ${actor.name} 选择弃置装备牌或受到 1 点伤害`,
          basics
        );
        const costCard = cost[0];
        if (!costCard) continue;
        await ctx.discardCards([costCard], holder, "弃置", logs);
        logs.push(
          `${holder.name} 发动【骁果】：弃置一张基本牌（${costCard.type}），令 ${actor.name} 选择一项`
        );
        const equips = equipSourcesOf(ctx, actor);
        let discardEquip = false;
        if (equips.length > 0) {
          const choice = await ctx.decide({
            kind: "optional-effect",
            requestId: ctx.nextInteractionId(),
            playerId: actor.id,
            effect: "乐进/骁果弃置装备牌",
            reason: `【骁果】：弃置一张装备牌令 ${holder.name} 摸一张牌（是），还是受到 ${holder.name} 造成的 1 点伤害（否）？`
          });
          discardEquip = choice.choice === "effect" && choice.enabled;
        }
        if (discardEquip) {
          const picked = await ctx.requestDiscardSelection(
            actor,
            1,
            `【骁果】：弃置一张装备牌，${holder.name} 摸一张牌`,
            equips
          );
          const equipCard = picked[0];
          if (equipCard) {
            await ctx.discardCards([equipCard], actor, "弃置", logs);
            ctx.drawCards(holder.id, 1);
            logs.push(
              `${actor.name} 选择弃置一张装备牌（${equipCard.type}），${holder.name} 的【骁果】令其摸一张牌`
            );
            continue;
          }
        }
        logs.push(`${actor.name} 选择受到 ${holder.name} 的【骁果】造成的 1 点伤害`);
        await ctx.applyDamage(holder, actor, 1, "骁果", logs);
        logs.push(...await ctx.resolveDeaths());
        logs.push(...ctx.resolveWinner());
        await ctx.advanceIfCurrentPlayerDead(logs);
      }
    }
  }
};
export {
  skill_default as default
};
