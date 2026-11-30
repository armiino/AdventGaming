import { RoomError } from '../../services/room-client.js';
import { errorMessage } from '../../contracts/errors.js';
/** Serial transport with idempotent commands and acknowledgements, independent of any game.
 * @param {{client:ReturnType<typeof import('../../services/room-client.js').createRoomClient>,
 * initial:import('../../contracts/rooms.js').RoomState,
 * getPublication:()=>{revision:number,snapshot:Record<string,unknown>}|undefined,
 * onState:(state:import('../../contracts/rooms.js').RoomState)=>void,
 * onConnection:(message:string,terminal:boolean)=>void,
 * now?:()=>number, schedule?:(task:()=>void,delay:number)=>()=>void}} options */
export function createRoomConnection({
  client,
  initial,
  getPublication,
  onState,
  onConnection,
  now = Date.now,
  schedule = (task, delay) => {
    const handle = setTimeout(task, delay);
    return () => clearTimeout(handle);
  },
}) {
  let state = initial,
    seenRevision = 0,
    ack = 0,
    nextAction = initial.receivedAction;
  /** @type {import('../../contracts/rooms.js').RoomAction|undefined} */ let pending;
  let stopped = false,
    running = false,
    kick = false,
    lastResponse = 0,
    connected = false;
  let cancelTimer = () => {};
  /** @type {Promise<void>|null} */ let closing = null;
  function ready() {
    return !stopped && connected && state.ready && now() - lastResponse < 4000;
  }
  async function poll() {
    if (stopped) return;
    if (running) {
      kick = true;
      return;
    }
    running = true;
    cancelTimer();
    try {
      const publication = state.role === 0 ? getPublication() : undefined;
      const next = await client.sync(state.room, {
        seenRevision,
        ...(state.role === 0
          ? {
              ack,
              ...(publication && publication.revision > state.revision
                ? { publish: publication }
                : {}),
            }
          : pending
            ? { action: pending }
            : {}),
      });
      if (stopped) return;
      state = next;
      connected = true;
      lastResponse = now();
      if (pending && state.processedAction >= pending.id) pending = undefined;
      onState(state);
      seenRevision = Math.max(0, state.revision);
      onConnection(
        state.ready
          ? ''
          : state.joined
            ? 'Verbindung pausiert. Beide Seiten geöffnet lassen.'
            : 'Warte auf die zweite Person …',
        false,
      );
    } catch (error) {
      if (stopped) return;
      connected = false;
      const terminal =
        error instanceof RoomError && [400, 403, 409].includes(error.status);
      if (terminal) stopped = true;
      onConnection(
        terminal
          ? errorMessage(error)
          : 'Verbindung unterbrochen. Wir versuchen es erneut …',
        terminal,
      );
    } finally {
      running = false;
      if (!stopped) {
        const delay = kick ? 0 : connected ? 400 : 1200;
        kick = false;
        cancelTimer = schedule(() => void poll(), delay);
      }
    }
  }
  return {
    start: () => void poll(),
    ready,
    pending: () => !!pending,
    /** The peer must have displayed a snapshot before the host hides cards or reports victory.
     * @param {number} revision */
    peerSaw: (revision) => ready() && state.guestSeen >= revision,
    /** @param {number} id */
    acknowledge(id) {
      ack = Math.max(ack, id);
    },
    /** @param {Record<string,unknown>} payload */
    send(payload) {
      if (!ready() || pending || state.role !== 1) return false;
      pending = { id: ++nextAction, payload };
      void poll();
      return true;
    },
    flush: () => void poll(),
    close() {
      stopped = true;
      cancelTimer();
      closing ??= client.leave(state.room).then(
        () => {},
        () => {},
      );
      return closing;
    },
  };
}
