// 由 scripts/build-generals.mjs 从上游 generals/曹性/流矢-state.ts 转译生成，勿手改。
const liushiAffected = /* @__PURE__ */ new WeakMap();
const markLiushiHit = (holder, target) => {
  const record = liushiAffected.get(target);
  if (record) {
    record.holder = holder;
    record.delta += 1;
    return;
  }
  liushiAffected.set(target, { holder, discards: 0, delta: 1, counting: false });
};
export {
  liushiAffected,
  markLiushiHit
};
