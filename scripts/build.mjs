import { cp, readdir, readFile, rm, writeFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { stations } from '../web/content/stations.js';
import { games } from '../web/content/games.js';
import { mapLayout } from '../web/content/map.js';
import { hardware } from '../web/content/hardware.js';
import { validateConfiguration } from '../web/src/domain/configuration.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'web');
const dist = path.join(root, 'dist');
validateConfiguration(stations, games, mapLayout, hardware);
for (const game of Object.values(games)) {
  if (!(await stat(path.join(source, game.entry))).isFile())
    throw new Error(`Spieldatei fehlt: ${game.entry}`);
}
await rm(dist, { recursive: true, force: true });
await cp(source, dist, {
  recursive: true,
  filter: (name) =>
    !name.endsWith('.d.ts') && !path.basename(name).startsWith('.'),
});
// Future firmware can consume this generated configuration instead of duplicating day mappings.
await writeFile(
  path.join(dist, 'controller-config.json'),
  JSON.stringify(
    {
      apiVersion: 1,
      ...hardware,
      stations: stations.map(({ day, game, options }) => ({
        day,
        game,
        options,
      })),
    },
    null,
    2,
  ) + '\n',
);
let bytes = 0,
  compressed = 0,
  count = 0;
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = path.join(dir, entry.name);
    if (entry.isSymbolicLink())
      throw new Error('Der Export darf keine symbolischen Links enthalten.');
    if (entry.isDirectory()) await walk(name);
    else {
      const data = await readFile(name);
      count++;
      bytes += data.length;
      compressed += gzipSync(data).length;
    }
  }
}
await walk(dist);
console.log(
  `${count} Dateien · ${(bytes / 1024).toFixed(1)} KiB unkomprimiert · ${(compressed / 1024).toFixed(1)} KiB rechnerisch gzip`,
);
console.log(
  'dist/ enthält Browserdateien und die Controllerkonfiguration. gzip ist eine Messung, noch kein Uploadformat.',
);
if (bytes > 4 * 1024 * 1024)
  throw new Error(
    'Vorläufiges Web-Budget von 4 MiB überschritten. ESP-Partitionierung vor Erweiterung prüfen.',
  );
