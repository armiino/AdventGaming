import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRoomService } from '../simulator/application/room-service.mjs';
import { createServer } from '../simulator/server.mjs';
import { createRoomClient } from '../web/src/services/room-client.js';
import { createRoomConnection } from '../web/src/features/games/room-connection.js';
import { createMemoryDuel } from '../web/games/memory/memory-duel.js';
import { fakeClock } from './helpers/clock.mjs';
const host = 'a'.repeat(32),
  guest = 'b'.repeat(32),
  third = 'c'.repeat(32);
function fixture() {
  let current = true;
  const clock = fakeClock(),
    service = createRoomService({
      ...clock,
      createCode: () => 'ABCDEF12',
      isSessionCurrent: () => current,
    });
  const first = service.create({ session: 's', game: 'memory', token: host });
  const sync = (token, extra = {}) =>
    service.sync({ room: first.room, token, seenRevision: 0, ...extra });
  return { clock, service, first, sync, expire: () => (current = false) };
}

test('Room creation and join are idempotent, third player and unauthorized writes rejected', () => {
  const { service, first, sync } = fixture();
  assert.equal(first.ready, false);
  assert.equal(
    service.create({ session: 's', game: 'memory', token: host }).room,
    first.room,
  );
  service.join({ room: first.room, token: guest });
  service.join({ room: first.room, token: guest });
  assert.throws(() => service.join({ room: first.room, token: third }), /zwei/);
  assert.throws(() => sync(third));
  assert.throws(() => sync(guest, { publish: { revision: 0, snapshot: {} } }));
  assert.throws(() => sync(guest, { ack: 1 }));
  assert.equal(sync(host).ready, true);
});
test('Relay redacts credentials, deduplicates moves, acknowledges snapshots and expires', () => {
  const f = fixture();
  f.service.join({ room: f.first.room, token: guest });
  const duel = createMemoryDuel({ pairs: 6, theme: 'emoji' });
  f.sync(host, { publish: { revision: 0, snapshot: { ...duel.view() } } });
  const action = { id: 1, payload: { cardId: 0, revision: 0, round: 1 } };
  const result = f.sync(guest, { action });
  assert.equal(result.receivedAction, 1);
  assert.equal(result.action, null);
  assert.ok(result.snapshot.cards.every((c) => c.value === null));
  assert.ok(!JSON.stringify(result).includes(host));
  f.sync(guest, { action });
  assert.equal(f.sync(host).action.id, 1);
  f.sync(host, { ack: 1 });
  assert.equal(f.sync(host).action, null);
  assert.equal(f.sync(guest, { action }).processedAction, 1);
  f.clock.advance(4100);
  assert.equal(f.sync(host).ready, false);
  assert.equal(f.sync(guest).ready, true);
  f.expire();
  assert.throws(() => f.sync(host), /beendet/);
});
test('Expired/closed rooms cannot be resumed, malformed and oversized payloads rejected', () => {
  const f = fixture();
  f.service.join({ room: f.first.room, token: guest });
  assert.throws(
    () => f.sync(guest, { action: { id: 2, payload: {} } }),
    /vorherigen/,
  );
  assert.throws(() =>
    f.sync(host, {
      publish: { revision: 1, snapshot: { x: 'a'.repeat(10001) } },
    }),
  );
  assert.throws(() => f.sync(host, { ack: 20 }));
  f.clock.advance(90001);
  assert.throws(() => f.sync(guest), /abgelaufen/);
  const g = fixture();
  g.service.leave({ room: g.first.room, token: host });
  assert.throws(() => g.sync(host), /beendet/);
});

async function serverFixture(t) {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const post = (route, body, headers = {}) =>
    fetch(origin + route, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: origin,
        ...headers,
      },
      body: JSON.stringify(body),
    });
  const session = await (await post('/api/game/start', { day: 2 })).json();
  const fetcher = (url, opts) => fetch(origin + url, opts);
  return {
    origin,
    post,
    session,
    h: createRoomClient(host, fetcher),
    g: createRoomClient(guest, fetcher),
  };
}

