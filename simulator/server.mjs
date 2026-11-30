import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { createRoomService } from './application/room-service.mjs';
import { handleRooms } from './http/room-handler.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import { createSimulator } from './controller.mjs';
import { handleApi } from './http/api-handler.mjs';
import { serveStatic } from './http/static-files.mjs';
import { errorResponse, sendJson } from './http/errors.mjs';

const base = fileURLToPath(new URL('../', import.meta.url));
const csp =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'";

/** Compose HTTP infrastructure with an application service; tests can supply another instance.
 * @param {string} root
 * @param {ReturnType<typeof createSimulator>} controller */
export function createServer(
  root = path.join(base, 'web'),
  controller = createSimulator(),
) {
  const directory = path.resolve(root);
  const rooms = createRoomService({
    createCode: () => randomUUID().slice(0, 8).toUpperCase(),
    isSessionCurrent: controller.isSessionCurrent,
  });
  return http.createServer(async (request, response) => {
    response.setHeader('Content-Security-Policy', csp);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Cache-Control', 'no-store');
    try {
      const { pathname } = new URL(request.url ?? '/', 'http://localhost');
      if (await handleRooms(request, response, pathname, rooms)) return;
      if (await handleApi(request, response, pathname, controller)) return;
      await serveStatic(request, response, pathname, directory);
    } catch (error) {
      const result = errorResponse(error);
      sendJson(response, result.status, result.body);
    }
  });
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const lan = process.argv.includes('--lan');
  const port = Number(process.env.PORT || 4173);
  const server = createServer(
    path.join(base, process.argv.includes('--dist') ? 'dist' : 'web'),
  );
  server.listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
    console.log(
      `Adventsreise · ESP-Simulation\nLocal: http://localhost:${port}`,
    );
    if (lan)
      for (const entries of Object.values(networkInterfaces()))
        for (const entry of entries || []) {
          if (entry.family === 'IPv4' && !entry.internal)
            console.log(
              `Handy im selben WLAN: http://${entry.address}:${port}`,
            );
        }
  });
  server.on('error', (error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
