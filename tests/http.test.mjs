import test from 'node:test';
import assert from 'node:assert/strict';
import { createControllerClient } from '../web/src/services/controller-client.js';
import { once } from 'node:events';
import { createServer } from '../simulator/server.mjs';

test('HTTP-Vertrag: lokale Assets, Ablehnung fremder Anfragen und kompletter Gewinnablauf', async () => {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body, extra = {}) =>
    fetch(origin + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin, ...extra },
      body: JSON.stringify(body),
    });
  try {
    const client = createControllerClient((url, options) =>
      fetch(origin + url, options),
    );
    assert.equal((await client.state()).apiVersion, 1);
    const started = await client.start(1);
    assert.equal(started.options.target, 128);
    assert.equal((await client.win(started)).giftDay, 1);
    await client.cancel(started);
    await assert.rejects(client.win(started), /nicht mehr aktuell/);
    assert.equal((await fetch(origin)).status, 200);
    assert.equal((await fetch(origin + '/games/2048/index.html')).status, 200);
    assert.equal((await fetch(origin + '/README.md')).status, 404);
    assert.equal((await fetch(origin + '/%2e%2e%2fpackage.json')).status, 403);
    assert.equal(
      (
        await post(
          '/api/game/start',
          { day: 1 },
          { Origin: 'https://other.example' },
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await post('/api/lights', {
          mode: 'white',
          brightness: -1,
          color: '#ffffff',
        })
      ).status,
      400,
    );
    const session = await (await post('/api/game/start', { day: 1 })).json();
    const state = await (
      await post('/api/game/win', { session: session.id, game: session.game })
    ).json();
    assert.equal(state.simulated, true);
    assert.deepEqual(state.giftPixels, [0, 1]);
    assert.equal((await post('/api/game/start', { day: 24 })).status, 409);
    assert.equal(
      (await fetch(origin + '/games/memory/index.html')).status,
      200,
    );
    assert.equal(
      (await fetch(origin + '/games/memory/vendor/memory.js')).status,
      200,
    );
    const memory = await client.start(2);
    assert.equal(memory.game, 'memory');
    assert.deepEqual(memory.options, { pairs: 6, theme: 'emoji' });
    const memoryWin = await client.win(memory);
    assert.deepEqual(memoryWin.giftPixels, [2, 3]);
    await client.cancel(memory);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
