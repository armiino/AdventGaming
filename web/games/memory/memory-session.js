import { createDuelController } from './duel-controller.js';
import { isDuelView } from './memory-duel.js';
import {
  createRoomClient,
  createPlayerToken,
  RoomError,
} from '../../src/services/room-client.js';
import { createRoomConnection } from '../../src/features/games/room-connection.js';
import { errorMessage } from '../../src/contracts/errors.js';

/** @typedef {{role:0|1,mode:'computer'|'network',opponent:string,ready:boolean,pending:boolean}} ViewContext */
/** Compose game and transport. No DOM; only host victories reach the gift adapter.
 * @param {{pairs:number,theme:string,session:string|null,
 * client?:ReturnType<typeof createRoomClient>,
 * onView:(state:import('./duel-types.js').DuelView,context:ViewContext)=>void,
 * onRoom:(code:string)=>void,onMessage:(message:string,terminal:boolean)=>void,onWin:()=>void}} options */
export function createMemorySession({
  pairs,
  theme,
  session,
  onView,
  onRoom,
  onMessage,
  onWin,
  client = createRoomClient(createPlayerToken()),
}) {
  let closing = Promise.resolve();
  let connecting = Promise.resolve();
  /** @type {ReturnType<typeof createDuelController>|null} */ let authority =
    null;
  /** @type {ReturnType<typeof createRoomConnection>|null} */ let connection =
    null;
  /** @type {import('./duel-types.js').DuelView|null} */ let latest = null;
  /** @type {0|1} */ let role = 0;
  let opponent = 'Computer',
    network = false,
    generation = 0,
    lastAction = 0;
  function refresh() {
    if (latest)
      onView(latest, {
        role,
        mode: network ? 'network' : 'computer',
        opponent,
        ready: !network || !!connection?.ready(),
        pending: !!connection?.pending(),
      });
  }
  function reset() {
    generation++;
    authority?.destroy();
    if (connection) closing = connection.close();
    authority = null;
    connection = null;
    latest = null;
    lastAction = 0;
    onMessage('', false);
  }
  /** @param {boolean} bot */
  function createAuthority(bot) {
    return createDuelController({
      pairs,
      theme,
      bot,
      onWin,
      ready: () => !network || !!connection?.ready(),
      peerSaw: (revision) => !network || !!connection?.peerSaw(revision),
      onChange(state) {
        latest = state;
        refresh();
        connection?.flush();
      },
    });
  }
  /** @param {'host'|'guest'} kind @param {string} [code] */
  async function connect(kind, code = '') {
    reset();
    network = true;
    role = kind === 'host' ? 0 : 1;
    opponent = role === 0 ? 'Gast' : 'Gastgeber';
    const attempt = generation;
    const task = connecting.then(async () => {
      await closing;
      if (attempt !== generation) return;
      try {
        if (kind === 'host' && !session)
          throw new Error(
            'Bitte Memory über die Tagesaufgabe öffnen, um einzuladen.',
          );
        const initial =
          kind === 'host'
            ? await client.create(/** @type {string} */ (session), 'memory')
            : await client.join(code.trim().toUpperCase());
        if (attempt !== generation) {
          await client.leave(initial.room).catch(() => {});
          return;
        }
        if (role === 0) authority = createAuthority(false);
        connection = createRoomConnection({
          client,
          initial,
          getPublication: () =>
            authority
              ? {
                  revision: authority.view().revision,
                  snapshot: { ...authority.view() },
                }
              : undefined,
          onState(state) {
            if (role === 0) {
              if (state.action && state.ready && state.action.id > lastAction) {
                authority?.receive(state.action.payload);
                lastAction = state.action.id;
                connection?.acknowledge(lastAction);
              }
            } else if (state.snapshot) {
              if (!isDuelView(state.snapshot))
                throw new RoomError('Ungültige Memory-Spielansicht.', 400);
              if (!latest || state.snapshot.revision >= latest.revision)
                latest = state.snapshot;
            }
            refresh();
          },
          onConnection(message, terminal) {
            onMessage(message, terminal);
            refresh();
          },
        });
        onRoom(initial.room);
        connection.start();
        refresh();
      } catch (error) {
        if (attempt === generation) onMessage(errorMessage(error), true);
      }
    });
    connecting = task;
    return task;
  }
  return {
    cpu() {
      reset();
      network = false;
      role = 0;
      opponent = 'Computer';
      authority = createAuthority(true);
    },
    host: () => connect('host'),
    /** @param {string} code */ join: (code) => connect('guest', code),
    /** @param {number} cardId */
    flip(cardId) {
      if (role === 0) authority?.flip(cardId);
      else if (latest && latest.turn === 1 && latest.phase === 'playing') {
        connection?.send({
          cardId,
          round: latest.round,
          revision: latest.revision,
        });
        refresh();
      }
    },
    restart() {
      if (role === 0 && (!network || latest?.phase === 'finished'))
        authority?.restart();
    },
    reset,
    destroy: reset,
  };
}
