/** Personal text and game selection; independent of map geometry and wiring.
 * @type {import('../src/contracts/types.js').Station[]} */
const configuredStations = [
  {
    day: 1,
    title: 'Ein kleiner Anfang',
    story:
      'Jede Reise beginnt mit einem kleinen Schritt. Schiebe die Zahlen zusammen und bringe das erste Geschenk zum Leuchten. Hier entsteht später deine ganz persönliche Geschichte.',
    game: '2048',
    goal: 'Tagesziel: eine 128 bilden',
    options: { target: 128 },
  },
  {
    day: 2,
    title: 'Was zusammengehört',
    story:
      'Manche Dinge findet man erst auf den zweiten Blick. Nimm dir einen Moment, entdecke die kleinen Paare und bringe das nächste Geschenk zum Leuchten.',
    game: 'memory',
    goal: 'Tagesziel: das Memory-Duell gewinnen',
    options: { pairs: 6, theme: 'emoji' },
  },
];

/** @type {import('../src/contracts/types.js').Station[]} */
export const stations = Array.from({ length: 24 }, (_, index) => {
  const day = index + 1;
  return (
    configuredStations.find((station) => station.day === day) ?? {
      day,
      title: `Station ${day}`,
      story:
        'Diese Station wartet noch auf ihre Geschichte und ihr Spiel. Du kannst den Tag bereits auswählen — gemeinsam füllen wir den Weg nach und nach.',
      game: null,
      goal: 'Spielauswahl noch offen',
      options: {},
    }
  );
});
