import { createGame, flipCard, checkMatch, isWin } from './vendor/memory.js';
import { isRecord } from '../../src/contracts/validation.js';
import { isSequence as integer } from '../../src/contracts/room-validation.js';

/** Pure, synchronous duel rules. Only this authority owns the hidden deck.
 * @param {{pairs:number,theme:string}} options */
export function createMemoryDuel({ pairs, theme }) {
  if (![4, 6, 8].includes(pairs) || !['emoji', 'numbers'].includes(theme))
    throw new Error('Ungültige Memory-Einstellungen.');
  let game = createGame(pairs, theme);
  /** @type {0|1} */ let turn = 0;
  /** @type {[number,number]} */ let scores = [0, 0];
  let revision = 0;
  let round = 1;
  /** @type {'playing'|'checking'|'finished'} */ let phase = 'playing';
  /** @type {0|1|'draw'|null} */ let winner = null;
  /** Public view intentionally never contains concealed card values.
   * @returns {import('./duel-types.js').DuelView} */
  function view() {
    return {
      revision,
      round,
      pairCount: pairs,
      turn,
      scores: [...scores],
      phase,
      winner,
      moves: game.moves,
      matches: game.matches,
      cards: game.cards.map((card) => ({
        ...card,
        value: card.flipped || card.matched ? card.value : null,
      })),
    };
  }
  return {
    view,
    /** @param {0|1} player @param {import('./duel-types.js').FlipAction} action */
    flip(player, action) {
      if (
        phase !== 'playing' ||
        player !== turn ||
        action.round !== round ||
        action.revision !== revision
      )
        return false;
      const next = flipCard(game, action.cardId);
      if (next === game) return false;
      game = next;
      revision++;
      if (game.cards.filter((c) => c.flipped && !c.matched).length === 2)
        phase = 'checking';
      return true;
    },
    resolve() {
      if (phase !== 'checking') return false;
      const before = game.matches;
      game = checkMatch(game);
      revision++;
      if (game.matches > before) scores[turn]++;
      else turn = turn === 0 ? 1 : 0;
      phase = isWin(game) ? 'finished' : 'playing';
      if (phase === 'finished')
        winner =
          scores[0] === scores[1] ? 'draw' : scores[0] > scores[1] ? 0 : 1;
      return true;
    },
    restart() {
      game = createGame(pairs, theme);
      turn = 0;
      scores = [0, 0];
      phase = 'playing';
      winner = null;
      round++;
      revision++;
    },
  };
}

/** Validate snapshots crossing the network boundary before rendering.
 * @param {unknown} value @returns {value is import('./duel-types.js').DuelView} */
export function isDuelView(value) {
  if (!isRecord(value)) return false;
  if (
    !integer(value.revision) ||
    !integer(value.round) ||
    !integer(value.moves) ||
    !integer(value.matches) ||
    ![4, 6, 8].includes(Number(value.pairCount)) ||
    typeof value.pairCount !== 'number' ||
    ![0, 1].includes(Number(value.turn)) ||
    typeof value.turn !== 'number' ||
    !['playing', 'checking', 'finished'].includes(String(value.phase)) ||
    !(
      value.winner === null ||
      value.winner === 0 ||
      value.winner === 1 ||
      value.winner === 'draw'
    ) ||
    !Array.isArray(value.scores) ||
    value.scores.length !== 2 ||
    !value.scores.every(integer) ||
    value.scores[0] + value.scores[1] !== value.matches ||
    value.matches > value.pairCount ||
    !Array.isArray(value.cards) ||
    value.cards.length !== value.pairCount * 2
  )
    return false;
  return value.cards.every(
    (c, i) =>
      isRecord(c) &&
      c.id === i &&
      typeof c.flipped === 'boolean' &&
      typeof c.matched === 'boolean' &&
      (c.flipped || c.matched
        ? typeof c.value === 'string' && c.value.length <= 32
        : c.value === null),
  );
}
