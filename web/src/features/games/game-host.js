import { element } from '../../ui/dom.js';
import { validWin } from '../../contracts/validation.js';
import { gameUrl } from './game-url.js';
import { createGameSession } from './game-session.js';
/** @param {import('../../contracts/types.js').Controller} controller
 * @param {Record<string,import('../../contracts/types.js').GameDefinition>} games
 * @param {{onLights:(state:import('../../contracts/types.js').LightState)=>void,onError:(message:string)=>void,onBusy:(busy:boolean)=>void}} callbacks */
export function createGameHost(controller, games, callbacks) {
  const dialog = element('game-dialog', HTMLDialogElement);
  const slot = element('game-slot', HTMLDivElement);
  const result = element('win-panel', HTMLDivElement);
  const retry = element('retry-win', HTMLButtonElement);
  const message = element('win-text', HTMLParagraphElement);
  /** @type {HTMLIFrameElement|null} */
  let frame = null;
  const showResult = () => {
    slot.hidden = true;
    result.hidden = false;
  };
  const round = createGameSession(controller, {
    onStart(session) {
      const game = games[session.game];
      if (!game)
        throw new Error('Dieses Spiel ist im Browser nicht vorhanden.');
      element('game-title', HTMLHeadingElement).textContent =
        `${game.title} · Tag ${session.day}`;
      frame = document.createElement('iframe');
      frame.title = `${game.title} – Tagesaufgabe`;
      frame.src = gameUrl(game, session);
      slot.replaceChildren(frame);
      slot.hidden = false;
      result.hidden = true;
      retry.hidden = true;
      dialog.showModal();
    },
    onWin(session, state) {
      callbacks.onLights(state);
      message.textContent = state.simulated
        ? `Geschafft! Geschenk ${session.day} leuchtet jetzt in der Vorschau. Am echten Baum übernimmt später der ESP diesen Schritt.`
        : `Geschafft! Geschenk ${session.day} leuchtet jetzt am Baum.`;
      retry.hidden = true;
      showResult();
    },
    onWinError(error) {
      message.textContent = `Rätsel gelöst. Die Lichtmeldung konnte noch nicht übertragen werden: ${error}`;
      retry.hidden = false;
      showResult();
    },
    onError: callbacks.onError,
    onBusy: callbacks.onBusy,
    onClose() {
      frame = null;
      slot.replaceChildren();
      if (dialog.open) dialog.close();
    },
  });
  window.addEventListener('message', (event) => {
    if (validWin(event, frame?.contentWindow, location.origin, round.current()))
      void round.reportWin();
  });
  for (const id of ['close-game', 'back-map'])
    element(id, HTMLButtonElement).addEventListener('click', () => {
      void round.close();
    });
  retry.addEventListener('click', () => {
    retry.hidden = true;
    void round.retryWin();
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    void round.close();
  });
  return { start: round.start };
}
