import { element } from '../../src/ui/dom.js';

const labels = new Map([
  ['🐶', 'Hund'],
  ['🐱', 'Katze'],
  ['🐭', 'Maus'],
  ['🐹', 'Hamster'],
  ['🐰', 'Hase'],
  ['🦊', 'Fuchs'],
  ['🐻', 'Bär'],
  ['🐼', 'Panda'],
]);

/** Stable native buttons retain keyboard focus between flips.
 * @param {(cardId:number)=>void} onFlip */
export function createMemoryView(onFlip) {
  const grid = element('memory-grid', HTMLDivElement);
  const moves = element('moves', HTMLOutputElement);
  const matches = element('matches', HTMLOutputElement);
  const status = element('memory-status', HTMLParagraphElement);
  /** @type {Map<number, HTMLButtonElement>} */
  const buttons = new Map();
  /** @param {import('./vendor/memory.js').GameState} state @param {boolean} busy */
  function render(state, busy) {
    if (buttons.size !== state.cards.length) {
      buttons.clear();
      grid.replaceChildren();
      for (const card of state.cards) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'memory-card';
        button.addEventListener('click', () => onFlip(card.id));
        const symbol = document.createElement('span');
        symbol.setAttribute('aria-hidden', 'true');
        button.append(symbol);
        grid.append(button);
        buttons.set(card.id, button);
      }
    }
    for (const card of state.cards) {
      const button = buttons.get(card.id);
      const symbol = button?.firstElementChild;
      if (!button || !symbol) continue;
      const visible = card.flipped || card.matched;
      symbol.textContent = visible ? card.value : '✦';
      button.classList.toggle('revealed', visible);
      button.classList.toggle('matched', card.matched);
      button.setAttribute('aria-pressed', String(visible));
      button.setAttribute('aria-disabled', String(card.matched || busy));
      button.tabIndex = card.matched ? -1 : 0;
      button.setAttribute(
        'aria-label',
        visible
          ? `Karte ${card.id + 1}: ${labels.get(card.value) ?? card.value}${card.matched ? ', Paar gefunden' : ''}`
          : `Karte ${card.id + 1}, verdeckt`,
      );
    }
    moves.textContent = String(state.moves);
    matches.textContent = `${state.matches} / ${state.pairCount}`;
    status.textContent =
      state.matches === state.pairCount
        ? 'Alle Paare gefunden. Geschafft!'
        : busy
          ? 'Schau genau hin …'
          : state.moves
            ? 'Welche beiden gehören zusammen?'
            : 'Decke zwei Karten auf und finde ihre Paare.';
  }
  return { render };
}
