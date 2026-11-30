import { element } from '../../src/ui/dom.js';
import { errorMessage } from '../../src/contracts/errors.js';
import { createMemoryRound } from './memory-round.js';
import { createMemoryView } from './memory-view.js';
import { readOptions, createWinReporter } from './integration.js';

function startMemory() {
  const params = new URLSearchParams(location.search);
  const options = readOptions(params);
  const reportWin = createWinReporter(params.get('session'), (message) => {
    if (parent !== window) parent.postMessage(message, location.origin);
  });
  const view = createMemoryView((cardId) => round.flip(cardId));
  const round = createMemoryRound({
    ...options,
    onChange: view.render,
    onWin: reportWin,
  });
  element('memory-goal', HTMLParagraphElement).textContent =
    `Finde alle ${options.pairs} Paare. Du hast so viele Versuche, wie du möchtest.`;
  element('restart', HTMLButtonElement).addEventListener(
    'click',
    round.restart,
  );
  window.addEventListener('pagehide', round.destroy, { once: true });
}
try {
  startMemory();
} catch (error) {
  element('memory-status', HTMLParagraphElement).textContent =
    errorMessage(error);
}
