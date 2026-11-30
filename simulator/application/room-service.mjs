import { ApplicationError } from './errors.mjs';
import { isRecord } from '../../web/src/contracts/validation.js';
import {
  isSequence,
  isRoomAction,
} from '../../web/src/contracts/room-validation.js';

const ONLINE_MS = 4000;
const EXPIRE_MS = 90000;
const fail = (/** @type {string} */ message) => {
  throw new ApplicationError('UNAVAILABLE', message);
};
/** Small game-agnostic relay: no deck, rules, winner or LED knowledge.
 * @param {{now?:()=>number,createCode:()=>string,isSessionCurrent:(session:string,game:string)=>boolean}} dependencies */
export function createRoomService({
  now = Date.now,
  createCode,
  isSessionCurrent,
}) {
  /** @typedef {{code:string,session:string,game:string,host:string,guest:string|null,
  hostSeen:number,guestSeenAt:number,guestRevision:number,revision:number,snapshot:Record<string,unknown>|null,
  received:number,processed:number,action:import('../../web/src/contracts/rooms.js').RoomAction|null}} Room */
  /** @type {Map<string,Room>} */ const rooms = new Map();
  function prune() {
    for (const [code, room] of rooms)
      if (
        now() - room.hostSeen > EXPIRE_MS ||
        !isSessionCurrent(room.session, room.game)
      )
        rooms.delete(code);
  }
  /** @param {unknown} body @returns {Record<string,unknown> & {token:string}} */
  function input(body) {
    if (
      !isRecord(body) ||
      typeof body.token !== 'string' ||
      !/^[a-f0-9]{32}$/.test(body.token)
    )
      throw new ApplicationError('INVALID_INPUT', 'Ungültige Raum-Anfrage.');
    prune();
    return /** @type {Record<string,unknown> & {token:string}} */ (body);
  }
  /** @param {Record<string,unknown>} body */
  function find(body) {
    const room =
      typeof body.room === 'string' ? rooms.get(body.room) : undefined;
    if (!room)
      throw new ApplicationError(
        'STALE_SESSION',
        'Die gemeinsame Runde ist beendet oder abgelaufen. Bitte neu einladen.',
      );
    return room;
  }
  /** @param {Room} room */
  const ready = (room) =>
    !!room.guest &&
    now() - room.hostSeen < ONLINE_MS &&
    now() - room.guestSeenAt < ONLINE_MS;
  /** @param {Room} room @param {0|1} role @returns {import('../../web/src/contracts/rooms.js').RoomState} */
  function view(room, role) {
    return structuredClone({
      room: room.code,
      role,
      ready: ready(room),
      joined: !!room.guest,
      revision: room.revision,
      snapshot: room.snapshot,
      action: role === 0 ? room.action : null,
      receivedAction: room.received,
      processedAction: room.processed,
      guestSeen: room.guestRevision,
    });
  }
  return {
    /** @param {unknown} body */
    create(body) {
      const data = input(body);
      if (
        typeof data.session !== 'string' ||
        typeof data.game !== 'string' ||
        !isSessionCurrent(data.session, data.game)
      )
        fail('Bitte die Tagesaufgabe neu starten.');
      for (const room of rooms.values())
        if (room.session === data.session) {
          if (room.host === data.token) {
            room.hostSeen = now();
            return view(room, 0);
          }
          fail('Für diese Tagesaufgabe gibt es bereits eine Einladung.');
        }
      if (rooms.size >= 4) fail('Alle Räume sind belegt.');
      let code = createCode();
      for (let attempt = 0; rooms.has(code) && attempt < 8; attempt++)
        code = createCode();
      if (rooms.has(code) || !/^[A-F0-9]{8}$/.test(code))
        fail('Einladung konnte nicht erstellt werden.');
      const room = {
        code,
        session: String(data.session),
        game: String(data.game),
        host: data.token,
        guest: null,
        hostSeen: now(),
        guestSeenAt: 0,
        guestRevision: 0,
        revision: -1,
        snapshot: null,
        received: 0,
        processed: 0,
        action: null,
      };
      rooms.set(code, room);
      return view(room, 0);
    },
    /** @param {unknown} body */
    join(body) {
      const data = input(body),
        room = find(data);
      if (data.token === room.host)
        fail('Die Einladung auf dem zweiten Handy öffnen.');
      if (room.guest && room.guest !== data.token)
        fail('Diese Runde hat bereits zwei Personen.');
      room.guest = data.token;
      room.guestSeenAt = now();
      return view(room, 1);
    },
    /** @param {unknown} body */
    sync(body) {
      const data = input(body),
        room = find(data);
      const role =
        data.token === room.host ? 0 : data.token === room.guest ? 1 : null;
      if (role === null) fail('Zugriff auf diese Runde nicht erlaubt.');
      if (!isSequence(data.seenRevision))
        throw new ApplicationError('INVALID_INPUT', 'Ungültiger Spielstand.');
      if (role === 0) {
        if (data.action !== undefined) fail('Nur der Gast sendet Fernzüge.');
        if (data.publish !== undefined) {
          if (
            !isRecord(data.publish) ||
            !isSequence(data.publish.revision) ||
            !isRecord(data.publish.snapshot) ||
            JSON.stringify(data.publish.snapshot).length > 10000
          )
            throw new ApplicationError(
              'INVALID_INPUT',
              'Ungültige Spielansicht.',
            );
          if (data.publish.revision > room.revision) {
            room.revision = data.publish.revision;
            room.snapshot = structuredClone(data.publish.snapshot);
          }
        }
        if (data.ack !== undefined) {
          if (!isSequence(data.ack) || data.ack > room.received)
            throw new ApplicationError(
              'INVALID_INPUT',
              'Ungültige Zugbestätigung.',
            );
          room.processed = Math.max(room.processed, data.ack);
          if (room.action && room.action.id <= room.processed)
            room.action = null;
        }
        room.hostSeen = now();
      } else {
        if (data.publish !== undefined || data.ack !== undefined)
          fail('Nur die einladende Person bestätigt den Spielstand.');
        room.guestSeenAt = now();
        room.guestRevision = Math.max(
          room.guestRevision,
          Math.min(data.seenRevision, Math.max(0, room.revision)),
        );
        if (data.action !== undefined) {
          if (
            !isRoomAction(data.action) ||
            JSON.stringify(data.action.payload).length > 512
          )
            throw new ApplicationError('INVALID_INPUT', 'Ungültiger Spielzug.');
          if (data.action.id > room.received) {
            if (data.action.id !== room.received + 1 || room.action)
              fail('Bitte den vorherigen Zug abwarten.');
            room.action = structuredClone(data.action);
            room.received = data.action.id;
          }
        }
      }
      return view(room, /** @type {0|1} */ (role));
    },
    /** @param {unknown} body */
    leave(body) {
      const data = input(body),
        room = find(data);
      if (data.token !== room.host && data.token !== room.guest)
        fail('Zugriff nicht erlaubt.');
      rooms.delete(room.code);
      return { closed: true };
    },
  };
}
