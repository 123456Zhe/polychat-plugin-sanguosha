// 由 scripts/build-generals.mjs 从上游 generals/曹性/斩腕.skill.ts 转译生成，勿手改。
import { liushiAffected } from "./流矢-state.js";
var skill_default = {
  id: "斩腕",
  displayName: "斩腕",
  kind: "triggered",
  globalHook: true,
  label: "斩腕（锁定技）",
  description: "锁定技，受到「流矢」效果影响的角色若弃牌阶段有弃牌，你摸等量的牌，然后移除「流矢」的效果。",
  triggers: ["discard_phase_start", "card_discarded", "discard_phase_end"],
  onTrigger: {
    discard_phase_start: (ctx, payload) => {
      const actor = payload.actor;
      if (!actor) return;
      const record = liushiAffected.get(actor);
      if (!record) return;
      record.discards = 0;
      record.counting = true;
    },
    card_discarded: (ctx, payload) => {
      const actor = payload.actor;
      if (!actor) return;
      const record = liushiAffected.get(actor);
      if (!record) return;
      if (record.counting && payload.reason === "弃置") {
        record.discards += 1;
      }
    },
    discard_phase_end: (ctx, payload, logs) => {
      const actor = payload.actor;
      if (!actor) return;
      const record = liushiAffected.get(actor);
      if (!record) return;
      record.counting = false;
      if (record.discards <= 0) return;
      const count = record.discards;
      const delta = record.delta;
      const holder = record.holder;
      if (holder.alive) {
        ctx.drawCards(holder.id, count);
        logs.push(
          `${holder.name} 发动【斩腕】：${actor.name} 弃牌阶段弃置了 ${count} 张牌，${holder.name} 摸 ${count} 张牌，移除其「流矢」效果（手牌上限恢复 ${delta} 点）`
        );
      } else {
        logs.push(
          `${holder.name} 的【斩腕】：${actor.name} 弃牌阶段弃置了 ${count} 张牌，${holder.name} 已阵亡故不摸牌，移除其「流矢」效果（手牌上限恢复 ${delta} 点）`
        );
      }
      ctx.addHandLimitDelta(actor, delta);
      liushiAffected.delete(actor);
      ctx.setPublicStatus(actor, "engine:hand-limit-delta", null);
    }
  }
};
export {
  skill_default as default
};
