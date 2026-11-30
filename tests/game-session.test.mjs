import test from 'node:test';
import assert from 'node:assert/strict';
import { createGameSession } from '../web/src/features/games/game-session.js';

function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function fixture(overrides = {}) {
  const events = [];
  const session = { id: 'one', day: 1, game: '2048', options: { target: 128 } };
  const controller = {
    start: async () => session,
    win: async () => ({ giftDay: 1 }),
    cancel: async (round) => {
      events.push(['cancel', round.id]);
    },
    ...overrides,
  };
  const round = createGameSession(controller, {
    onStart: (value) => events.push(['start', value.day]),
    onWin: () => events.push(['win']),
    onWinError: (message) => events.push(['retry', message]),
    onError: (message) => events.push(['error', message]),
    onBusy: (value) => events.push(['busy', value]),
    onClose: () => events.push(['close']),
  });
  return { round, events, session };
}

test('Ein geschlossener Start wird nach seiner verspäteten Antwort sofort abgebrochen', async () => {
  const pending = deferred();
  let starts = 0;
  const { round, events, session } = fixture({
    start: () => {
      starts++;
      return pending.promise;
    },
  });
  const first = round.start(1);
  await round.start(1);
  await round.close();
  pending.resolve(session);
  await first;
  assert.equal(starts, 1);
  assert.equal(round.current(), null);
  assert.equal(
    events.some(([type]) => type === 'start'),
    false,
  );
  assert.deepEqual(
    events.filter(([type]) => type === 'cancel'),
    [['cancel', 'one']],
  );
});

test('Doppelte Siege werden gebündelt; nach Bestätigung wird nicht erneut übertragen', async () => {
  const pending = deferred();
  let calls = 0;
  const { round, events } = fixture({
    win: () => {
      calls++;
      return pending.promise;
    },
  });
  await round.start(1);
  await round.retryWin(); // Without a real win, retry must not manufacture a result.
  assert.equal(calls, 0);
  const first = round.reportWin();
  await round.reportWin();
  assert.equal(calls, 1);
  pending.resolve({ giftDay: 1 });
  await first;
  await round.reportWin();
  assert.equal(calls, 1);
  assert.equal(events.filter(([type]) => type === 'win').length, 1);
});

test('Übertragungsfehler lassen denselben Sieg erneut senden', async () => {
  let attempts = 0;
  const { round, events } = fixture({
    win: async () => {
      if (++attempts === 1) throw new Error('offline');
      return { giftDay: 1 };
    },
  });
  await round.start(1);
  await round.reportWin();
  await round.retryWin();
  assert.equal(attempts, 2);
  assert.deepEqual(
    events.filter(([type]) => ['retry', 'win'].includes(type)),
    [['retry', 'offline'], ['win']],
  );
});

test('Ein spätes Gewinnergebnis verändert keine inzwischen geschlossene Ansicht', async () => {
  const pending = deferred();
  const { round, events } = fixture({ win: () => pending.promise });
  await round.start(1);
  const result = round.reportWin();
  await round.close();
  pending.resolve({ giftDay: 1 });
  await result;
  assert.equal(
    events.some(([type]) => type === 'win'),
    false,
  );
});
