import {
  bulletComments,
  directorScenes,
  endings,
  memoryCards,
  spots,
  styles,
  supportItems,
  wallMessages
} from './data.js';

const MAX_STAT = 12;
const STORAGE_KEY = 'raypet-starsea-week-v1';
const SUPPORT_ID_ALIASES = {
  mic: 'energyDrink',
  starLight: 'starDust',
  glow: 'glowStick',
  flower: 'starBouquet',
  charm: 'energyDrink'
};

export function createInitialState() {
  const inventory = createInitialInventory();
  return {
    day: 1,
    phase: 'day',
    actionPoints: 3,
    stats: { vocal: 4, inspiration: 4, mood: 2, heat: 4 },
    dailyActions: [],
    weekActions: [],
    styleFamiliarity: Object.fromEntries(styles.map((style) => [style.id, 0])),
    starCrystals: 1250,
    inventory,
    supportItems: supportListFromInventory(inventory),
    unlockedMemoryIds: [],
    lastUnlockIds: [],
    log: ['星海七日开始了。今天先替小光Ray准备第一场星光歌回。'],
    currentStream: null,
    finalArrangement: null,
    memorialEnding: null,
    shareCard: null,
    muted: false
  };
}

export function loadState(storage = globalThis.localStorage) {
  if (!storage) return createInitialState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  if (!storage) return;
  storage.setItem(STORAGE_KEY, JSON.stringify(normalizeState(state)));
}

export function clearSavedState(storage = globalThis.localStorage) {
  if (!storage) return;
  storage.removeItem(STORAGE_KEY);
}

export function normalizeState(state) {
  const fresh = createInitialState();
  const inventory = normalizeInventory(state?.inventory);
  return {
    ...fresh,
    ...state,
    stats: { ...fresh.stats, ...(state?.stats ?? {}) },
    styleFamiliarity: { ...fresh.styleFamiliarity, ...(state?.styleFamiliarity ?? {}) },
    starCrystals: Number.isFinite(state?.starCrystals) ? state.starCrystals : fresh.starCrystals,
    inventory,
    supportItems: supportListFromInventory(inventory),
    unlockedMemoryIds: state?.unlockedMemoryIds ?? [],
    lastUnlockIds: state?.lastUnlockIds ?? [],
    log: state?.log?.length ? state.log.slice(-8) : fresh.log
  };
}

export function prepareAtSpot(state, spotId) {
  if (state.phase !== 'day' || state.actionPoints <= 0) return state;

  const spot = spots.find((item) => item.id === spotId);
  if (!spot) return state;

  const previousVisits = state.dailyActions.filter((id) => id === spotId).length;
  const diminished = previousVisits >= 2;
  const gain = diminished ? 1 : 2;
  const feedback = diminished
    ? spot.repeatFeedback
    : spot.feedback[(state.day + previousVisits + spotId.length) % spot.feedback.length];

  const nextStats = bumpStat(state.stats, spot.stat, gain);
  const nextFamiliarity = {
    ...state.styleFamiliarity,
    [spot.style]: (state.styleFamiliarity[spot.style] ?? 0) + 1
  };

  let nextInventory = state.inventory;
  if (spot.id === 'prop') {
    const item = supportItems[(state.weekActions.length + state.day) % supportItems.length].id;
    nextInventory = addInventory(state.inventory, item, 1);
  }

  const actionCost = spot.id === 'record' && !state.dailyActions.includes('record') ? 0 : 1;
  const actionNote = actionCost === 0 ? '；行动点恢复' : '';

  return {
    ...state,
    stats: nextStats,
    styleFamiliarity: nextFamiliarity,
    inventory: nextInventory,
    supportItems: supportListFromInventory(nextInventory),
    actionPoints: Math.max(0, state.actionPoints - actionCost),
    dailyActions: [...state.dailyActions, spotId],
    weekActions: [...state.weekActions, spotId],
    log: addLog(state.log, `${spot.label}：${feedback}（${spotLabel(spot.stat)} +${gain}${actionNote}）`)
  };
}

export function openSongSetup(state) {
  if (state.phase !== 'day' || !isDayPlanReady(state)) return state;
  return {
    ...state,
    phase: state.day === 7 ? 'final' : 'songSetup',
    lastUnlockIds: [],
    log: addLog(
      state.log,
      state.day === 7 ? '星海纪念歌回前，开始最终歌单编排。' : '白天筹备完成，可以为今晚选择两个曲风。'
    )
  };
}

