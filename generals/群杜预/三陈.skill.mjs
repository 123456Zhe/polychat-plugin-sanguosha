// 由 scripts/build-generals.mjs 从上游 generals/群杜预/三陈.skill.ts 转译生成，勿手改。
import { getMarks, isAwakened, setAwakened } from "./wuku-state.js";
const SKILL_ID = "群杜预/三陈";
const awaken = (ctx, payload, logs) => {
  const actor = payload.actor;
  if (!actor || !actor.alive || !ctx.hasSkill(actor, SKILL_ID)) {
    return;
  }
  if (isAwakened(actor) || getMarks(actor) < 3) {
    return;
  }
  actor.maxHp += 1;
  actor.hp = Math.min(actor.maxHp, actor.hp + 1);
  actor.skills.push("群杜预/灭吴");
  setAwakened(actor);
  ctx.setPublicStatus(actor, "群杜预/三陈", "已觉醒·灭吴");
  logs.push(`${actor.name} 的三陈觉醒：体力上限 +1，回复 1 点体力，获得灭吴`);
};
var skill_default = {
  id: "三陈",
  displayName: "三陈",
  kind: "triggered",
  triggers: ["prepare_phase_start", "end_phase_start"],
  description: "觉醒技，准备阶段或结束阶段，若你的“武库”标记数为3，你加1点体力上限，回复1点体力，获得“灭吴”。",
  onTrigger: {
    prepare_phase_start: (ctx, payload, logs) => {
      awaken(ctx, payload, logs);
    },
    end_phase_start: (ctx, payload, logs) => {
      awaken(ctx, payload, logs);
    }
  }
};
export {
  skill_default as default
};
