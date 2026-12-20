export var TurnPhase;
(function (TurnPhase) {
    TurnPhase["Judgment"] = "\u5224\u5B9A\u9636\u6BB5";
    TurnPhase["Draw"] = "\u6478\u724C\u9636\u6BB5";
    TurnPhase["Play"] = "\u51FA\u724C\u9636\u6BB5";
    TurnPhase["Discard"] = "\u5F03\u724C\u9636\u6BB5";
    TurnPhase["End"] = "\u7ED3\u675F\u9636\u6BB5";
})(TurnPhase || (TurnPhase = {}));
export const SkillName = {
    Heroic: "英姿",
    Roar: "咆哮",
    Assault: "强袭",
    JuShou: "据守",
    JieWei: "解围",
    JianXiong: "奸雄",
    HuJia: "护驾",
    QingGuo: "倾国",
    LuoShen: "洛神",
    GangLie: "刚烈",
    LuoYi: "裸衣",
    TuXi: "突袭",
    TianDu: "天妒",
    YiJi: "遗计",
    FanKui: "反馈",
    GuiCai: "鬼才",
    RenDe: "仁德",
    JiJiang: "激将",
    WuSheng: "武圣",
    LongDan: "龙胆",
    MaShu: "马术",
    TieQi: "铁骑",
    GuanXing: "观星",
    KongCheng: "空城",
    JiZhi: "集智",
    QiCai: "奇才",
    ZhiHeng: "制衡",
    JiuYuan: "救援",
    FanJian: "反间",
    KuRou: "苦肉",
    QianXun: "谦逊",
    LianYing: "连营",
    GuoSe: "国色",
    LiuLi: "流离",
    JieYin: "结姻",
    XiaoJi: "枭姬",
    WuShuang: "无双",
    LiJian: "离间",
    BiYue: "闭月",
    QingNang: "青囊",
    JiJiu: "急救",
    JiAng: "激昂",
    HunZi: "魂姿",
    YingHun: "英魂",
    ZhiBa: "制霸",
};
/** 势力常量。外部包可用自定义势力字符串。 */
export const KINGDOM = {
    Wei: "魏",
    Shu: "蜀",
    Wu: "吴",
    Qun: "群雄",
};
/**
 * 技能触发点 / 拦截点（Phase 0 的 4 个基础触发点 + Phase 6 的 7 个拦截点 + Phase 7 的 `provide_response`
 * + Phase 8 的准备/结束阶段触发点 + Phase 9 的 `dying` + Phase 10 的 `card_discarded`
 * + Phase 11 的 10 个（`play_phase_end` / `discard_phase_end` / `heal` / `judgment_resolved` /
 * `slash_dodged` / `slash_additional_targets` / `card_given` / `game_start` / `hp_lost` /
 * `pindian_resolved`），共 26 个）。
 *
 * 事件类触发点只通知（钩子可改写 payload 里的数值，如 `drawCount`）；
 * 拦截类触发点可改写/否决引擎即将执行的行为（`judgment` / `slash_targeted` / `peach_save` /
 * `discard_phase_start` / `provide_response`，见各字段注释）。
 * `dying` 是事件类（`actor` 为濒死者，`reason` 为"濒死"），在桃救援之前发出：
 * 钩子可直接回复濒死者体力救人（如挽危/约俭），体力回到 1 点以上后救援循环自动跳过；
 * 监听"其他角色濒死"时技能须声明 `globalHook: true`。
 * `card_discarded` 是事件类（`actor` 为牌的原主，`card` 为进入弃牌堆的牌，`reason` 为"弃置"/"判定"），
 * 在牌置入弃牌堆后逐张发出：钩子可把该牌从弃牌堆移走获得之（如落英）；监听"其他角色弃牌"时
 * 技能须声明 `globalHook: true`。只有"弃置/判定"原因的入堆才发此触发点，"使用/打出"的牌入堆不发
 * （如使用过的杀、打出的闪）；装备重建牌、拼点牌、洛神红牌也不发。
 * 单一真相：`SkillTrigger` 由本数组派生，loader 校验与钩子分发都读它，避免多处清单漂移。
 */
export const SKILL_TRIGGERS = [
    // Phase 8：准备阶段（回合开始、判定阶段之前）与结束阶段（弃牌阶段之后、回合结束之前）。
    "prepare_phase_start",
    "turn_start",
    "before_draw",
    "before_damage",
    "after_damage",
    "judgment",
    "slash_targeted",
    "hand_card_lost",
    "equip_lost",
    "card_used",
    "peach_save",
    // Phase 9：进入濒死状态时（桃救援之前发出；钩子可直接回复濒死者体力救人）。
    "dying",
    // Phase 10：牌因弃置/判定进入弃牌堆时（逐张发出，见 `card`/`reason` 字段注释）。
    "card_discarded",
    "discard_phase_start",
    "end_phase_start",
    "provide_response",
    // Phase 11：出牌阶段结束时（出牌阶段真正跑完才发；出牌阶段被跳过时不发）。
    "play_phase_end",
    // Phase 11：弃牌阶段结束时（弃牌结算完成后、结束阶段之前；跳过弃牌阶段时也发）。
    "discard_phase_end",
    // Phase 11：回复体力时（实际回复量 > 0 才发；`actor` 为回复来源，`target` 为被回复者，`amount` 为实际回复量）。
    "heal",
    // Phase 11：判定牌生效后（改判/鬼才之后、内置天妒之前；钩子可从弃牌堆取走判定牌，如戏志才天妒）。
    "judgment_resolved",
    // Phase 11：【杀】被【闪】抵消后（闪避最终成立时；贯石斧强制命中、青龙偃月刀追加杀时不发）。
    "slash_dodged",
    // Phase 11：【杀】目标已定、结算之前；钩子可往 `targets` 里追加目标（如短兵/寄篱）。
    "slash_additional_targets",
    // Phase 11：把牌交给其他角色时（`actor` 为给牌者，`target` 为受牌者，`cards` 为给出的牌）。
    "card_given",
    // Phase 11：对局开始时（发完初始手牌、第一回合开始之前；每名玩家各发一次，`actor` 为该玩家）。
    "game_start",
    // Phase 11：失去体力时（`actor` 为失去者，`amount` 为失去量；与"受到伤害"不同，如苦肉/绝情）。
    "hp_lost",
    // Phase 11：拼点结算后（拼点牌已交给赢家；`actor` 为拼点发起者，`target` 为另一方，
    // `winner` 为赢家，`initiatorCard`/`targetCard` 为双方亮出的拼点牌，如太史慈酣战）。
    "pindian_resolved",
];
export var PlayerRole;
(function (PlayerRole) {
    PlayerRole["Lord"] = "\u4E3B\u516C";
    PlayerRole["Loyalist"] = "\u5FE0\u81E3";
    PlayerRole["Rebel"] = "\u53CD\u8D3C";
    PlayerRole["Traitor"] = "\u5185\u5978";
})(PlayerRole || (PlayerRole = {}));
