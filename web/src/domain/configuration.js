import { isAdventDay } from './calendar.js';
/** Fail early when an edit breaks the relationship between independently maintained files.
 * @param {import('../contracts/types.js').Station[]} stations
 * @param {Record<string, import('../contracts/types.js').GameDefinition>} games
 * @param {import('../contracts/types.js').MapLayout} layout
 * @param {import('../contracts/types.js').HardwareConfig} hardware
 */
export function validateConfiguration(stations, games, layout, hardware) {
  if (
    stations.length !== 24 ||
    new Set(stations.map((s) => s.day)).size !== 24 ||
    stations.some((s) => !isAdventDay(s.day))
  )
    throw new Error(
      'Es müssen genau 24 unterschiedliche Adventstage existieren.',
    );
  if (
    !(layout.width > 0 && layout.height > 0) ||
    layout.points.length !== 24 ||
    new Set(layout.points.map((p) => p.day)).size !== 24
  )
    throw new Error(
      'Die Karte braucht 24 eindeutige Punkte und positive Abmessungen.',
    );
  for (const point of layout.points) {
    if (
      !isAdventDay(point.day) ||
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y) ||
      point.x < 0 ||
      point.x > layout.width ||
      point.y < 0 ||
      point.y > layout.height
    )
      throw new Error('Ein Kartenpunkt liegt außerhalb der Karte.');
  }
  for (const game of Object.values(games)) {
    if (
      !/^\/games\/[a-zA-Z0-9_/-]+\.html$/.test(game.entry) ||
      game.entry.includes('..')
    )
      throw new Error('Spiele müssen lokale HTML-Dateien unter /games/ sein.');
  }
  if (!Number.isInteger(hardware.pixelCount) || hardware.pixelCount < 1)
    throw new Error('Ungültige LED-Anzahl.');
  const used = new Set();
  for (const station of stations) {
    if (station.game && !Object.hasOwn(games, station.game))
      throw new Error(`Unbekanntes Spiel an Tag ${station.day}.`);
    if ('session' in station.options)
      throw new Error('session ist ein reservierter Spielparameter.');
    if (
      Object.values(station.options).some(
        (value) =>
          !['string', 'number', 'boolean'].includes(typeof value) ||
          (typeof value === 'number' && !Number.isFinite(value)),
      )
    )
      throw new Error('Spieloptionen müssen einfache Werte sein.');
    const pixels = hardware.gifts[station.day];
    if (!pixels?.length)
      throw new Error(`LED-Zuordnung fehlt für Tag ${station.day}.`);
    for (const pixel of pixels) {
      if (
        !Number.isInteger(pixel) ||
        pixel < 0 ||
        pixel >= hardware.pixelCount ||
        used.has(pixel)
      )
        throw new Error(
          'LED-Zuordnungen müssen eindeutig und innerhalb der Kette sein.',
        );
      used.add(pixel);
    }
  }
}
