import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { HttpError } from './errors.mjs';

/** @type {Record<string, string>} */
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};
/** Static assets are infrastructure; no game or LED rules belong here.
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 * @param {string} pathname @param {string} root */
export async function serveStatic(request, response, pathname, root) {
  if (!['GET', 'HEAD'].includes(request.method ?? ''))
    throw new HttpError(405, 'Methode nicht erlaubt.');
  let name;
  try {
    name = decodeURIComponent(pathname);
  } catch {
    throw new HttpError(400, 'Ungültiger Pfad.');
  }
  if (name.includes('\0')) throw new HttpError(400, 'Ungültiger Pfad.');
  let filename = path.resolve(root, `.${name}`);
  if (!filename.startsWith(root + path.sep) && filename !== root)
    throw new HttpError(403, 'Pfad nicht erlaubt.');
  try {
    if ((await stat(filename)).isDirectory())
      filename = path.join(filename, 'index.html');
    const content = await readFile(filename);
    response.writeHead(200, {
      'Content-Type':
        mime[path.extname(filename)] || 'application/octet-stream',
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    throw new HttpError(404, 'Datei nicht gefunden.');
  }
}
