/** @param {import('../../contracts/types.js').GameDefinition} game
 * @param {import('../../contracts/types.js').GameSession} session */
export function gameUrl(game, session) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(session.options)) {
    if (key !== 'session') query.set(key, String(value));
  }
  query.set('session', session.id);
  return `${game.entry}?${query}`;
}