test('Actual HTTP: two clients play a complete match; join never replaces the gift session', async (t) => {
  t.mock.method(Math, 'random', () => 0.999);
  const { post, session, h, g } = await serverFixture(t),
    duel = createMemoryDuel({ pairs: 6, theme: 'emoji' });
  const initial = await h.create(session.id, 'memory');
  await g.join(initial.room);
  let actionId = 0;
  const publish = () =>
    h.sync(initial.room, {
      seenRevision: 0,
      publish: { revision: duel.view().revision, snapshot: { ...duel.view() } },
    });
  await publish();
  // Owner misses; guest misses; owner then wins all pairs. Guest moves pass through relay.
  for (const id of [0, 1]) {
    const s = duel.view();
    duel.flip(0, { cardId: id, revision: s.revision, round: s.round });
  }
  duel.resolve();
  await publish();
  for (const id of [2, 3]) {
    const before = duel.view();
    await g.sync(initial.room, {
      seenRevision: before.revision,
      action: {
        id: ++actionId,
        payload: { cardId: id, revision: before.revision, round: before.round },
      },
    });
    const received = await h.sync(initial.room, { seenRevision: 0 });
    assert.ok(duel.flip(1, received.action.payload));
    await h.sync(initial.room, {
      seenRevision: 0,
      ack: received.action.id,
      publish: { revision: duel.view().revision, snapshot: { ...duel.view() } },
    });
  }
  duel.resolve();
  for (let i = 0; i < 6; i++) {
    for (const id of [i, i + 6]) {
      const s = duel.view();
      duel.flip(0, { cardId: id, revision: s.revision, round: s.round });
    }
    duel.resolve();
  }
  await publish();
  const final = await g.sync(initial.room, {
    seenRevision: duel.view().revision,
  });
  assert.equal(final.snapshot.winner, 0);
  assert.deepEqual(final.snapshot.scores, [6, 0]);
  const won = await (
    await post('/api/game/win', { session: session.id, game: 'memory' })
  ).json();
  assert.deepEqual(won.giftPixels, [2, 3]);
  assert.equal(
    (
      await post(
        '/api/rooms/sync',
        { room: initial.room, token: host, seenRevision: 0 },
        { Origin: 'https://other.example' },
      )
    ).status,
    403,
  );
  assert.equal(
    (await post('/api/rooms/sync', { x: 'a'.repeat(17000) })).status,
    413,
  );
  await post('/api/game/cancel', { session: session.id });
  await assert.rejects(h.sync(initial.room, { seenRevision: 0 }), /beendet/);
});

test('Connection retries identical action after lost response; stale responses after close ignored', async () => {
  const f = fixture();
  const initial = f.service.join({ room: f.first.room, token: guest });
  let lose = false,
    seen = [],
    messages = [];
  const client = {
    async sync(room, body) {
      const response = f.sync(guest, body);
      if (lose) {
        lose = false;
        throw Error('lost');
      }
      return response;
    },
    async leave() {
      return {};
    },
  };
  const connection = createRoomConnection({
    client,
    initial,
    getPublication: () => undefined,
    onState: (s) => seen.push(s),
    onConnection: (m) => messages.push(m),
    ...f.clock,
  });
  const flush = async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  };
  connection.start();
  await flush();
  assert.ok(connection.ready());
  lose = true;
  connection.send({ cardId: 0, revision: 0, round: 1 });
  await flush();
  assert.equal(f.sync(host).action.id, 1);
  assert.equal(connection.ready(), false);
  f.clock.advance(1200);
  await flush();
  assert.equal(f.sync(host).action.id, 1);
  f.sync(host, { ack: 1 });
  f.clock.advance(400);
  await flush();
  assert.equal(connection.pending(), false);
  connection.close();
  const count = seen.length;
  f.clock.advance(10000);
  await flush();
  assert.equal(seen.length, count);
  assert.equal(connection.ready(), false);
});
