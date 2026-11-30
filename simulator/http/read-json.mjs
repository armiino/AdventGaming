import { HttpError } from './errors.mjs';
/** @param {import('node:http').IncomingMessage} request @param {number} [limit] @returns {Promise<unknown>} */
export async function readJson(request, limit = 2048) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json')
    throw new HttpError(415, 'JSON erforderlich.');
  let bytes = 0;
  const chunks = [];
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > limit) throw new HttpError(413, 'Anfrage zu groß.');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    throw new HttpError(400, 'Ungültiges JSON.');
  }
}
