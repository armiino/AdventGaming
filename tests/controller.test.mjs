import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimulator } from '../simulator/controller.mjs';
import { createControllerClient } from '../web/src/services/controller-client.js';

test('Start erzeugt kein Geschenk; Siege sind wiederholbar und alte Runden ungültig', () => {
  const simulator = createSimulator();
  assert.throws(() =>
    simulator.lights({ mode: 'white', brightness: 101, color: '#ffffff' }),
  );
  assert.throws(() => simulator.start({ day: 2 }));
  const old = simulator.start({ day: 1 });
  assert.equal(simulator.state().giftDay, null);
  const current = simulator.start({ day: 1 });
  simulator.cancel({ session: old.id });
  assert.throws(() => simulator.win({ session: old.id, game: old.game }));
  const request = { session: current.id, game: current.game };
  assert.deepEqual(simulator.win(request).giftPixels, [0, 1]);
  assert.deepEqual(simulator.win(request).giftPixels, [0, 1]);
  const snapshot = simulator.state();
  snapshot.giftPixels.push(49);
  assert.deepEqual(simulator.state().giftPixels, [0, 1]);
  simulator.cancel({ session: current.id });
  assert.throws(() => simulator.win(request));
  assert.equal(
    simulator.lights({ mode: 'off', brightness: 25, color: '#ffffff' }).giftDay,
    null,
  );
});

test('Controller-Client lehnt falsche Antworten ab und bewahrt lesbare API-Fehler', async () => {
  const broken = createControllerClient(async () =>
    Response.json({ mode: 'off' }),
  );
  await assert.rejects(broken.state(), /unerwartete Antwort/);
  const failure = createControllerClient(async () =>
    Response.json({ error: 'Runde veraltet' }, { status: 409 }),
  );
  await assert.rejects(failure.start(1), /Runde veraltet/);
});
