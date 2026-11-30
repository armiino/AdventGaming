import test from 'node:test';
import assert from 'node:assert/strict';
import { stations } from '../web/content/stations.js';
import { games } from '../web/content/games.js';
import { mapLayout } from '../web/content/map.js';
import { hardware } from '../web/content/hardware.js';
import { suggestedDay } from '../web/src/domain/calendar.js';
import { validateConfiguration } from '../web/src/domain/configuration.js';
import { validWin } from '../web/src/contracts/validation.js';
import { gameUrl } from '../web/src/features/games/game-url.js';

test('Datum ist nachspielbar und begrenzt; alle 24 Tage haben unabhängige LED-Zuordnungen', () => {
  assert.equal(suggestedDay(new Date(2026, 10, 30)), 1);
  assert.equal(suggestedDay(new Date(2026, 11, 3)), 3);
  assert.equal(suggestedDay(new Date(2026, 11, 31)), 24);
  assert.doesNotThrow(() =>
    validateConfiguration(stations, games, mapLayout, hardware),
  );
  assert.equal(new Set(Object.values(hardware.gifts).flat()).size, 48);
});

test('Kartenkoordinaten und Spielzuordnung sind unabhängig austauschbar', () => {
  const changed = structuredClone(stations);
  changed[0].game = 'replacement';
  changed[0].options = { difficulty: 'easy' };
  const registry = {
    ...games,
    replacement: {
      title: 'Ersatzspiel',
      entry: '/games/replacement/index.html',
      instructions: 'Tippen',
    },
  };
  const layout = structuredClone(mapLayout);
  layout.points.reverse();
  layout.points[0].x = 100;
  assert.doesNotThrow(() =>
    validateConfiguration(changed, registry, layout, hardware),
  );
  const url = new URL(
    gameUrl(registry.replacement, {
      id: 'round & test',
      day: 1,
      game: 'replacement',
      options: changed[0].options,
    }),
    'http://localhost',
  );
  assert.equal(url.pathname, '/games/replacement/index.html');
  assert.equal(url.searchParams.get('session'), 'round & test');
  assert.equal(url.searchParams.get('difficulty'), 'easy');
});

test('Fehlerhafte Spiel-, Karten- und LED-Konfigurationen scheitern vor dem Export', () => {
  const badStations = structuredClone(stations);
  badStations[0].game = 'missing';
  assert.throws(
    () => validateConfiguration(badStations, games, mapLayout, hardware),
    /Unbekanntes Spiel/,
  );
  const badMap = structuredClone(mapLayout);
  badMap.points[0].x = 9999;
  assert.throws(
    () => validateConfiguration(stations, games, badMap, hardware),
    /außerhalb/,
  );
  const badHardware = structuredClone(hardware);
  badHardware.gifts[2] = [0];
  assert.throws(
    () => validateConfiguration(stations, games, mapLayout, badHardware),
    /eindeutig/,
  );
  assert.throws(
    () =>
      validateConfiguration(
        stations,
        {
          2048: { ...games['2048'], entry: 'https://other.example/game.html' },
        },
        mapLayout,
        hardware,
      ),
    /lokale HTML/,
  );
});

test('Nur aktuelle Runde, richtiger Frame, Herkunft und Protokoll dürfen einen Sieg melden', () => {
  const frame = {},
    session = { id: 'current', game: '2048' };
  const event = {
    source: frame,
    origin: 'http://localhost:4173',
    data: { type: 'advent:win', version: 1, session: 'current', game: '2048' },
  };
  assert.equal(validWin(event, frame, event.origin, session), true);
  for (const patch of [
    { source: {} },
    { origin: 'https://other.example' },
    { data: null },
    { data: { ...event.data, version: 2 } },
    { data: { ...event.data, session: 'old' } },
    { data: { ...event.data, game: 'other' } },
  ]) {
    assert.equal(
      validWin({ ...event, ...patch }, frame, event.origin, session),
      false,
    );
  }
  assert.equal(validWin(event, frame, event.origin, null), false);
});
