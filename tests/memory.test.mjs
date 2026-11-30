import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import {
  createMemoryDuel,
  isDuelView,
} from '../web/games/memory/memory-duel.js';
import { createMemoryBot } from '../web/games/memory/memory-bot.js';
import { createDuelController } from '../web/games/memory/duel-controller.js';
import {
  readOptions,
  createWinReporter,
} from '../web/games/memory/integration.js';
import { createSimulator } from '../simulator/controller.mjs';
import { fakeClock } from './helpers/clock.mjs';

function fixture(t, pairs = 6) {
  t.mock.method(Math, 'random', () => 0.999);
  return createMemoryDuel({ pairs, theme: 'emoji' });
}
function flip(duel, cardId, player = duel.view().turn) {
  const { revision, round } = duel.view();
  return duel.flip(player, { cardId, revision, round });
}
function pair(duel, a, b) {
  assert.ok(flip(duel, a));
  assert.ok(flip(duel, b));
  assert.ok(duel.resolve());
}

test('Options remain bounded; original core remains unchanged', async () => {
  for (const pairs of ['0', '-1', '12', 'NaN', ''])
    assert.equal(readOptions(new URLSearchParams({ pairs })).pairs, 6);
  assert.throws(() => createMemoryDuel({ pairs: 0, theme: 'emoji' }));
  const core = await readFile(
    new URL('../web/games/memory/vendor/memory.js', import.meta.url),
  );
  assert.equal(
    createHash('sha256').update(core).digest('hex'),
    '11895d380f36b1870d562965041c3d4a394248a8e1fc29128ace79446ff37a21',
  );
});
test('Only current player and revision can flip; hidden values never leave authority', (t) => {
  const duel = fixture(t);
  assert.ok(isDuelView(duel.view()));
  assert.ok(duel.view().cards.every((c) => c.value === null));
  assert.equal(flip(duel, 0, 1), false);
  const old = { revision: 0, round: 1, cardId: 1 };
  assert.ok(flip(duel, 0));
  assert.equal(duel.flip(0, old), false);
  assert.equal(flip(duel, 0), false);
  assert.ok(flip(duel, 1));
  assert.equal(flip(duel, 2), false);
  assert.equal(duel.view().phase, 'checking');
  duel.resolve();
  assert.equal(duel.view().turn, 1);
  assert.ok(duel.view().cards.every((c) => c.value === null));
  const copy = duel.view();
  copy.scores[0] = 99;
  assert.equal(duel.view().scores[0], 0);
  assert.equal(
    isDuelView({ ...duel.view(), cards: [{ id: 0, value: 'secret' }] }),
    false,
  );
});
test('Pairs retain turn, count once; winner, loser and draw are distinct', (t) => {
  const duel = fixture(t, 4);
  pair(duel, 0, 4);
  assert.deepEqual(duel.view().scores, [1, 0]);
  assert.equal(duel.view().turn, 0);
  assert.equal(duel.resolve(), false);
  pair(duel, 1, 2);
  assert.equal(duel.view().turn, 1);
  for (const i of [1, 2, 3]) pair(duel, i, i + 4);
  assert.equal(duel.view().winner, 1);
  assert.deepEqual(duel.view().scores, [1, 3]);
  assert.equal(flip(duel, 0), false);
  duel.restart();
  pair(duel, 0, 4);
  pair(duel, 1, 5);
  pair(duel, 2, 3);
  pair(duel, 2, 6);
  pair(duel, 3, 7);
  assert.equal(duel.view().winner, 'draw');
  assert.equal(duel.view().round, 2);
});
test('Restart invalidates old actions and pending resolution', (t) => {
  const duel = fixture(t);
  flip(duel, 0);
  flip(duel, 1);
  const old = { revision: duel.view().revision, round: 1, cardId: 2 };
  duel.restart();
  assert.equal(duel.resolve(), false);
  assert.equal(duel.flip(0, old), false);
  assert.deepEqual(duel.view().scores, [0, 0]);
  assert.equal(duel.view().phase, 'playing');
});
test('Bot learns only observed cards, finds known pairs, resets its memory for rematch', (t) => {
  const duel = fixture(t, 4),
    bot = createMemoryBot({ recall: 1, random: () => 0 });
  flip(duel, 0);
  bot.observe(duel.view());
  flip(duel, 1);
  bot.observe(duel.view());
  duel.resolve();
  flip(duel, 4);
  bot.observe(duel.view());
  assert.equal(bot.choose(duel.view()), 0);
  flip(duel, 0);
  duel.resolve();
  bot.observe(duel.view());
  assert.notEqual(bot.choose(duel.view()), 0);
  duel.restart();
  pair(duel, 2, 3);
  bot.observe(duel.view());
  assert.equal(bot.choose(duel.view()), 0);
  const randomBot = createMemoryBot({ recall: 0, random: () => 0.99 });
  randomBot.observe(duel.view());
  assert.equal(randomBot.choose(duel.view()), 7);
});
test('Controller runs computer turns and keeps local user from playing out of turn', (t) => {
  t.mock.method(Math, 'random', () => 0.999);
  const clock = fakeClock();
  let latest,
    wins = 0;
  const controller = createDuelController({
    pairs: 4,
    theme: 'emoji',
    bot: true,
    ...clock,
    random: () => 0.5,
    onChange: (s) => (latest = s),
    onWin: () => wins++,
  });
  controller.flip(0);
  controller.flip(1);
  clock.advance(1300);
  assert.equal(latest.turn, 1);
  const revision = latest.revision;
  controller.flip(2);
  assert.equal(latest.revision, revision);
  clock.advance(900);
  assert.equal(latest.cards.filter((c) => c.flipped && !c.matched).length, 1);
  clock.advance(800);
  assert.equal(latest.phase, 'checking');
  assert.equal(wins, 0);
  controller.destroy();
  const before = structuredClone(latest);
  clock.advance(10000);
  assert.deepEqual(latest, before);
  assert.equal(clock.pending, 0);
});
test('Network authority pauses, waits for peer to see cards and reports only owner victory once', (t) => {
  t.mock.method(Math, 'random', () => 0.999);
  const clock = fakeClock(),
    controllerService = createSimulator();
  const session = controllerService.start({ day: 2 });
  let latest,
    wins = 0,
    ready = false,
    seen = false;
  const report = createWinReporter(session.id, (message) => {
    wins++;
    controllerService.win(message);
  });
  const controller = createDuelController({
    pairs: 6,
    theme: 'emoji',
    bot: false,
    ...clock,
    ready: () => ready,
    peerSaw: () => seen,
    onChange: (s) => (latest = s),
    onWin: report,
  });
  controller.flip(0);
  assert.equal(latest.revision, 0);
  ready = true;
  controller.flip(0);
  controller.flip(6);
  clock.advance(5000);
  assert.equal(latest.phase, 'checking');
  seen = true;
  clock.advance(500);
  ready = false;
  clock.advance(5000);
  assert.equal(latest.matches, 0);
  ready = true;
  clock.advance(1300);
  assert.equal(latest.matches, 1);
  for (let i = 1; i < 6; i++) {
    controller.flip(i);
    controller.flip(i + 6);
    clock.advance(1300);
  }
  assert.equal(latest.winner, 0);
  clock.advance(500);
  assert.equal(wins, 1);
  assert.deepEqual(controllerService.state().giftPixels, [2, 3]);
  clock.advance(2000);
  assert.equal(wins, 1);
  controller.destroy();
});
test('Guest win and draw never trigger gift; cancel during resolution cannot win later', (t) => {
  t.mock.method(Math, 'random', () => 0.999);
  const clock = fakeClock();
  let latest,
    wins = 0;
  const controller = createDuelController({
    pairs: 4,
    theme: 'emoji',
    bot: false,
    ...clock,
    onChange: (s) => (latest = s),
    onWin: () => wins++,
  });
  controller.flip(0);
  controller.flip(1);
  clock.advance(1300);
  for (let i = 0; i < 4; i++) {
    controller.receive({
      cardId: i,
      round: latest.round,
      revision: latest.revision,
    });
    controller.receive({
      cardId: i + 4,
      round: latest.round,
      revision: latest.revision,
    });
    clock.advance(1300);
  }
  assert.equal(latest.winner, 1);
  assert.equal(wins, 0);
  controller.restart();
  controller.flip(0);
  controller.flip(4);
  controller.destroy();
  clock.advance(5000);
  assert.equal(wins, 0);
});
test('Standalone win reporter never sends a gift event without a session', () => {
  let events = 0;
  createWinReporter(null, () => events++)();
  assert.equal(events, 0);
});

