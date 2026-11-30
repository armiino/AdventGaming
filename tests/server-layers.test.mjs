import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createControllerService } from '../simulator/application/controller-service.mjs';
import { ApplicationError } from '../simulator/application/errors.mjs';
import { createServer } from '../simulator/server.mjs';
import { createControllerClient } from '../web/src/services/controller-client.js';

function alternateController() {
  return createControllerService({
    stations: [{ day: 1, game: 'memory', options: { pairs: 6 } }],
    hardware: { pixelCount: 20, gifts: { 1: [9, 12] } },
    createSessionId: () => 'test-round',
  });
}

async function startServer(t, controller) {
  const server = createServer(undefined, controller);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return `http://127.0.0.1:${server.address().port}`;
}

test('Service funktioniert mit anderer Spiel- und LED-Konfiguration ohne HTTP oder Kartenansicht', () => {
  const service = alternateController();
  const round = service.start({ day: 1 });
  assert.deepEqual(round, {
    id: 'test-round',
    day: 1,
    game: 'memory',
    options: { pairs: 6 },
  });
  assert.deepEqual(
    service.win({ session: round.id, game: round.game }).giftPixels,
    [9, 12],
  );
  assert.throws(
    () => service.win({ session: 'old', game: 'memory' }),
    (error) => {
      assert.ok(error instanceof ApplicationError);
      assert.equal(error.code, 'STALE_SESSION');
      assert.equal('status' in error, false);
      return true;
    },
  );
});

test('HTTP-Adapter nutzt den übergebenen Service und übersetzt Fach- und Protokollfehler', async (t) => {
  const origin = await startServer(t, alternateController());
  const client = createControllerClient((url, options) =>
    fetch(origin + url, options),
  );
  assert.equal((await client.state()).pixelCount, 20);
  const round = await client.start(1);
  assert.equal(round.game, 'memory');
  assert.deepEqual((await client.win(round)).giftPixels, [9, 12]);
  const post = (
    body,
    contentType = 'application/json',
    route = '/api/game/start',
  ) =>
    fetch(origin + route, {
      method: 'POST',
      headers: { 'Content-Type': contentType },
      body,
    });
  assert.equal((await post('{"day":99}')).status, 400);
  assert.equal((await post('{"day":2}')).status, 409);
  assert.equal((await post('{broken')).status, 400);
  assert.equal((await post('{}', 'text/plain')).status, 415);
  assert.equal(
    (await post('{}', 'application/json', '/api/unknown')).status,
    404,
  );
  const head = await fetch(origin, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});

test('Unerwartete Servicefehler werden zentral behandelt, ohne interne Details auszugeben', async (t) => {
  const origin = await startServer(t, {
    ...alternateController(),
    state() {
      throw new Error('internal diagnostic detail');
    },
  });
  const response = await fetch(origin + '/api/state');
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Interner Fehler.' });
});
