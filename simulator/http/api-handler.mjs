import { HttpError, sendJson } from './errors.mjs';

/** @param {import('node:http').IncomingMessage} request @returns {Promise<unknown>} */
async function readJson(request) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json')
    throw new HttpError(415, 'JSON erforderlich.');
  let bytes = 0;
  const chunks = [];
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 2048) throw new HttpError(413, 'Anfrage zu groß.');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    throw new HttpError(400, 'Ungültiges JSON.');
  }
}

/** HTTP adapter: translate requests to application operations, never decide gift mappings here.
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 * @param {string} pathname
 * @param {ReturnType<typeof import('../application/controller-service.mjs').createControllerService>} controller
 * @returns {Promise<boolean>}
 */
export async function handleApi(request, response, pathname, controller) {
  if (!pathname.startsWith('/api/')) return false;
  if (request.method === 'GET' && pathname === '/api/state') {
    sendJson(response, 200, controller.state());
    return true;
  }
  if (request.method !== 'POST')
    throw new HttpError(405, 'Methode nicht erlaubt.');
  if (
    request.headers.origin &&
    request.headers.origin !== `http://${request.headers.host}`
  )
    throw new HttpError(403, 'Fremde Herkunft abgelehnt.');
  /** @type {Map<string, (body:unknown) => import('../../web/src/contracts/types.js').LightState | import('../../web/src/contracts/types.js').GameSession>} */
  const routes = new Map();
  routes.set('/api/lights', controller.lights);
  routes.set('/api/game/start', controller.start);
  routes.set('/api/game/win', controller.win);
  routes.set('/api/game/cancel', controller.cancel);
  const operation = routes.get(pathname);
  if (!operation) throw new HttpError(404, 'Schnittstelle nicht gefunden.');
  const body = await readJson(request);
  sendJson(response, 200, operation(body));
  return true;
}
