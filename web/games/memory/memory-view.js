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
/** Stable native buttons retain focus and reveal only public card values.
 * @param {(cardId:number)=>void} onFlip */
export function createMemoryView(onFlip) {
  const grid = element('memory-grid', HTMLDivElement);
  /** @type {Map<number,HTMLButtonElement>} */ const buttons = new Map();
  /** @param {import('./duel-types.js').DuelView} state
   * @param {import('./memory-session.js').ViewContext} context */
  function render(state, { role, mode, opponent, ready, pending }) {
    element('board', HTMLElement).hidden = false;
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
    const playable =
      ready && !pending && state.phase === 'playing' && state.turn === role;
    for (const card of state.cards) {
      const button = buttons.get(card.id),
        symbol = button?.firstElementChild;
      if (!button || !symbol) continue;
      const visible = card.value !== null;
      symbol.textContent = card.value ?? '✦';
      button.classList.toggle('revealed', visible);
      button.classList.toggle('matched', card.matched);
      button.setAttribute('aria-pressed', String(visible));
      button.setAttribute(
        'aria-disabled',
        String(!playable || card.matched || card.flipped),
      );
      button.tabIndex = card.matched ? -1 : 0;
      button.setAttribute(
        'aria-label',
        visible
          ? `Karte ${card.id + 1}: ${labels.get(card.value ?? '') ?? card.value}${card.matched ? ', Paar gefunden' : ''}`
          : `Karte ${card.id + 1}, verdeckt`,
      );
    }
    element('your-score', HTMLOutputElement).textContent = String(
      state.scores[role],
    );
    element('opponent-score', HTMLOutputElement).textContent = String(
      state.scores[role === 0 ? 1 : 0],
    );
    element('opponent-label', HTMLSpanElement).textContent = opponent;
    element('matches', HTMLOutputElement).textContent =
      `${state.matches} / ${state.pairCount}`;
    const finished = state.phase === 'finished';
    element('memory-status', HTMLParagraphElement).textContent = finished
      ? state.winner === 'draw'
        ? 'Unentschieden! Bereit für eine neue Runde?'
        : state.winner === role
          ? 'Du gewinnst! Alle Paare sind gefunden.'
          : `${opponent} gewinnt diese Runde. Versuch es noch einmal!`
      : !ready
        ? 'Die Runde wartet auf die Verbindung.'
        : pending
          ? 'Dein Zug wird übertragen …'
          : state.phase === 'checking'
            ? 'Schau genau hin …'
            : state.turn === role
              ? 'Du bist dran. Decke zwei Karten auf.'
              : `${opponent} ist dran.`;
    const restart = element('restart', HTMLButtonElement);
    restart.hidden = role === 1;
    restart.disabled = !ready || (!finished && mode === 'network');
    element('rematch-note', HTMLParagraphElement).hidden = !(
      finished && role === 1
    );
  }
  return { render };
}
