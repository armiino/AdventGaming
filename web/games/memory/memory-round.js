import { createGame, flipCard, checkMatch, isWin } from './vendor/memory.js';

/** @param {()=>void} callback @param {number} delay */
function scheduleCheck(callback, delay) {
  const handle = setTimeout(callback, delay);
  return () => clearTimeout(handle);
}

/** Owns round lifecycle and delayed resolution; actual rules stay in the upstream engine.
 * @param {{pairs:number,theme:string,onChange:(state:import('./vendor/memory.js').GameState,busy:boolean)=>void,
 * onWin:()=>void,schedule?:(callback:()=>void,delay:number)=>()=>void}} options */
export function createMemoryRound({
  pairs,
  theme,
  onChange,
  onWin,
  schedule = scheduleCheck,
}) {
  if (![4, 6, 8].includes(pairs) || !['emoji', 'numbers'].includes(theme))
    throw new Error('Ungültige Memory-Einstellungen.');
  let state = createGame(pairs, theme);
  let busy = false;
  let finished = false;
  let disposed = false;
  let generation = 0;
  let cancelPending = () => {};
  const render = () => onChange(structuredClone(state), busy);
  /** @param {number} cardId */
  function flip(cardId) {
    if (disposed || busy || finished) return;
    const next = flipCard(state, cardId);
    if (next === state) return;
    state = next;
    busy =
      state.cards.filter((card) => card.flipped && !card.matched).length === 2;
    render();
    if (!busy) return;
    const startedIn = generation;
    cancelPending = schedule(() => {
      if (disposed || startedIn !== generation) return;
      cancelPending = () => {};
      state = checkMatch(state);
      busy = false;
      finished = isWin(state);
      render();
      if (finished) onWin();
    }, 700);
  }
  function restart() {
    if (disposed) return;
    generation++;
    cancelPending();
    cancelPending = () => {};
    state = createGame(pairs, theme);
    busy = false;
    finished = false;
    render();
  }
  function destroy() {
    disposed = true;
    generation++;
    cancelPending();
    cancelPending = () => {};
  }
  render();
  return { flip, restart, destroy };
}