export function isDayPlanReady(state) {
  return state.actionPoints <= 0 || (state.dailyActions?.length ?? 0) >= 3;
}

export function beginSongStream(state, styleIds, finalArrangement = null) {
  if (!['songSetup', 'final'].includes(state.phase)) return state;
  if (!Array.isArray(styleIds) || styleIds.length !== 2) return state;

  const chosenStyles = styleIds.filter((id) => styles.some((style) => style.id === id));
  if (chosenStyles.length !== 2) return state;

  const isMemorial = state.phase === 'final';
  const arrangement = normalizeArrangement(finalArrangement ?? state.finalArrangement);
  const supportResult = applySupportItem(state, arrangement.supportItem);
  const lightingResult = applyLighting(supportResult.stats, arrangement.lighting);
  const setupFeedback = [
    isMemorial
      ? '星海纪念歌回开始，所有白天准备都汇到舞台中央。'
      : '星光歌回开始，弹幕像海面上的小灯一样亮起。',
    supportResult.feedback,
    lightingResult.feedback,
    arrangement.message ? `今晚预留留言：“${arrangement.message}”` : null
  ].filter(Boolean);

  return {
    ...state,
    stats: lightingResult.stats,
    inventory: supportResult.inventory,
    supportItems: supportListFromInventory(supportResult.inventory),
    phase: 'night',
    finalArrangement: arrangement,
    currentStream: {
      day: state.day,
      styles: chosenStyles,
      supportItem: supportResult.supportItem,
      lighting: arrangement.lighting ?? null,
      message: arrangement.message ?? null,
      isMemorial,
      segmentIndex: 0,
      choices: [],
      comments: pickComments(state, chosenStyles, 8),
      feedback: setupFeedback
    },
    log: addLog(
      state.log,
      `今晚曲风：${styleNames(chosenStyles).join(' + ')}${supportResult.supportItem ? `；支援道具：${supportResult.label}` : ''}`
    )
  };
}

export function purchaseSupportItem(state, itemId) {
  const normalizedId = normalizeSupportId(itemId);
  const item = supportItems.find((supportItem) => supportItem.id === normalizedId);
  if (!item) return state;

  const cost = item.cost ?? 0;
  if ((state.starCrystals ?? 0) < cost) {
    return {
      ...state,
      log: addLog(state.log, `星晶不足，暂时无法购买${item.label}。`)
    };
  }

  const inventory = addInventory(state.inventory, item.id, 1);
  return {
    ...state,
    starCrystals: state.starCrystals - cost,
    inventory,
    supportItems: supportListFromInventory(inventory),
    log: addLog(state.log, `星晶商店：购买${item.label}（-${cost} 星晶）。`)
  };
}

export function resolveDirectorChoice(state, optionId) {
  if (state.phase !== 'night' || !state.currentStream) return state;

  const scene = directorScenes[state.currentStream.segmentIndex];
  const option = scene?.options.find((item) => item.id === optionId);
  if (!scene || !option) return state;

  const nextStats = bumpStat(state.stats, option.stat, 1);
  const segmentIndex = state.currentStream.segmentIndex + 1;
  const nextStream = {
    ...state.currentStream,
    segmentIndex,
    choices: [...state.currentStream.choices, optionId],
    comments: pickComments(state, state.currentStream.styles, 10 + segmentIndex * 2),
    feedback: [...state.currentStream.feedback, option.feedback]
  };

  if (segmentIndex >= directorScenes.length) {
    if (state.currentStream.isMemorial) {
      const memorialEnding = resolveMemorialEnding({
        ...state,
        stats: nextStats,
        currentStream: nextStream
      });
      const unlockedMemoryIds = Array.from(new Set([...state.unlockedMemoryIds, 'week-keepsake']));
      const shareCard = createShareCard({
        ...state,
        stats: nextStats,
        currentStream: nextStream,
        memorialEnding,
        unlockedMemoryIds
      });

      return {
        ...state,
        stats: nextStats,
        currentStream: nextStream,
        memorialEnding,
        shareCard,
        unlockedMemoryIds,
        lastUnlockIds: ['week-keepsake'].filter((id) => !state.unlockedMemoryIds.includes(id)),
        phase: 'memorial',
        log: addLog(state.log, `星海纪念歌回落幕：${memorialEnding.title}`)
      };
    }

    const unlockIds = resolveMemoryUnlocks({
      ...state,
      stats: nextStats,
      currentStream: nextStream
    });

    return {
      ...state,
      stats: nextStats,
      currentStream: nextStream,
      unlockedMemoryIds: Array.from(new Set([...state.unlockedMemoryIds, ...unlockIds])),
      lastUnlockIds: unlockIds.filter((id) => !state.unlockedMemoryIds.includes(id)),
      phase: 'review',
      log: addLog(state.log, `第 ${state.day} 天余光复盘完成。`)
    };
  }

  return {
    ...state,
    stats: nextStats,
    currentStream: nextStream,
    log: addLog(state.log, `${scene.title}：${option.feedback}`)
  };
}

