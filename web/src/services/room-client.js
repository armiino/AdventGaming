import { isRoomState } from '../contracts/room-validation.js';
import { isRecord } from '../contracts/validation.js';
export class RoomError extends Error {
  /** @param {string} message @param {number} status */
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
/** getRandomValues works on local HTTP too, unlike randomUUID on some browsers. */
export function createPlayerToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('');
}
/** @param {string} token @param {typeof fetch} [fetcher] */
export function createRoomClient(token, fetcher = fetch) {
  /** @param {string} operation @param {Record<string,unknown>} body @param {boolean} [keepalive] */
  async function request(operation, body, keepalive = false) {
    const response = await fetcher(`/api/rooms/${operation}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, token }),
      signal: AbortSignal.timeout(5000),
      keepalive,
    });
    const data = await response.json();
    if (!response.ok)
      throw new RoomError(
        isRecord(data) && typeof data.error === 'string'
          ? data.error
          : 'Raum-Verbindung fehlgeschlagen.',
        response.status,
      );
    return data;
  }
  /** @param {string} operation @param {Record<string,unknown>} body */
  async function stateRequest(operation, body) {
    const data = await request(operation, body);
    if (!isRoomState(data))
      throw new RoomError('Ungültige Antwort der Raumverwaltung.', 400);
    return data;
  }
  return {
    /** @param {string} session @param {string} game */
    create: (session, game) => stateRequest('create', { session, game }),
    /** @param {string} room */
    join: (room) => stateRequest('join', { room }),
    /** @param {string} room @param {Record<string,unknown>} body */
    sync: (room, body) => stateRequest('sync', { room, ...body }),
    /** @param {string} room */
    leave: (room) => request('leave', { room }, true),
  };
}
