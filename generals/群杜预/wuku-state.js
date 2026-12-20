// 由 scripts/build-generals.mjs 从上游 generals/群杜预/wuku-state.ts 转译生成，勿手改。
const MAX_MARKS = 3;
const marks = /* @__PURE__ */ new WeakMap();
const awakened = /* @__PURE__ */ new WeakMap();
const getMarks = (player) => marks.get(player) ?? 0;
const addMark = (player) => {
  const next = Math.min(MAX_MARKS, getMarks(player) + 1);
  marks.set(player, next);
  return next;
};
const consumeMark = (player) => {
  const current = getMarks(player);
  if (current <= 0) {
    return false;
  }
  marks.set(player, current - 1);
  return true;
};
const syncWukuStatus = (ctx, player) => {
  const count = getMarks(player);
  ctx.setPublicStatus(player, "群杜预/武库", count > 0 ? `武库×${count}` : null);
};
const isAwakened = (player) => awakened.get(player) ?? false;
const setAwakened = (player) => {
  awakened.set(player, true);
};
export {
  addMark,
  consumeMark,
  getMarks,
  isAwakened,
  setAwakened,
  syncWukuStatus
};
