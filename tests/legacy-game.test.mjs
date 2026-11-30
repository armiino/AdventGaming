import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
test('Original-2048: ein echter Merge von 64 + 64 löst genau eine Gewinnmeldung aus', async () => {
  const messages = [];
  let scheduled;
  const context = vm.createContext({
    URLSearchParams,
    location: {
      search: '?session=test-round&target=128',
      origin: 'http://localhost:4173',
    },
    parent: { postMessage: (data, origin) => messages.push({ data, origin }) },
    document: { querySelector: () => ({}), querySelectorAll: () => [] },
    requestAnimationFrame: (callback) => {
      scheduled = callback;
    },
  });
  context.window = context;
  for (const file of [
    'js/tile.js',
    'js/grid.js',
    'js/game_manager.js',
    'js/local_storage_manager.js',
    'advent-adapter.js',
  ]) {
    vm.runInContext(
      await readFile(
        new URL(`../web/games/2048/${file}`, import.meta.url),
        'utf8',
      ),
      context,
    );
  }
  vm.runInContext(
    `
    function KeyboardInputManager() {}
    KeyboardInputManager.prototype.on = function () {};
    function HTMLActuator() {}
    HTMLActuator.prototype.actuate = function () {};
    HTMLActuator.prototype.continueGame = function () {};
    var game = new GameManager(4, KeyboardInputManager, HTMLActuator, LocalStorageManager);
    game.grid = new Grid(4);
    game.grid.insertTile(new Tile({ x: 0, y: 0 }, 64));
    game.grid.insertTile(new Tile({ x: 1, y: 0 }, 64));
    game.actuate();
  `,
    context,
  );
  assert.equal(messages.length, 0);
  vm.runInContext('game.move(3); game.actuate();', context);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].data.type, 'advent:win');
  assert.equal(messages[0].data.session, 'test-round');
  assert.equal(messages[0].origin, 'http://localhost:4173');
  assert.equal(context.game.won, true);
  assert.equal(typeof scheduled, 'function');
});
