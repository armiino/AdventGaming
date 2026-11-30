import { errorMessage } from '../../contracts/errors.js';
/** Owns asynchronous round lifecycle without depending on the DOM.
 * @param {import('../../contracts/types.js').Controller} controller
 * @param {{onStart:(session:import('../../contracts/types.js').GameSession)=>void,
 * onWin:(session:import('../../contracts/types.js').GameSession,state:import('../../contracts/types.js').LightState)=>void,
 * onWinError:(message:string)=>void,onError:(message:string)=>void,onBusy:(busy:boolean)=>void,onClose:()=>void}} hooks */
export function createGameSession(controller, hooks) {
  /** @type {{session:import('../../contracts/types.js').GameSession,reported:boolean,sending:boolean,confirmed:boolean}|null} */
  let active = null;
  let starting = false;
  let generation = 0;
  /** @param {import('../../contracts/types.js').GameSession} session */
  const cancel = (session) =>
    controller
      .cancel(session)
      .catch((error) => hooks.onError(errorMessage(error)));
  async function submitWin() {
    const round = active;
    if (!round || !round.reported || round.sending || round.confirmed) return;
    round.sending = true;
    try {
      const state = await controller.win(round.session);
      if (active !== round) return;
      round.confirmed = true;
      hooks.onWin(round.session, state);
    } catch (error) {
      if (active === round) hooks.onWinError(errorMessage(error));
    } finally {
      round.sending = false;
    }
  }
  return {
    current: () => active?.session ?? null,
    /** @param {number} day */
    async start(day) {
      if (starting || active) return;
      starting = true;
      const requestedGeneration = generation;
      hooks.onBusy(true);
      try {
        const session = await controller.start(day);
        if (generation !== requestedGeneration) {
          await cancel(session);
          return;
        }
        active = { session, reported: false, sending: false, confirmed: false };
        try {
          hooks.onStart(session);
        } catch (error) {
          active = null;
          hooks.onClose();
          await cancel(session);
          throw error;
        }
      } catch (error) {
        if (generation === requestedGeneration)
          hooks.onError(errorMessage(error));
      } finally {
        starting = false;
        hooks.onBusy(false);
      }
    },
    reportWin() {
      if (active) active.reported = true;
      return submitWin();
    },
    retryWin: submitWin,
    async close() {
      generation++;
      const previous = active;
      active = null;
      hooks.onClose();
      if (previous) await cancel(previous.session);
    },
  };
}
