/** Personal text and game selection; independent of map geometry and wiring.
 * @type {import('../src/contracts/types.js').Station[]} */
export const stations = Array.from(
  { length: 24 },
  /** @returns {import('../src/contracts/types.js').Station} */ (_, index) => ({
    day: index + 1,
    title: index === 0 ? 'Ein kleiner Anfang' : `Station ${index + 1}`,
    story:
      index === 0
        ? 'Jede Reise beginnt mit einem kleinen Schritt. Schiebe die Zahlen zusammen und bringe das erste Geschenk zum Leuchten. Hier entsteht später deine ganz persönliche Geschichte.'
        : 'Diese Station wartet noch auf ihre Geschichte und ihr Spiel. Du kannst den Tag bereits auswählen — gemeinsam füllen wir den Weg nach und nach.',
    game: index === 0 ? '2048' : null,
    goal:
      index === 0 ? 'Tagesziel: eine 128 bilden' : 'Spielauswahl noch offen',
    options: index === 0 ? { target: 128 } : {},
  }),
);
