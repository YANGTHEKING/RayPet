import assert from 'node:assert/strict';
import test from 'node:test';
import {
  beginSongStream,
  completeReview,
  createInitialState,
  openSongSetup,
  prepareAtSpot,
  purchaseSupportItem,
  resolveDirectorChoice,
  resolveMemorialEnding
} from '../src/gameState.js';

test('day preparation spends three action points and applies diminished third repeat', () => {
  let state = createInitialState();

  state = prepareAtSpot(state, 'practice');
  state = prepareAtSpot(state, 'practice');
  state = prepareAtSpot(state, 'practice');

  assert.equal(state.actionPoints, 0);
  assert.deepEqual(state.dailyActions, ['practice', 'practice', 'practice']);
  assert.equal(state.stats.vocal, 9);
  assert.match(state.log.at(-1), /嗓子|歌力 \+1/);
});

test('record cabin day spot refunds its first action point', () => {
  let state = createInitialState();

  state = prepareAtSpot(state, 'record');

  assert.equal(state.actionPoints, 3);
  assert.deepEqual(state.dailyActions, ['record']);
  assert.equal(state.stats.inspiration, 6);
  assert.match(state.log.at(-1), /行动点/);
});

test('every day spot has a concrete preparation effect', () => {
  const expectations = [
    ['practice', 'vocal'],
    ['seaside', 'inspiration'],
    ['prop', 'mood'],
    ['wall', 'heat'],
    ['record', 'inspiration']
  ];

  for (const [spotId, stat] of expectations) {
    const before = createInitialState();
    const after = prepareAtSpot(before, spotId);
    assert.equal(after.dailyActions.at(-1), spotId);
    assert.ok(after.stats[stat] > before.stats[stat], `${spotId} should increase ${stat}`);
    assert.match(after.log.at(-1), /\+/);
  }
});

test('each support item maps to a stat bonus when selected', () => {
  const expectations = [
    ['starDust', 'mood', 1],
    ['starBouquet', 'heat', 1],
    ['energyDrink', 'vocal', 2],
    ['glowStick', 'heat', 2]
  ];

  for (const [itemId, stat, bonus] of expectations) {
    const ready = {
      ...createInitialState(),
      phase: 'songSetup'
    };
    const after = beginSongStream(ready, ['healing', 'starsea'], {
      supportItem: itemId
    });

    assert.equal(after.currentStream.supportItem, itemId);
    assert.equal(after.stats[stat], ready.stats[stat] + bonus);
    assert.equal(after.inventory[itemId], ready.inventory[itemId] - 1);
  }
});

test('shop purchases and selected support items affect the night result', () => {
  let state = createInitialState();
  const startingCrystals = state.starCrystals;
  const startingEnergyDrinks = state.inventory.energyDrink;

  state = purchaseSupportItem(state, 'energyDrink');

  assert.equal(state.starCrystals, startingCrystals - 160);
  assert.equal(state.inventory.energyDrink, startingEnergyDrinks + 1);

  state = prepareAtSpot(state, 'practice');
  state = prepareAtSpot(state, 'seaside');
  state = prepareAtSpot(state, 'wall');
  state = openSongSetup(state);

  const beforeVocal = state.stats.vocal;
  state = beginSongStream(state, ['healing', 'starsea'], {
    supportItem: 'energyDrink'
  });

  assert.equal(state.phase, 'night');
  assert.equal(state.currentStream.supportItem, 'energyDrink');
  assert.equal(state.inventory.energyDrink, startingEnergyDrinks);
  assert.equal(state.stats.vocal, beforeVocal + 2);
  assert.match(state.currentStream.feedback.join('\n'), /活力饮料/);
});

test('normal night stream moves through setup, three director choices, and review', () => {
  let state = createInitialState();
  state = prepareAtSpot(state, 'practice');
  state = prepareAtSpot(state, 'seaside');
  state = prepareAtSpot(state, 'wall');
  state = openSongSetup(state);
  state = beginSongStream(state, ['healing', 'starsea']);

  assert.equal(state.phase, 'night');

  state = resolveDirectorChoice(state, 'softOpen');
  assert.equal(state.phase, 'night');
  state = resolveDirectorChoice(state, 'humming');
  assert.equal(state.phase, 'night');
  state = resolveDirectorChoice(state, 'starsea');

  assert.equal(state.phase, 'review');
  assert.ok(state.unlockedMemoryIds.includes('first-light'));

  state = completeReview(state);
  assert.equal(state.phase, 'day');
  assert.equal(state.day, 2);
  assert.equal(state.actionPoints, 3);
});

test('memorial ending resolver always returns a positive ending object', () => {
  const state = {
    ...createInitialState(),
    day: 7,
    stats: { vocal: 1, inspiration: 1, mood: 1, heat: 1 },
    currentStream: { styles: ['healing', 'narrative'] }
  };

  const ending = resolveMemorialEnding(state);
  assert.ok(ending.title);
  assert.doesNotMatch(ending.title, /失败|坏|失误/);
});

test('seventh day can complete final arrangement into memorial share state', () => {
  let state = createInitialState();

  for (let day = 1; day <= 6; day += 1) {
    state = prepareAtSpot(state, 'practice');
    state = prepareAtSpot(state, 'seaside');
    state = prepareAtSpot(state, 'prop');
    state = openSongSetup(state);
    state = beginSongStream(state, ['healing', 'starsea']);
    state = resolveDirectorChoice(state, 'softOpen');
    state = resolveDirectorChoice(state, 'humming');
    state = resolveDirectorChoice(state, 'starsea');
    state = completeReview(state);
  }

  assert.equal(state.day, 7);
  state = prepareAtSpot(state, 'wall');
  state = prepareAtSpot(state, 'record');
  state = prepareAtSpot(state, 'prop');
  state = openSongSetup(state);
  assert.equal(state.phase, 'final');

  state = beginSongStream(state, ['burning', 'starsea'], {
    supportItem: 'starLight',
    lighting: 'starlit',
    message: '今天也会在弹幕里等开场。'
  });
  state = resolveDirectorChoice(state, 'brightOpen');
  state = resolveDirectorChoice(state, 'chat');
  state = resolveDirectorChoice(state, 'encore');

  assert.equal(state.phase, 'memorial');
  assert.ok(state.memorialEnding.title);
  assert.ok(state.shareCard.text.includes('光之海湾'));
  assert.ok(state.unlockedMemoryIds.includes('week-keepsake'));
});
