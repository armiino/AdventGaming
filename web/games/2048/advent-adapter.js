// Adventsreise integration. Original game rules remain in the upstream files.
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var session = params.get('session');
  var requestedTarget = Number(params.get('target'));
  window.ADVENT_TARGET = [64, 128, 256, 512, 1024, 2048].includes(
    requestedTarget,
  )
    ? requestedTarget
    : 128;
  document.querySelector('.title').textContent = window.ADVENT_TARGET;
  document.querySelector('.game-intro strong').textContent =
    window.ADVENT_TARGET;

  // No persistent scores, game state or cookies in the Advent edition.
  LocalStorageManager.prototype.localStorageSupported = function () {
    return false;
  };
  var notified = false;
  var originalActuate = GameManager.prototype.actuate;
  GameManager.prototype.actuate = function () {
    originalActuate.call(this);
    if (this.won && !notified && session && parent !== window) {
      notified = true;
      parent.postMessage(
        { type: 'advent:win', version: 1, game: '2048', session: session },
        location.origin,
      );
    }
  };
  window.requestAnimationFrame(function () {
    var game = new GameManager(
      4,
      KeyboardInputManager,
      HTMLActuator,
      LocalStorageManager,
    );
    document.querySelectorAll('[data-move]').forEach(function (button) {
      button.addEventListener('click', function () {
        game.move(Number(button.dataset.move));
      });
    });
  });
})();
