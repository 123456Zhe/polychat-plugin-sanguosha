import { CARD_LIBRARY_SUMMARY } from "./cards.js";
import { cardNeedsTarget as cardNeedsTargetImpl, hasRemovableCard as cardUtilsHasRemovableCard, isDelayedTrickCard as isDelayedTrickCardImpl, isEquipCard as isEquipCardImpl, isNonDelayedTrickCard as isNonDelayedTrickCardImpl, isSlashCard as isSlashCardImpl, } from "./card-utils.js";
import { buildRoleList, getAiName, getRoleDistribution, GENERAL_LIBRARY, pickRandomUnusedGeneral, resolveGeneralByName, } from "./generals.js";
import { canReachForDistanceOneTrick as canReachForDistanceOneTrickImpl, canReachForSlash as canReachForSlashImpl, createCard as createCardImpl, discardSelfCards as discardSelfCardsImpl, expandSlashTargets as expandSlashTargetsImpl, removeRandomCardFromPlayer as removeRandomCardFromPlayerImpl, resolveArrowRain as resolveArrowRainImpl, resolveBarbarian as resolveBarbarianImpl, resolveCollateral as resolveCollateralImpl, resolveDeaths as resolveDeathsImpl, resolveDelayedJudgments as resolveDelayedJudgmentsImpl, resolveDelayedTrick as resolveDelayedTrickImpl, resolveDismantle as resolveDismantleImpl, resolveDuel as resolveDuelImpl, resolveEquip as resolveEquipImpl, resolveFireAttack as resolveFireAttackImpl, resolveHarvest as resolveHarvestImpl, resolveIronChain as resolveIronChainImpl, resolvePeachGarden as resolvePeachGardenImpl, resolveSingleDelayedJudgment as resolveSingleDelayedJudgmentImpl, resolveSlash as resolveSlashImpl, resolveSnatch as resolveSnatchImpl, resolveWinner as resolveWinnerImpl, tryNegateGlobal as tryNegateGlobalImpl, } from "./resolve.js";
import { createSkillHooks } from "./skill-hooks.js";
import { getHandLimit } from "./skill-rules.js";
import { canPlaySlashInTurn as canPlaySlashInTurnImpl, canUseAssault as canUseAssaultImpl, canUseFanJian as canUseFanJianImpl, canUseJieYin as canUseJieYinImpl, canUseKuRou as canUseKuRouImpl, canUseLiJian as canUseLiJianImpl, canUseQingNang as canUseQingNangImpl, canUseRenDe as canUseRenDeImpl, canUseZhiBa as canUseZhiBaImpl, canUseZhiHeng as canUseZhiHengImpl, getLordWithZhiBa as getLordWithZhiBaImpl, hasSkill as playerHasSkill, isSkillUsed as playerIsSkillUsed, isSkillUsedThisRound as playerIsSkillUsedThisRound, markSkillUsed as playerMarkSkillUsed, markSkillUsedThisRound as playerMarkSkillUsedThisRound, resetTurnSkillState as playerResetTurnSkillState, shouldActivateOptionalEffect as playerShouldActivateOptionalEffect, useSkillAction as useSkillActionImpl, } from "./skills.js";
import { SkillName, TurnPhase, } from "./types.js";
import { initDefaultGame as initDefaultGameImpl, initNetworkGame as initNetworkGameImpl, normalizeInitOptions as normalizeInitOptionsImpl, createPlayer as createPlayerImpl, applyLordBonus as applyLordBonusImpl, } from "./game-setup.js";
import { startTurn as startTurnImpl, endPlayPhase as endPlayPhaseImpl, shouldSkipDiscardPhase as shouldSkipDiscardPhaseImpl, finishTurn as finishTurnImpl, moveToNextPlayer as moveToNextPlayerImpl, advanceIfCurrentPlayerDead as advanceIfCurrentPlayerDeadImpl, } from "./turn-flow.js";
import { drawCards as drawCardsImpl, discardCards as discardCardsImpl, drawCard as drawCardImpl, drawJudgmentCard as drawJudgmentCardImpl, discardFromPlayerHand as discardFromPlayerHandImpl, removeHandCardAt as removeHandCardAtImpl, checkLianYing as checkLianYingImpl, takeRandomHandCard as takeRandomHandCardImpl, drawTopCards as drawTopCardsImpl, placeCardsOnTop as placeCardsOnTopImpl, placeCardsOnBottom as placeCardsOnBottomImpl, emitSkillTrigger as emitSkillTriggerImpl, applyDamage as applyDamageImpl, isKongChengProtected as isKongChengProtectedImpl, damageCreditMap as damageCreditMapImpl, removeCardFromAllZones as removeCardFromAllZonesImpl, oxStoredTurnMap as oxStoredTurnMapImpl, canTakeStoredCard as canTakeStoredCardImpl, noteDamageSource as noteDamageSourceImpl, takeDamageSource as takeDamageSourceImpl, } from "./card-zones.js";
import { buildAnyDiscardSources as buildAnyDiscardSourcesImpl, takeEquipSlot as takeEquipSlotImpl, requestFlexibleDiscard as requestFlexibleDiscardImpl, buildUsableSources as buildUsableSourcesImpl, peekUsableCard as peekUsableCardImpl, removeUsableCardBySourceId as removeUsableCardBySourceIdImpl, buildDodgeSources as buildDodgeSourcesImpl, buildSlashSources as buildSlashSourcesImpl, appendConversionSources as appendConversionSourcesImpl, buildNegateSources as buildNegateSourcesImpl, buildPeachSources as buildPeachSourcesImpl, buildResponseSources as buildResponseSourcesImpl, requestDiscardSelection as requestDiscardSelectionImpl, } from "./card-sources.js";
import { decide as decideImpl, autoDecisionForDeadPlayer as autoDecisionForDeadPlayerImpl, autoDecision as autoDecisionImpl, consumeResponseCard as consumeResponseCardImpl, requestCardResponse as requestCardResponseImpl, canPlayerRespond as canPlayerRespondImpl, consumeSelectedResponse as consumeSelectedResponseImpl, consumePeachResponse as consumePeachResponseImpl, takePlayerResponseSelection as takePlayerResponseSelectionImpl, getPlayerResponseOptions as getPlayerResponseOptionsImpl, setPlayerResponseSelection as setPlayerResponseSelectionImpl, setPeachDecision as setPeachDecisionImpl, clearPeachDecisions as clearPeachDecisionsImpl, } from "./response-pipeline.js";
import { getPlayableActions as getPlayableActionsImpl, canUseConversionNow as canUseConversionNowImpl, notifyConversionUsed as notifyConversionUsedImpl, appendConversionActions as appendConversionActionsImpl, playerConversions as playerConversionsImpl, responseConversions as responseConversionsImpl, validateConversionTarget as validateConversionTargetImpl, resolveConversionUse as resolveConversionUseImpl, findTargetsByCard as findTargetsByCardImpl, } from "./play-enumerate.js";
import { playAction as playActionImpl, resolveUsedCard as resolveUsedCardImpl } from "./play-execute.js";
import { runAITurn as runAITurnImpl, getBestAiDecision as getBestAiDecisionImpl, aiTurnSeenStatesSet as aiTurnSeenStatesSetImpl, buildAiTurnProgressKey as buildAiTurnProgressKeyImpl, noteAiTurnProgress as noteAiTurnProgressImpl, beginAiTurnProgress as beginAiTurnProgressImpl, } from "./ai-driver.js";
export { TurnPhase, SkillName, PlayerRole } from "./types.js";
export { GENERAL_LIBRARY } from "./generals.js";
export class SanGuoGame {
    players;
    deck;
    discardPile;
    currentPlayerIndex;
    turn;
    /** Phase 9：当前轮次（从 1 开始；一轮 = 从起始座位到回到该座位之前的所有回合）。 */
    round;
    /** Phase 9：本轮起始座位的下标（轮次回到该座位时 round +1；起始玩家阵亡则锚点顺延到下一位存活者）。 */
    roundStartIndex;
    phase;
    slashUsedThisTurn;
    /** 本回合是否"打出"过杀（响应决斗/南蛮等），与 `slashUsedThisTurn`（使用）分开计数。 */
    slashPlayedThisTurn;
    /** 本回合已获得"下一张杀伤害+1"的玩家（酒方法Ⅰ） */
    wineBuffPlayerIds;
    /** 本回合已使用过酒（方法Ⅰ）的玩家，每回合限一次 */
    wineUsedPlayerIds;
    winner;
    rng;
    skillUsedThisTurn;
    /** Phase 9：本轮已用过的技能（轮次推进时清空）。 */
    skillUsedThisRound;
    skillCountsThisTurn;
    skillFlagsThisTurn;
    skillHooks;
    responsePolicyByPlayer;
    responseSelectionByPlayer;
    decisionHandlers;
    interactionSeq;
    optionalEffectDecisions;
    peachDecisions;
    deferDyingResolution;
    skipDrawPhase;
    skipPlayPhase;
    staged = false;
    pendingNextTurn = false;
    pendingTurnEndPlayer = null;
    /**
     * 最近一次伤害的来源（目标 playerId → 来源 playerId | null），用于死亡结算时的击杀奖惩。
     * 迟初始化：热重载会让已存活的实例缺少新字段，因此统一经 damageCreditMap() 访问。
     */
    damageCredit;
    /**
     * 木牛流马存牌回合（存牌 id → 存入时的 `turn`）。本回合刚置入的牌本回合不许取出，
     * 掐掉"置入/取出"零收益 2-循环（跨回合取出不受影响）。迟初始化（见 damageCredit）。
     */
    woodenOxStoredTurn;
    /**
     * AI 回合防空转：本回合已出现过的局面签名。局面重复出现即决策器在零收益打转，
     * 调用方（runAITurn / 联机 driveAiTurn）应强制结束出牌。迟初始化（见 damageCredit）。
     */
    aiTurnSeenStates;
    constructor(rng = Math.random) {
        this.rng = rng;
        this.players = [];
        this.deck = [];
        this.discardPile = [];
        this.currentPlayerIndex = 0;
        this.turn = 1;
        this.round = 1;
        this.roundStartIndex = 0;
        this.phase = TurnPhase.Draw;
        this.slashUsedThisTurn = false;
        this.slashPlayedThisTurn = false;
        this.wineBuffPlayerIds = new Set();
        this.wineUsedPlayerIds = new Set();
        this.winner = null;
        this.skillUsedThisTurn = new Map();
        this.skillUsedThisRound = new Map();
        this.skillCountsThisTurn = new Map();
        this.skillFlagsThisTurn = new Map();
        this.skillHooks = createSkillHooks(this);
        this.responsePolicyByPlayer = new Map();
        this.responseSelectionByPlayer = new Map();
        this.decisionHandlers = new Map();
        this.interactionSeq = 0;
        this.optionalEffectDecisions = new Map();
        this.peachDecisions = new Map();
        this.deferDyingResolution = false;
        this.skipDrawPhase = null;
        this.skipPlayPhase = null;
        this.staged = false;
        this.pendingNextTurn = false;
        this.pendingTurnEndPlayer = null;
    }
    async initDefaultGame(options = {}) {
        return initDefaultGameImpl(this, options);
    }
    async initNetworkGame(playerConfigs, openingHandCount = 4, startImmediately = true) {
        return initNetworkGameImpl(this, playerConfigs, openingHandCount, startImmediately);
    }
    getSnapshot() {
        return {
            turn: this.turn,
            currentPlayerId: this.players.length > 0 ? this.currentPlayer.id : "",
            phase: this.phase,
            players: this.players.map((player) => ({
                ...player,
                hand: [...player.hand],
            })),
            winner: this.winner,
            gameOver: this.winner !== null,
            slashUsed: this.slashUsedThisTurn,
            deckCount: this.deck.length,
            discardCount: this.discardPile.length,
        };
    }
    getCurrentPlayer() {
        return this.currentPlayer;
    }
    async ensureTurnState() {
        if (this.winner !== null) {
            return [];
        }
        const current = this.currentPlayer;
        if (current.alive) {
            return [];
        }
        const logs = [`${current.name} 已阵亡，跳过其回合`];
        this.moveToNextPlayer();
        if (this.winner !== null) {
            return logs;
        }
        if (this.staged) {
            this.pendingNextTurn = true;
            return logs;
        }
        logs.push(...(await this.startTurn()));
        return logs;
    }
    getCardLibrary() {
        return CARD_LIBRARY_SUMMARY.map((item) => ({ ...item }));
    }
    getGeneralLibrary() {
        return GENERAL_LIBRARY.map((item) => ({
            kingdom: item.kingdom,
            name: item.name,
            gender: item.gender,
            maxHp: item.maxHp,
            skills: [...item.skills],
            ...(item.description !== undefined ? { description: item.description } : {}),
        }));
    }
    getPlayerSnapshotSummary(playerId) {
        const player = this.mustGetPlayer(playerId);
        return {
            id: player.id,
            name: player.name,
            hp: player.hp,
            maxHp: player.maxHp,
            handCount: player.hand.length,
            alive: player.alive,
            faceDown: player.faceDown,
        };
    }
    getPlayableActions(playerId) {
        return getPlayableActionsImpl(this, playerId);
    }
    canUseConversionNow(player, skillId, conversion) {
        return canUseConversionNowImpl(this, player, skillId, conversion);
    }
    async notifyConversionUsed(player, skillId, conversion, logs) {
        return notifyConversionUsedImpl(this, player, skillId, conversion, logs);
    }
    appendConversionActions(player, actions, canPlaySlash) {
        return appendConversionActionsImpl(this, player, actions, canPlaySlash);
    }
    playerConversions(player) {
        return playerConversionsImpl(this, player);
    }
    responseConversions(player, kind) {
        return responseConversionsImpl(this, player, kind);
    }
    validateConversionTarget(player, convertTo, targetId) {
        return validateConversionTargetImpl(this, player, convertTo, targetId);
    }
    async resolveConversionUse(player, source, viaSkillId, convertTo, targetId) {
        return resolveConversionUseImpl(this, player, source, viaSkillId, convertTo, targetId);
    }
    getPendingDiscardCount(playerId) {
        if (this.winner !== null) {
            return 0;
        }
        const player = this.mustGetPlayer(playerId);
        if (!player.alive || player.id !== this.currentPlayer.id || this.phase !== TurnPhase.Discard) {
            return 0;
        }
        return Math.max(0, player.hand.length - getHandLimit(player));
    }
    getDiscardOptions(playerId) {
        if (this.getPendingDiscardCount(playerId) <= 0) {
            return [];
        }
        const player = this.mustGetPlayer(playerId);
        return player.hand.map((card, handIndex) => ({
            handIndex,
            cardId: card.id,
            cardType: card.type,
        }));
    }
    getRemovableCardOptions(targetId) {
        const target = this.players.find((item) => item.id === targetId);
        if (!target || !target.alive) {
            return [];
        }
        const options = [];
        if (target.hand.length > 0) {
            options.push({
                id: "hand-random",
                zone: "hand",
                cardType: null,
                label: `手牌（随机1张，当前${target.hand.length}张）`,
            });
        }
        if (target.weapon !== null) {
            options.push({
                id: "weapon",
                zone: "weapon",
                cardType: target.weapon,
                label: `武器 ${target.weapon}`,
            });
        }
        if (target.armor !== null) {
            options.push({
                id: "armor",
                zone: "armor",
                cardType: target.armor,
                label: `防具 ${target.armor}`,
            });
        }
        if (target.defenseHorse !== null) {
            options.push({
                id: "defenseHorse",
                zone: "defenseHorse",
                cardType: target.defenseHorse,
                label: `+1马 ${target.defenseHorse}`,
            });
        }
        if (target.attackHorse !== null) {
            options.push({
                id: "attackHorse",
                zone: "attackHorse",
                cardType: target.attackHorse,
                label: `-1马 ${target.attackHorse}`,
            });
        }
        if (target.treasure !== null) {
            options.push({
                id: "treasure",
                zone: "treasure",
                cardType: target.treasure,
                label: `宝物 ${target.treasure}`,
            });
        }
        return options;
    }
    async discardForCurrentPlayer(playerId, handIndex) {
        if (this.winner !== null) {
            return [];
        }
        const player = this.mustGetPlayer(playerId);
        if (!player.alive || player.id !== this.currentPlayer.id || this.phase !== TurnPhase.Discard) {
            return [];
        }
        if (!Number.isInteger(handIndex) || handIndex < 0 || handIndex >= player.hand.length) {
            return ["弃牌选择无效"];
        }
        const removed = await this.removeHandCardAt(player, handIndex);
        if (!removed) {
            return ["弃牌选择无效"];
        }
        const logs = [`${player.name} 弃置了 ${removed.type}`];
        await this.discardCards([removed], player, "弃置", logs);
        if (player.hand.length > getHandLimit(player)) {
            return logs;
        }
        if (this.staged) {
            this.pendingTurnEndPlayer = player.id;
        }
        else {
            logs.push(...(await this.finishTurn(player)));
        }
        return logs;
    }
    async playAction(playerId, action, targetId, selectedCardId) {
        return playActionImpl(this, playerId, action, targetId, selectedCardId);
    }
    /**
     * 全体/无指向锦囊的无懈可击询问（无中生有/桃园结义/五谷丰登）：
     * 统一走 `resolve.ts` 的 `tryNegateGlobal`（与闪电自贴同口径）。
     */
    async tryNegateGlobal(user, trickType, logs) {
        return tryNegateGlobalImpl(this, user, trickType, logs);
    }
    async resolveUsedCard(player, usedCard, targetId, fromTreasure, selectedCardId) {
        return resolveUsedCardImpl(this, player, usedCard, targetId, fromTreasure, selectedCardId);
    }
    async runAITurn() {
        return runAITurnImpl(this);
    }
    getBestAiDecision(playerId) {
        return getBestAiDecisionImpl(this, playerId);
    }
    setPlayerResponsePolicy(playerId, policy) {
        if (policy === null) {
            this.responsePolicyByPlayer.delete(playerId);
            return;
        }
        this.responsePolicyByPlayer.set(playerId, { ...(this.responsePolicyByPlayer.get(playerId) ?? {}), ...policy });
    }
    setDecisionHandler(playerId, handler) {
        if (handler === null) {
            this.decisionHandlers.delete(playerId);
            return;
        }
        this.decisionHandlers.set(playerId, handler);
    }
    getUsableCardSources(playerId) {
        return this.buildUsableSources(this.mustGetPlayer(playerId));
    }
    nextInteractionId() {
        this.interactionSeq += 1;
        return this.interactionSeq;
    }
    async decide(request) {
        return decideImpl(this, request);
    }
    autoDecisionForDeadPlayer(request) {
        return autoDecisionForDeadPlayerImpl(this, request);
    }
    autoDecision(request) {
        return autoDecisionImpl(this, request);
    }
    buildAnyDiscardSources(player) {
        return buildAnyDiscardSourcesImpl(this, player);
    }
    takeEquipSlot(player, slot) {
        return takeEquipSlotImpl(this, player, slot);
    }
    async requestFlexibleDiscard(player, reason, logs) {
        return requestFlexibleDiscardImpl(this, player, reason, logs);
    }
    buildUsableSources(player) {
        return buildUsableSourcesImpl(this, player);
    }
    peekUsableCard(player, sourceId) {
        return peekUsableCardImpl(this, player, sourceId);
    }
    async removeUsableCardBySourceId(player, sourceId) {
        return removeUsableCardBySourceIdImpl(this, player, sourceId);
    }
    buildDodgeSources(player) {
        return buildDodgeSourcesImpl(this, player);
    }
    buildSlashSources(player) {
        return buildSlashSourcesImpl(this, player);
    }
    appendConversionSources(player, kind, sources) {
        return appendConversionSourcesImpl(this, player, kind, sources);
    }
    buildNegateSources(player) {
        return buildNegateSourcesImpl(this, player);
    }
    buildPeachSources(player, selfRescue = false) {
        return buildPeachSourcesImpl(this, player, selfRescue);
    }
    buildResponseSources(player, kind, selfRescue = false) {
        return buildResponseSourcesImpl(this, player, kind, selfRescue);
    }
    async consumeResponseCard(player, kind, sourceId, logs) {
        return consumeResponseCardImpl(this, player, kind, sourceId, logs);
    }
    async requestCardResponse(player, kind, trigger, logs) {
        return requestCardResponseImpl(this, player, kind, trigger, logs);
    }
    async requestDiscardSelection(player, count, reason, providedSources) {
        return requestDiscardSelectionImpl(this, player, count, reason, providedSources);
    }
    canPlayerRespond(playerId, kind) {
        return canPlayerRespondImpl(this, playerId, kind);
    }
    async consumeSelectedResponse(player, kind, optionId, logs) {
        return consumeSelectedResponseImpl(this, player, kind, optionId, logs);
    }
    async consumePeachResponse(player, dyingPlayerId, logs) {
        return consumePeachResponseImpl(this, player, dyingPlayerId, logs);
    }
    takePlayerResponseSelection(playerId, kind) {
        return takePlayerResponseSelectionImpl(this, playerId, kind);
    }
    setOptionalEffectDecision(playerId, effect, enabled) {
        const key = `${playerId}:${effect}`;
        if (enabled === null)
            this.optionalEffectDecisions.delete(key);
        else
            this.optionalEffectDecisions.set(key, enabled);
    }
    getPlayerResponseOptions(playerId, kind) {
        return getPlayerResponseOptionsImpl(this, playerId, kind);
    }
    setPlayerResponseSelection(playerId, kind, optionId) {
        return setPlayerResponseSelectionImpl(this, playerId, kind, optionId);
    }
    setPeachDecision(dyingPlayerId, rescuerId, optionId) {
        return setPeachDecisionImpl(this, dyingPlayerId, rescuerId, optionId);
    }
    clearPeachDecisions() {
        return clearPeachDecisionsImpl(this);
    }
    setDeferDyingResolution(enabled) {
        this.deferDyingResolution = enabled;
    }
    consumePendingNextTurn() {
        const value = this.pendingNextTurn;
        this.pendingNextTurn = false;
        return value;
    }
    consumePendingTurnEnd() {
        const value = this.pendingTurnEndPlayer;
        this.pendingTurnEndPlayer = null;
        return value;
    }
    isGameOver() {
        return this.winner !== null;
    }
    getTurnStartOptionalEffects(playerId) {
        const player = this.mustGetPlayer(playerId);
        if (player.faceDown) {
            return this.hasSkill(player, SkillName.JieWei) ? [SkillName.JieWei] : [];
        }
        const effects = [];
        if (this.hasSkill(player, SkillName.GuanXing))
            effects.push(SkillName.GuanXing);
        if (this.hasSkill(player, SkillName.LuoShen))
            effects.push(SkillName.LuoShen);
        if (this.hasSkill(player, SkillName.YingHun) && Math.max(0, player.maxHp - player.hp) > 0) {
            const others = this.players.filter((item) => item.alive && item.id !== player.id);
            if (others.length > 0)
                effects.push(SkillName.YingHun);
        }
        if (this.hasSkill(player, SkillName.Heroic))
            effects.push(SkillName.Heroic);
        if (this.hasSkill(player, SkillName.LuoYi))
            effects.push(SkillName.LuoYi);
        if (this.hasSkill(player, SkillName.TuXi))
            effects.push(SkillName.TuXi);
        return effects;
    }
    getTurnEndOptionalEffects(playerId) {
        const player = this.mustGetPlayer(playerId);
        const effects = [];
        if (this.hasSkill(player, SkillName.BiYue))
            effects.push(SkillName.BiYue);
        if (this.hasSkill(player, SkillName.JuShou))
            effects.push(SkillName.JuShou);
        return effects;
    }
    async resolvePendingDeaths() {
        const deferred = this.deferDyingResolution;
        this.deferDyingResolution = false;
        const logs = [...(await this.resolveDeaths()), ...this.resolveWinner()];
        this.deferDyingResolution = deferred;
        return logs;
    }
    async startTurn() {
        return startTurnImpl(this);
    }
    async endPlayPhase(playerId) {
        return endPlayPhaseImpl(this, playerId);
    }
    async shouldSkipDiscardPhase(player, logs) {
        return shouldSkipDiscardPhaseImpl(this, player, logs);
    }
    async finishTurn(player) {
        return finishTurnImpl(this, player);
    }
    findTargetsByCard(playerId, cardType) {
        return findTargetsByCardImpl(this, playerId, cardType);
    }
    drawCards(playerId, count) {
        return drawCardsImpl(this, playerId, count);
    }
    async discardCards(cards, actor, reason, logs) {
        return discardCardsImpl(this, cards, actor, reason, logs);
    }
    drawCard() {
        return drawCardImpl(this);
    }
    async drawJudgmentCard(reason, logs, owner) {
        return drawJudgmentCardImpl(this, reason, logs, owner);
    }
    moveToNextPlayer() {
        return moveToNextPlayerImpl(this);
    }
    async advanceIfCurrentPlayerDead(logs) {
        return advanceIfCurrentPlayerDeadImpl(this, logs);
    }
    normalizeInitOptions(options) {
        return normalizeInitOptionsImpl(this, options);
    }
    createPlayer(id, name, isAI, general, role) {
        return createPlayerImpl(this, id, name, isAI, general, role);
    }
    mustGetPlayer(id) {
        const player = this.players.find((item) => item.id === id);
        if (!player) {
            throw new Error(`player not found: ${id}`);
        }
        return player;
    }
    randomIndex(length) {
        return Math.floor(this.rng() * length);
    }
    async discardFromPlayerHand(player, count, logs) {
        return discardFromPlayerHandImpl(this, player, count, logs);
    }
    // 集中式手牌移除：所有“失去手牌”的路径统一走这里，便于触发连营。
    async removeHandCardAt(player, index, logs) {
        return removeHandCardAtImpl(this, player, index, logs);
    }
    // 连营：失去最后一张手牌时可摸一张牌。
    async checkLianYing(player, logs) {
        return checkLianYingImpl(this, player, logs);
    }
    // 突袭/其他技能用：从目标获得 1 张随机手牌（不取装备）。
    async takeRandomHandCard(player, receiver) {
        return takeRandomHandCardImpl(this, player, receiver);
    }
    drawTopCards(count) {
        return drawTopCardsImpl(this, count);
    }
    placeCardsOnTop(cards) {
        return placeCardsOnTopImpl(this, cards);
    }
    placeCardsOnBottom(cards) {
        return placeCardsOnBottomImpl(this, cards);
    }
    async emitSkillTrigger(trigger, payload, logs) {
        return emitSkillTriggerImpl(this, trigger, payload, logs);
    }
    async applyDamage(source, target, amount, reason, logs, damageCard, damageKind, isChainSpread = false) {
        return applyDamageImpl(this, source, target, amount, reason, logs, damageCard, damageKind, isChainSpread);
    }
    isKongChengProtected(target, cardType) {
        return isKongChengProtectedImpl(this, target, cardType);
    }
    // ===== 以下为从本类拆出到独立模块的方法的薄封装（行为不变） =====
    buildRoleList(playerCount) {
        return buildRoleList(playerCount);
    }
    getRoleDistribution(roles) {
        return getRoleDistribution(roles);
    }
    resolveGeneralByName(generalName) {
        return resolveGeneralByName(generalName);
    }
    pickRandomUnusedGeneral(usedGeneralNames) {
        return pickRandomUnusedGeneral(usedGeneralNames, this.rng);
    }
    getAiName(index) {
        return getAiName(index);
    }
    hasSkill(player, skill) {
        return playerHasSkill(player, skill);
    }
    /**
     * 该玩家有没有"可被拿走/弃置"的牌（手牌或装备区）。
     *
     * 这是 `SkillHooksContext.hasRemovableCard` 的运行时实现——它此前只出现在类型与文档里、
     * 没挂到实例上，导致内置「反馈」在玩家确认发动后抛 `ctx.hasRemovableCard is not a function`
     * （测试里 `autoDecision` 默认不发动可选效果，所以长期被掩盖）。
     * 回归守卫：`src/tools/generals-pack-types.test.ts` 会逐项断言 d.ts 里的 ctx 成员在真实实例上存在。
     */
    hasRemovableCard(player) {
        return cardUtilsHasRemovableCard(player);
    }
    applyLordBonus() {
        return applyLordBonusImpl(this);
    }
    shouldActivateOptionalEffect(player, effect) {
        return playerShouldActivateOptionalEffect(this, player, effect);
    }
    resetTurnSkillState(playerId) {
        playerResetTurnSkillState(this, playerId);
    }
    markSkillUsed(playerId, skill) {
        playerMarkSkillUsed(this, playerId, skill);
    }
    isSkillUsed(playerId, skill) {
        return playerIsSkillUsed(this, playerId, skill);
    }
    /** Phase 9：记一次"本轮已用过该技能"（供外部技能 ctx 调用）。 */
    markSkillUsedThisRound(playerId, skill) {
        playerMarkSkillUsedThisRound(this, playerId, skill);
    }
    /** Phase 9：查"本轮是否已用过该技能"（供外部技能 ctx 调用）。 */
    isSkillUsedThisRound(playerId, skill) {
        return playerIsSkillUsedThisRound(this, playerId, skill);
    }
    canPlaySlashInTurn(player) {
        return canPlaySlashInTurnImpl(this, player);
    }
    /** 酒方法Ⅰ：若玩家有"下一张杀伤害+1"增益则消耗并返回 true */
    consumeWineBuff(player) {
        if (this.wineBuffPlayerIds.has(player.id)) {
            this.wineBuffPlayerIds.delete(player.id);
            return true;
        }
        return false;
    }
    canUseAssault(player) {
        return canUseAssaultImpl(this, player);
    }
    getLordWithZhiBa() {
        return getLordWithZhiBaImpl(this);
    }
    canUseZhiBa(player) {
        return canUseZhiBaImpl(this, player);
    }
    canUseFanJian(player) {
        return canUseFanJianImpl(this, player);
    }
    canUseZhiHeng(player) {
        return canUseZhiHengImpl(this, player);
    }
    canUseQingNang(player) {
        return canUseQingNangImpl(this, player);
    }
    canUseKuRou(player) {
        return canUseKuRouImpl(this, player);
    }
    canUseRenDe(player) {
        return canUseRenDeImpl(this, player);
    }
    canUseLiJian(player) {
        return canUseLiJianImpl(this, player);
    }
    canUseJieYin(player) {
        return canUseJieYinImpl(this, player);
    }
    async useSkillAction(playerId, action, targetId) {
        return useSkillActionImpl(this, playerId, action, targetId);
    }
    isSlashCard(cardType) {
        return isSlashCardImpl(cardType);
    }
    isEquipCard(cardType) {
        return isEquipCardImpl(cardType);
    }
    isDelayedTrickCard(cardType) {
        return isDelayedTrickCardImpl(cardType);
    }
    isNonDelayedTrickCard(cardType) {
        return isNonDelayedTrickCardImpl(cardType);
    }
    cardNeedsTarget(cardType) {
        return cardNeedsTargetImpl(cardType);
    }
    canReachForSlash(attacker, target) {
        return canReachForSlashImpl(this, attacker, target);
    }
    canReachForDistanceOneTrick(user, target) {
        return canReachForDistanceOneTrickImpl(this, user, target);
    }
    createCard(type, seed) {
        return createCardImpl(this, type, seed);
    }
    async discardSelfCards(player, count) {
        return discardSelfCardsImpl(this, player, count);
    }
    async removeRandomCardFromPlayer(player, mode, receiver) {
        return removeRandomCardFromPlayerImpl(this, player, mode, receiver);
    }
    async expandSlashTargets(player, primary, isLastHandSlash) {
        return expandSlashTargetsImpl(this, player, primary, isLastHandSlash);
    }
    /**
     * 外部代码技能的"使用一张杀"入口（Phase 7 / ③）。
     *
     * 与内置武圣/龙胆分支同构：结算 + 濒死 + 胜负 + 阵亡者回合推进一条龙。
     * 源牌的花色/类型由调用方负责（移出手牌、进弃牌堆），这里只负责"当成杀打出去"。
     */
    async useSlash(attacker, target, options = {}) {
        const logs = await this.resolveSlash(attacker, target, options.fromSerpent ?? false, options.kind ?? "normal", options.card);
        logs.push(...(await this.resolveDeaths()));
        logs.push(...this.resolveWinner());
        await this.advanceIfCurrentPlayerDead(logs);
        return logs;
    }
    resolveSlash(attacker, target, fromSerpent = false, kind = "normal", damageCard) {
        return resolveSlashImpl(this, attacker, target, fromSerpent, kind, damageCard);
    }
    resolveDismantle(user, target, selectedCardId) {
        return resolveDismantleImpl(this, user, target, selectedCardId);
    }
    resolveSnatch(user, target, selectedCardId) {
        return resolveSnatchImpl(this, user, target, selectedCardId);
    }
    resolveDuel(user, target, duelCard) {
        return resolveDuelImpl(this, user, target, duelCard);
    }
    resolveBarbarian(user, trickCard) {
        return resolveBarbarianImpl(this, user, trickCard);
    }
    resolveArrowRain(user, trickCard) {
        return resolveArrowRainImpl(this, user, trickCard);
    }
    resolveFireAttack(user, target, usedCard) {
        return resolveFireAttackImpl(this, user, target, usedCard);
    }
    resolveIronChain(user, target) {
        return resolveIronChainImpl(this, user, target);
    }
    resolveCollateral(user, target) {
        return resolveCollateralImpl(this, user, target);
    }
    resolveDelayedTrick(user, usedCard, targetId) {
        return resolveDelayedTrickImpl(this, user, usedCard, targetId);
    }
    resolveDelayedJudgments(player) {
        return resolveDelayedJudgmentsImpl(this, player);
    }
    resolveSingleDelayedJudgment(player, index) {
        return resolveSingleDelayedJudgmentImpl(this, player, index);
    }
    resolvePeachGarden(user) {
        return resolvePeachGardenImpl(this, user);
    }
    resolveHarvest(user) {
        return resolveHarvestImpl(this, user);
    }
    resolveEquip(user, equipType) {
        return resolveEquipImpl(this, user, equipType);
    }
    resolveDeaths() {
        return resolveDeathsImpl(this);
    }
    damageCreditMap() {
        return damageCreditMapImpl(this);
    }
    removeCardFromAllZones(cardId) {
        return removeCardFromAllZonesImpl(this, cardId);
    }
    oxStoredTurnMap() {
        return oxStoredTurnMapImpl(this);
    }
    aiTurnSeenStatesSet() {
        return aiTurnSeenStatesSetImpl(this);
    }
    canTakeStoredCard(card) {
        return canTakeStoredCardImpl(this, card);
    }
    buildAiTurnProgressKey() {
        return buildAiTurnProgressKeyImpl(this);
    }
    noteAiTurnProgress() {
        return noteAiTurnProgressImpl(this);
    }
    beginAiTurnProgress() {
        return beginAiTurnProgressImpl(this);
    }
    noteDamageSource(sourceId, targetId) {
        return noteDamageSourceImpl(this, sourceId, targetId);
    }
    takeDamageSource(targetId) {
        return takeDamageSourceImpl(this, targetId);
    }
    resolveWinner() {
        return resolveWinnerImpl(this);
    }
    get currentPlayer() {
        const player = this.players[this.currentPlayerIndex];
        if (!player) {
            throw new Error("current player missing");
        }
        return player;
    }
}
