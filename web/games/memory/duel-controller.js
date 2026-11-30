import { createMemoryDuel } from './memory-duel.js';
import { createMemoryBot } from './memory-bot.js';
import { isRecord } from '../../src/contracts/validation.js';
import { isSequence } from '../../src/contracts/room-validation.js';
/** Runs a local authoritative match; bot and remote player share the same rules.
 * @param {{pairs:number,theme:string,bot:boolean,onChange:(view:import('./duel-types.js').DuelView)=>void,
 * onWin:()=>void,ready?:()=>boolean,peerSaw?:(revision:number)=>boolean,
 * now?:()=>number,random?:()=>number,schedule?:(task:()=>void,delay:number)=>()=>void}} options */
export function createDuelController({
  pairs,
  theme,
  bot,
  onChange,
  onWin,
  ready = () => true,
  peerSaw = () => true,
  now = Date.now,
  random = Math.random,
  schedule = (task, delay) => {
    const h = setTimeout(task, delay);
    return () => clearTimeout(h);
  },
}) {
  const duel = createMemoryDuel({ pairs, theme });
  const opponent = createMemoryBot({ random });
  let stopped = false,
    won = false,
    deadline = 0,
    scheduledRevision = -1;
  let cancelTimer = () => {};
  function changed() {
    const state = duel.view();
    opponent.observe(state);
    deadline = 0;
    onChange(state);
  }
  function tick() {
    if (stopped) return;
    const state = duel.view();
    if (!ready()) {
      deadline = 0;
    } else if (state.phase === 'finished') {
      if (state.winner === 0 && !won && peerSaw(state.revision)) {
        won = true;
        onWin();
      }
    } else if (
      (state.phase === 'checking' && peerSaw(state.revision)) ||
      (bot && state.turn === 1 && state.phase === 'playing')
    ) {
      if (!deadline || scheduledRevision !== state.revision) {
        scheduledRevision = state.revision;
        deadline = now() + (state.phase === 'checking' ? 1100 : 700);
      }
      if (now() >= deadline) {
        if (state.phase === 'checking') duel.resolve();
        else {
          const cardId = opponent.choose(state);
          if (cardId !== null)
            duel.flip(1, {
              cardId,
              revision: state.revision,
              round: state.round,
            });
        }
        changed();
      }
    } else deadline = 0;
    cancelTimer = schedule(tick, 100);
  }
  changed();
  cancelTimer = schedule(tick, 100);
  return {
    view: duel.view,
    /** @param {number} cardId */
    flip(cardId) {
      if (stopped || !ready()) return;
      const state = duel.view();
      if (
        duel.flip(0, { cardId, revision: state.revision, round: state.round })
      )
        changed();
    },
    /** @param {unknown} action */
    receive(action) {
      if (
        stopped ||
        bot ||
        !ready() ||
        !isRecord(action) ||
        !isSequence(action.cardId) ||
        !isSequence(action.revision) ||
        !isSequence(action.round)
      )
        return false;
      const accepted = duel.flip(1, {
        cardId: action.cardId,
        revision: action.revision,
        round: action.round,
      });
      if (accepted) changed();
      return accepted;
    },
    restart() {
      if (stopped || !ready()) return;
      duel.restart();
      changed();
    },
    destroy() {
      stopped = true;
      cancelTimer();
    },
  };
}
