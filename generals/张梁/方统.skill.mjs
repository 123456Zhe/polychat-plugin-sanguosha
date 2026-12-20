// 由 scripts/build-generals.mjs 从上游 generals/张梁/方统.skill.ts 转译生成，勿手改。
import { getFang, removeFang, syncFangStatus } from "./fang-state.js";
const SKILL_ID = "张梁/方统";
const findSubset = (cards, target) => {
  const sorted = [...cards].sort(
    (a, b) => a.rank - b.rank || a.id.localeCompare(b.id)
  );
  const picked = [];
  const dfs = (index, rest) => {
    if (rest === 0) return true;
    if (index >= sorted.length || rest < 0) return false;
    const card = sorted[index];
    if (!card) return false;
    picked.push(card);
    if (dfs(index + 1, rest - card.rank)) return true;
    picked.pop();
    return dfs(index + 1, rest);
  };
  return dfs(0, target) ? picked : null;
};
var skill_default = {
  id: "方统",
  displayName: "方统",
  kind: "triggered",
  triggers: ["end_phase_start"],
  optional: true,
  description: "结束阶段，若你有“方”，则你可以弃置一张牌，然后移去至少一张“方”，若此牌与你以此法移去的所有“方”的点数之和为36，则你对一名其他角色造成3点雷电伤害。",
  onTrigger: {
    end_phase_start: async (ctx, payload, logs) => {
      const holder = payload.actor;
      if (!holder || !holder.alive) return;
      if (!ctx.hasSkill(holder, SKILL_ID)) return;
      const pile = getFang(holder);
      if (pile.length === 0) return;
      const options = holder.hand.map((card) => ({ card, subset: findSubset(pile, 36 - card.rank) })).filter(
        (option) => option.subset !== null
      ).sort(
        (a, b) => a.card.rank - b.card.rank || a.card.id.localeCompare(b.card.id)
      );
      const best = options[0];
      if (!best) return;
      if (!await ctx.shouldActivateOptionalEffect(holder, SKILL_ID)) return;
      const index = holder.hand.findIndex((item) => item.id === best.card.id);
      if (index < 0) return;
      const discarded = await ctx.removeHandCardAt(holder, index);
      if (!discarded) return;
      await ctx.discardCards([discarded], holder, "弃置", logs);
      const taken = removeFang(
        holder,
        best.subset.map((item) => item.id)
      );
      for (const item of taken) {
        ctx.discardPile.push(item);
      }
      syncFangStatus(ctx, holder);
      const sum = discarded.rank + taken.reduce((total, item) => total + item.rank, 0);
      const others = ctx.players.filter(
        (candidate) => candidate.alive && candidate.id !== holder.id
      );
      const target = [...others].sort(
        (a, b) => a.hp - b.hp || a.id.localeCompare(b.id)
      )[0];
      if (!target) {
        logs.push(
          `${holder.name} 发动【方统】，弃置${discarded.type}并移去${taken.length}张“方”（点数和 ${sum}），但场上没有其他角色`
        );
        return;
      }
      logs.push(
        `${holder.name} 发动【方统】，弃置${discarded.type}（${discarded.rank}点）并移去${taken.length}张“方”${taken.map((item) => `${item.type}${item.rank}`).join("、")}（点数和 ${sum}），对${target.name}造成 3 点雷电伤害`
      );
      await ctx.applyDamage(holder, target, 3, "方统", logs, void 0, "thunder");
      logs.push(...await ctx.resolveDeaths());
      logs.push(...ctx.resolveWinner());
      await ctx.advanceIfCurrentPlayerDead(logs);
    }
  }
};
export {
  skill_default as default
};