test('Mode changes during pending room creation cannot revive an abandoned network game', async () => {
  const { createMemorySession } =
    await import('../web/games/memory/memory-session.js');
  let release, started;
  const startedPromise = new Promise((r) => (started = r));
  const pending = new Promise((r) => (release = r));
  const left = [],
    rooms = [],
    contexts = [];
  const client = {
    create() {
      started();
      return pending;
    },
    async join() {
      throw Error('not used');
    },
    async sync() {
      throw Error('not used');
    },
    async leave(code) {
      left.push(code);
      return {};
    },
  };
  const session = createMemorySession({
    pairs: 4,
    theme: 'emoji',
    session: 's',
    client,
    onView: (_, c) => contexts.push(c),
    onRoom: (r) => rooms.push(r),
    onMessage() {},
    onWin() {},
  });
  const opening = session.host();
  await startedPromise;
  session.cpu();
  release({
    room: 'ABCDEF12',
    role: 0,
    ready: false,
    joined: false,
    revision: -1,
    snapshot: null,
    action: null,
    receivedAction: 0,
    processedAction: 0,
    guestSeen: 0,
  });
  await opening;
  assert.deepEqual(left, ['ABCDEF12']);
  assert.deepEqual(rooms, []);
  assert.equal(contexts.at(-1).opponent, 'Computer');
  session.destroy();
});

test('Draw in live controller stays a draw, permits rematch, and never reports a gift', (t) => {
  t.mock.method(Math, 'random', () => 0.999);
  const clock = fakeClock();
  let state,
    wins = 0;
  const c = createDuelController({
    pairs: 4,
    theme: 'emoji',
    bot: false,
    ...clock,
    onChange: (s) => (state = s),
    onWin: () => wins++,
  });
  const hostPair = (a, b) => {
    c.flip(a);
    c.flip(b);
    clock.advance(1300);
  };
  hostPair(0, 4);
  hostPair(1, 5);
  hostPair(2, 3);
  for (const i of [2, 3]) {
    c.receive({ cardId: i, revision: state.revision, round: state.round });
    c.receive({ cardId: i + 4, revision: state.revision, round: state.round });
    clock.advance(1300);
  }
  assert.equal(state.winner, 'draw');
  assert.equal(wins, 0);
  c.restart();
  assert.deepEqual(state.scores, [0, 0]);
  assert.equal(state.round, 2);
  c.destroy();
});