export function completeReview(state) {
  if (state.phase !== 'review') return state;

  const nextDay = Math.min(7, state.day + 1);
  return {
    ...state,
    day: nextDay,
    phase: 'day',
    actionPoints: 3,
    dailyActions: [],
    currentStream: null,
    lastUnlockIds: [],
    log: addLog([], `第 ${nextDay} 天开始。光之海湾还在等下一场歌。`)
  };
}

export function restartWeek(state = createInitialState()) {
  const fresh = createInitialState();
  return {
    ...fresh,
    muted: state.muted,
    starCrystals: state.starCrystals ?? fresh.starCrystals,
    inventory: normalizeInventory(state.inventory),
    unlockedMemoryIds: state.unlockedMemoryIds,
    supportItems: supportListFromInventory(normalizeInventory(state.inventory)),
    log: ['新的星海七日开始了。回忆会留着，今天也重新起航。']
  };
}

export function setMuted(state, muted) {
  return { ...state, muted };
}

export function resetAll() {
  return createInitialState();
}

export function getCurrentDirectorScene(state) {
  if (state.phase !== 'night' || !state.currentStream) return null;
  return directorScenes[state.currentStream.segmentIndex] ?? null;
}

export function selectTwo(list, id) {
  if (list.includes(id)) return list.filter((item) => item !== id);
  if (list.length >= 2) return [list[1], id];
  return [...list, id];
}

export function resolveMemoryUnlocks(state) {
  const ids = [];
  if (state.day === 1) ids.push('first-light');
  if (state.stats.inspiration >= 6) ids.push('sea-breeze');
  if (state.stats.vocal >= 7) ids.push('steady-note');
  if (state.stats.heat >= 7) ids.push('blue-calls');
  if (state.stats.mood >= 7) ids.push('warm-stage');
  if (countWeekAction(state, 'wall') >= 2) ids.push('message-read');
  if (countWeekAction(state, 'record') >= 2) ids.push('record-dust');
  if (state.supportItems.length >= 3) ids.push('cheer-props');

  const streamStyles = state.currentStream?.styles ?? [];
  if (streamStyles.includes('healing') && streamStyles.includes('narrative')) ids.push('healing-night');
  if (streamStyles.includes('burning') && streamStyles.includes('denpa')) ids.push('spark-night');
  if (streamStyles.includes('starsea')) ids.push('starsea-night');

  return ids.filter((id) => !state.unlockedMemoryIds.includes(id));
}

export function resolveMemorialEnding(state) {
  const selectedStyles = state.currentStream?.styles ?? [];
  const values = Object.values(state.stats);
  const spread = Math.max(...values) - Math.min(...values);

  if (selectedStyles.includes('starsea') && spread <= 4 && values.reduce((a, b) => a + b, 0) >= 32) {
    return endings.starseaEncore;
  }
  if (state.stats.heat >= Math.max(state.stats.mood, state.stats.inspiration) && selectedStyles.includes('burning')) {
    return endings.brightBurst;
  }
  if (state.stats.mood >= state.stats.heat && (selectedStyles.includes('healing') || selectedStyles.includes('narrative'))) {
    return endings.gentleTide;
  }
  if (state.stats.inspiration >= 8 || selectedStyles.includes('denpa')) {
    return endings.meteorSpark;
  }
  return endings.firstVoyage;
}

