import { HttpError, sendJson } from './errors.mjs';
import { readJson } from './read-json.mjs';
/** @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response @param {string} pathname
 * @param {ReturnType<typeof import('../application/room-service.mjs').createRoomService>} rooms */
export async function handleRooms(request, response, pathname, rooms) {
  if (!pathname.startsWith('/api/rooms/')) return false;
  if (request.method !== 'POST')
    throw new HttpError(405, 'Methode nicht erlaubt.');
  if (
    request.headers.origin &&
    request.headers.origin !== `http://${request.headers.host}`
  )
    throw new HttpError(403, 'Fremde Herkunft abgelehnt.');
  /** @type {Record<string,(body:unknown)=>unknown>} */
  const operations = {
    create: rooms.create,
    join: rooms.join,
    sync: rooms.sync,
    leave: rooms.leave,
  };
  const name = pathname.slice('/api/rooms/'.length);
  const operation = Object.hasOwn(operations, name)
    ? operations[name]
    : undefined;
  if (!operation) throw new HttpError(404, 'Schnittstelle nicht gefunden.');
  sendJson(response, 200, operation(await readJson(request, 16384)));
  return true;
}
