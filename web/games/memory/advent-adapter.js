import { element } from '../../src/ui/dom.js';
import { errorMessage } from '../../src/contracts/errors.js';
import { createMemoryView } from './memory-view.js';
import { createMemorySession } from './memory-session.js';
import { readOptions, createWinReporter } from './integration.js';

function startMemory() {
  const params = new URLSearchParams(location.search),
    options = readOptions(params);
  const setup = element('setup', HTMLElement),
    board = element('board', HTMLElement),
    invitation = element('invitation', HTMLElement);
  const modeBack = element('change-mode', HTMLButtonElement),
    message = element('connection-status', HTMLParagraphElement);
  let invitationCollapsed = false;
  const view = createMemoryView((cardId) => session.flip(cardId));
  const reportWin = createWinReporter(params.get('session'), (data) => {
    if (parent !== window) parent.postMessage(data, location.origin);
  });
  const session = createMemorySession({
    ...options,
    session: params.get('session'),
    onWin: reportWin,
    onView(state, context) {
      view.render(state, context);
      if (context.ready && context.mode === 'network' && !invitationCollapsed) {
        element('invite-details', HTMLDetailsElement).open = false;
        invitationCollapsed = true;
      }
    },
    onMessage(text, terminal) {
      message.textContent = text;
      if (terminal) modeBack.hidden = false;
    },
    onRoom(code) {
      invitation.hidden = false;
      element('invite-details', HTMLDetailsElement).open = true;
      element('room-code', HTMLElement).textContent = code;
      const url = new URL(location.href);
      url.search = new URLSearchParams({ room: code }).toString();
      url.hash = '';
      element('invite-link', HTMLInputElement).value = url.href;
      element('lan-note', HTMLParagraphElement).textContent = [
        'localhost',
        '127.0.0.1',
      ].includes(location.hostname)
        ? 'Dieser Link funktioniert nur auf diesem Rechner. Öffne die Reise über die Netzwerkadresse, bevor du jemanden einlädst.'
        : 'Beide Handys müssen im selben WLAN sein. Einladung auf dem zweiten Handy öffnen und beide Seiten geöffnet lassen.';
    },
  });
  function begin() {
    invitationCollapsed = false;
    setup.hidden = true;
    board.hidden = true;
    invitation.hidden = true;
    modeBack.hidden = false;
  }
  element('cpu-mode', HTMLButtonElement).addEventListener('click', () => {
    begin();
    session.cpu();
  });
  element('host-mode', HTMLButtonElement).addEventListener('click', () => {
    begin();
    void session.host();
  });
  element('join-form', HTMLFormElement).addEventListener('submit', (event) => {
    event.preventDefault();
    const code = element('join-code', HTMLInputElement).value.trim();
    if (!code) return;
    begin();
    void session.join(code);
  });
  modeBack.addEventListener('click', () => {
    session.reset();
    setup.hidden = false;
    board.hidden = true;
    invitation.hidden = true;
    modeBack.hidden = true;
  });
  element('restart', HTMLButtonElement).addEventListener(
    'click',
    session.restart,
  );
  element('invite-link', HTMLInputElement).addEventListener(
    'click',
    (event) => {
      if (event.target instanceof HTMLInputElement) event.target.select();
    },
  );
  element('memory-goal', HTMLParagraphElement).textContent =
    `${options.pairs} Paare. Wer mehr findet, gewinnt. Bei einem Treffer bleibst du dran.`;
  window.addEventListener('pagehide', session.destroy, { once: true });
  const room = params.get('room');
  if (room) {
    element('join-code', HTMLInputElement).value = room;
    begin();
    void session.join(room);
  }
  if (!params.get('session'))
    element('host-mode', HTMLButtonElement).hidden = true;
}
try {
  startMemory();
} catch (error) {
  element('connection-status', HTMLParagraphElement).textContent =
    errorMessage(error);
}