export function createShareCard(state) {
  const ending = state.memorialEnding ?? resolveMemorialEnding(state);
  const stylesText = styleNames(state.currentStream?.styles ?? []).join(' + ');
  return {
    title: ending.title,
    subtitle: '小光Ray 星海纪念歌回',
    styles: stylesText,
    memories: state.unlockedMemoryIds.length,
    line: ending.line,
    text: `我在光之海湾陪小光Ray完成了「${ending.title}」。最终曲风：${stylesText}，已收集 ${state.unlockedMemoryIds.length} 张回忆卡。`
  };
}

export function styleNames(styleIds) {
  return styleIds
    .map((id) => styles.find((style) => style.id === id)?.label)
    .filter(Boolean);
}

export function getUnlockedMemoryCards(state) {
  return memoryCards.filter((card) => state.unlockedMemoryIds.includes(card.id));
}

export function getLockedMemoryCards(state) {
  return memoryCards.filter((card) => !state.unlockedMemoryIds.includes(card.id));
}

function bumpStat(stats, key, amount) {
  return { ...stats, [key]: Math.min(MAX_STAT, (stats[key] ?? 0) + amount) };
}

function addLog(log, entry) {
  return [...log, entry].slice(-8);
}

function spotLabel(stat) {
  const labels = { vocal: '歌力', inspiration: '灵感', mood: '舞台氛围', heat: '粉丝热度' };
  return labels[stat] ?? stat;
}

function pickComments(state, styleIds, count) {
  const seed = state.day * 13 + styleIds.join('').length + state.weekActions.length;
  const picked = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(bulletComments[(seed + i * 7) % bulletComments.length]);
  }
  return picked;
}

function countWeekAction(state, spotId) {
  return state.weekActions.filter((id) => id === spotId).length;
}

function createInitialInventory() {
  return Object.fromEntries(supportItems.map((item) => [item.id, item.initialCount ?? 0]));
}

function normalizeInventory(inventory = {}) {
  const normalized = createInitialInventory();

  for (const [rawId, rawCount] of Object.entries(inventory ?? {})) {
    const id = normalizeSupportId(rawId);
    if (!supportItems.some((item) => item.id === id)) continue;
    const count = Number(rawCount);
    normalized[id] = Math.max(0, Number.isFinite(count) ? count : 0);
  }

  return normalized;
}

function supportListFromInventory(inventory = {}) {
  return supportItems
    .filter((item) => (inventory[item.id] ?? 0) > 0)
    .map((item) => item.id);
}

function addInventory(inventory, itemId, count) {
  const id = normalizeSupportId(itemId);
  return {
    ...normalizeInventory(inventory),
    [id]: Math.max(0, (normalizeInventory(inventory)[id] ?? 0) + count)
  };
}

function normalizeSupportId(itemId) {
  return SUPPORT_ID_ALIASES[itemId] ?? itemId;
}

function normalizeArrangement(arrangement = {}) {
  return {
    ...arrangement,
    supportItem: arrangement?.supportItem ? normalizeSupportId(arrangement.supportItem) : null,
    lighting: arrangement?.lighting ?? null,
    message: arrangement?.message ?? null
  };
}

function applySupportItem(state, itemId) {
  const normalizedId = normalizeSupportId(itemId);
  const item = supportItems.find((supportItem) => supportItem.id === normalizedId);
  const inventory = normalizeInventory(state.inventory);
  if (!item || (inventory[item.id] ?? 0) <= 0) {
    return {
      stats: state.stats,
      inventory,
      supportItem: null,
      label: '',
      feedback: item ? `${item.label}库存不足，今晚没有触发支援加成。` : ''
    };
  }

  return {
    stats: bumpStat(state.stats, item.stat, item.bonus ?? 1),
    inventory: {
      ...inventory,
      [item.id]: inventory[item.id] - 1
    },
    supportItem: item.id,
    label: item.label,
    feedback: item.effectLine
  };
}

function applyLighting(stats, lightingId) {
  const lightingStats = {
    aurora: 'inspiration',
    sunrise: 'heat',
    crystal: 'vocal',
    starlit: 'mood'
  };
  const stat = lightingStats[lightingId];
  if (!stat) return { stats, feedback: null };
  return {
    stats: bumpStat(stats, stat, 1),
    feedback: `灯光切到${lightingId === 'starlit' ? '星海夜' : '指定主题'}，${spotLabel(stat)}获得额外加成。`
  };
}

export { STORAGE_KEY, directorScenes, wallMessages };
