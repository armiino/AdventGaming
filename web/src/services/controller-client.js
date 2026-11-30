import {
  isGameSession,
  isLightState,
  isRecord,
} from '../contracts/validation.js';
/** @param {typeof fetch} fetcher @returns {import('../contracts/types.js').Controller} */
export function createControllerClient(fetcher = fetch) {
  /** @template T @param {string} route @param {(data:unknown) => data is T} validate @param {unknown} [body] @returns {Promise<T>} */
  async function request(route, validate, body) {
    const response = await fetcher(`/api/${route}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(
        isRecord(data) && typeof data.error === 'string'
          ? data.error
          : 'Verbindung fehlgeschlagen.',
      );
    if (!validate(data))
      throw new Error('Der Controller hat eine unerwartete Antwort geliefert.');
    return data;
  }
  return {
    state: () => request('state', isLightState),
    lights: (settings) => request('lights', isLightState, settings),
    start: (day) => request('game/start', isGameSession, { day }),
    win: (session) =>
      request('game/win', isLightState, {
        session: session.id,
        game: session.game,
      }),
    cancel: (session) =>
      request('game/cancel', isLightState, { session: session.id }),
  };
}
