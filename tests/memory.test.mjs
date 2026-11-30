import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createMemoryRound } from '../web/games/memory/memory-round.js';
import {
  readOptions,
  createWinReporter,
} from '../web/games/memory/integration.js';
import { createSimulator } from '../simulator/controller.mjs';

function fixture({ pairs = 6, onWin = () => {} } = {}) {
  let state;
  let busy;
  let wins = 0;
  const pending = [];
  const round = createMemoryRound({
    pairs,
    theme: 'emoji',
    onChange: (next, checking) => {
      state = next;
      busy = checking;
    },
    onWin: () => {
      wins++;
      onWin();
    },
    schedule: (callback) => {
      const task = { callback, cancelled: false };
      pending.push(task);
      return () => {
        task.cancelled = true;
      };
    },
  });
  return {
    round,
    pending,
    get state() {
      return state;
    },
    get busy() {
      return busy;
    },
    get wins() {
      return wins;
    },
    resolve() {
      const task = pending.shift();
      if (task && !task.cancelled) task.callback();
    },
  };
}
function finish(game) {
  const values = new Set(
    game.state.cards.filter((card) => !card.matched).map((card) => card.value),
  );
  for (const value of values) {
    const pair = game.state.cards.filter((card) => card.value === value);
    game.round.flip(pair[0].id);
    game.round.flip(pair[1].id);
    game.resolve();
  }
}

test('Memory-Optionen begrenzen ungültige oder leere Spiele auf eine gültige Tagesaufgabe', () => {
  for (const invalid of [
    '',
    '0',
    '-1',
    '2',
    '6.5',
    'Infinity',
    'NaN',
    '10000',
  ]) {
    assert.equal(readOptions(new URLSearchParams({ pairs: invalid })).pairs, 6);
  }
  for (const count of [4, 6, 8])
    assert.equal(
      readOptions(new URLSearchParams({ pairs: String(count) })).pairs,
      count,
    );
  assert.equal(
    readOptions(new URLSearchParams('theme=numbers')).theme,
    'numbers',
  );
  assert.equal(
    readOptions(new URLSearchParams('theme=unknown')).theme,
    'emoji',
  );
  assert.throws(
    () =>
      createMemoryRound({
        pairs: 0,
        theme: 'emoji',
        onChange() {},
        onWin() {},
      }),
    /Ungültige/,
  );
});

test('Memory ignoriert Doppel-/Drittklicks und zählt einen Fehlversuch erst nach Auflösung', () => {
  const game = fixture();
  const first = game.state.cards[0];
  const second = game.state.cards.find((card) => card.value !== first.value);
  const third = game.state.cards.find(
    (card) => card.id !== first.id && card.id !== second.id,
  );
  assert.equal(game.wins, 0);
  game.round.flip(first.id);
  game.round.flip(first.id);
  assert.equal(game.state.cards.filter((card) => card.flipped).length, 1);
  game.round.flip(second.id);
  game.round.flip(third.id);
  assert.equal(game.busy, true);
  assert.equal(game.state.cards.filter((card) => card.flipped).length, 2);
  assert.equal(game.state.moves, 0);
  game.resolve();
  assert.equal(game.state.moves, 1);
  assert.equal(game.state.matches, 0);
  assert.equal(
    game.state.cards.some((card) => card.flipped),
    false,
  );
  assert.equal(game.wins, 0);
});

test('Neustart verwirft auch bereits wartende callbacks der vorherigen Kartenprüfung', () => {
  const game = fixture();
  game.round.flip(0);
  game.round.flip(1);
  const previousTask = game.pending[0];
  game.round.restart();
  assert.equal(previousTask.cancelled, true);
  const restarted = structuredClone(game.state);
  previousTask.callback();
  assert.deepEqual(game.state, restarted);
  assert.equal(game.busy, false);
  assert.equal(game.wins, 0);
});

test('Abbruch stoppt Kartenprüfung und spätere Aktionen ohne Gewinnmeldung', () => {
  const game = fixture();
  game.round.flip(0);
  game.round.flip(1);
  const previousTask = game.pending[0];
  game.round.destroy();
  const before = structuredClone(game.state);
  previousTask.callback();
  game.round.flip(2);
  game.round.restart();
  assert.deepEqual(game.state, before);
  assert.equal(previousTask.cancelled, true);
  assert.equal(game.wins, 0);
});

test('Nur sechs tatsächlich gefundene Paare melden den Sieg und markieren Geschenk 2', () => {
  const simulator = createSimulator();
  const session = simulator.start({ day: 2 });
  const messages = [];
  const report = createWinReporter(session.id, (message) => {
    messages.push(message);
    simulator.win(message);
  });
  const game = fixture({ pairs: session.options.pairs, onWin: report });
  assert.equal(simulator.state().giftDay, null);
  assert.equal(messages.length, 0);
  finish(game);
  assert.equal(game.state.matches, 6);
  assert.equal(game.state.moves, 6);
  assert.equal(game.wins, 1);
  assert.deepEqual(messages, [
    { type: 'advent:win', version: 1, game: 'memory', session: session.id },
  ]);
  assert.deepEqual(simulator.state().giftPixels, [2, 3]);
  assert.equal(simulator.state().giftDay, 2);
  game.round.flip(0);
  report();
  assert.equal(messages.length, 1);
  game.round.restart();
  finish(game);
  assert.equal(
    messages.length,
    1,
    'same parent session must not be notified twice',
  );
});

test('Eigenständig geöffnetes Memory ohne Runden-ID sendet keine Gewinnmeldung', () => {
  const messages = [];
  const game = fixture({
    pairs: 4,
    onWin: createWinReporter(null, (message) => messages.push(message)),
  });
  finish(game);
  assert.equal(game.wins, 1);
  assert.deepEqual(messages, []);
});

test('View-Snapshots können den internen Spielzustand nicht verändern', () => {
  const game = fixture();
  game.state.cards[0].matched = true;
  game.round.flip(0);
  assert.equal(game.state.cards[0].matched, false);
  assert.equal(game.state.cards[0].flipped, true);
});

test('Übernommener Memory-Kern bleibt bytegleich mit der geprüften Upstream-Revision', async () => {
  const source = await readFile(
    new URL('../web/games/memory/vendor/memory.js', import.meta.url),
  );
  assert.equal(
    createHash('sha256').update(source).digest('hex'),
    '11895d380f36b1870d562965041c3d4a394248a8e1fc29128ace79446ff37a21',
  );
});
