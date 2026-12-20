// 由 scripts/build-generals.mjs 从上游 generals/张梁/fang-state.ts 转译生成，勿手改。
const fang = /* @__PURE__ */ new WeakMap();
const getFang = (player) => [...fang.get(player) ?? []];
const syncFangStatus = (ctx, player) => {
  const pile = getFang(player);
  ctx.setPublicStatus(
    player,
    "张梁/方",
    pile.length > 0 ? `方×${pile.length}：${pile.map((card) => `${card.type}${card.rank}`).join("、")}` : null
  );
};
const addFang = (player, card) => {
  const list = fang.get(player) ?? [];
  list.push(card);
  fang.set(player, list);
};
const removeFang = (player, cardIds) => {
  const list = fang.get(player) ?? [];
  const removed = [];
  const kept = list.filter((card) => {
    if (cardIds.includes(card.id)) {
      removed.push(card);
      return false;
    }
    return true;
  });
  fang.set(player, kept);
  return removed;
};
export {
  addFang,
  getFang,
  removeFang,
  syncFangStatus
};
