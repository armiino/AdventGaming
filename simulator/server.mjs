import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import { ApiError, createSimulator } from './controller.mjs';

const base = fileURLToPath(new URL('../', import.meta.url));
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
const csp =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'";

export function createServer(root = path.join(base, 'web')) {
  const simulator = createSimulator();
  return http.createServer(async (req, res) => {
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    const json = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    };
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        if (req.method === 'GET' && url.pathname === '/api/state')
          return json(200, simulator.state());
        if (req.method !== 'POST')
          throw new ApiError(405, 'Methode nicht erlaubt.');
        if (
          req.headers.origin &&
          req.headers.origin !== `http://${req.headers.host}`
        )
          throw new ApiError(403, 'Fremde Herkunft abgelehnt.');
        if (req.headers['content-type']?.split(';')[0] !== 'application/json')
          throw new ApiError(415, 'JSON erforderlich.');
        const routes = {
          '/api/lights': 'lights',
          '/api/game/start': 'start',
          '/api/game/win': 'win',
          '/api/game/cancel': 'cancel',
        };
        if (!routes[url.pathname])
          throw new ApiError(404, 'Schnittstelle nicht gefunden.');
        let bytes = 0;
        const chunks = [];
        for await (const chunk of req) {
          bytes += chunk.length;
          if (bytes > 2048) throw new ApiError(413, 'Anfrage zu groß.');
          chunks.push(chunk);
        }
        let body;
        try {
          body = JSON.parse(Buffer.concat(chunks).toString());
        } catch {
          throw new ApiError(400, 'Ungültiges JSON.');
        }
        return json(200, simulator[routes[url.pathname]](body));
      }
      if (!['GET', 'HEAD'].includes(req.method))
        throw new ApiError(405, 'Methode nicht erlaubt.');
      let name;
      try {
        name = decodeURIComponent(url.pathname);
      } catch {
        throw new ApiError(400, 'Ungültiger Pfad.');
      }
      if (name.includes('\0')) throw new ApiError(400, 'Ungültiger Pfad.');
      let filename = path.resolve(root, `.${name}`);
      if (!filename.startsWith(root + path.sep) && filename !== root)
        throw new ApiError(403, 'Pfad nicht erlaubt.');
      try {
        if ((await stat(filename)).isDirectory())
          filename = path.join(filename, 'index.html');
        const content = await readFile(filename);
        res.writeHead(200, {
          'Content-Type':
            mime[path.extname(filename)] || 'application/octet-stream',
        });
        res.end(req.method === 'HEAD' ? undefined : content);
      } catch {
        throw new ApiError(404, 'Datei nicht gefunden.');
      }
    } catch (error) {
      json(error instanceof ApiError ? error.status : 500, {
        error: error instanceof ApiError ? error.message : 'Interner Fehler.',
      });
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
