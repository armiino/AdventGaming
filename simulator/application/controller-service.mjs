import { ApplicationError } from './errors.mjs';
import { isAdventDay } from '../../web/src/domain/calendar.js';
import {
  isLightSettings,
  isRecord,
} from '../../web/src/contracts/validation.js';

/** Application operations, independent of HTTP, Node APIs, the map and the DOM.
 * Configuration and session ID creation are provided by the composition root.
 * @param {{
 * stations: Pick<import('../../web/src/contracts/types.js').Station, 'day'|'game'|'options'>[],
 * hardware: import('../../web/src/contracts/types.js').HardwareConfig,
 * createSessionId: () => string,
 * simulated?: boolean
 * }} dependencies
 */
export function createControllerService({
  stations,
  hardware,
  createSessionId,
  simulated = true,
}) {
  /** @type {import('../../web/src/contracts/types.js').LightState} */
  let state = {
    apiVersion: 1,
    simulated,
    pixelCount: hardware.pixelCount,
    mode: 'off',
    color: '#f5c96a',
    brightness: 25,
    giftDay: null,
    giftPixels: [],
  };
  /** @type {import('../../web/src/contracts/types.js').GameSession | null} */
  let session = null;
  const snapshot = () => structuredClone(state);
  return {
    state: snapshot,
    /** Internal composition hook; never exposed as an HTTP endpoint.
     * @param {string} id @param {string} game */
    isSessionCurrent: (id, game) => session?.id === id && session.game === game,
    /** @param {unknown} body */
    lights(body) {
      if (!isLightSettings(body))
        throw new ApplicationError(
          'INVALID_INPUT',
          'Ungültige Lichteinstellung.',
        );
      state = {
        ...state,
        mode: body.mode,
        color: body.color,
        brightness: body.brightness,
        giftDay: null,
        giftPixels: [],
      };
      return snapshot();
    },
    /** @param {unknown} body */
    start(body) {
      if (
        !isRecord(body) ||
        typeof body.day !== 'number' ||
        !isAdventDay(body.day)
      )
        throw new ApplicationError(
          'INVALID_INPUT',
          'Tag muss zwischen 1 und 24 liegen.',
        );
      const station = stations.find((station) => station.day === body.day);
      if (!station?.game)
        throw new ApplicationError(
          'UNAVAILABLE',
          'Dieses Spiel ist noch nicht eingebunden.',
        );
      session = {
        id: createSessionId(),
        day: station.day,
        game: station.game,
        options: structuredClone(station.options),
      };
      return structuredClone(session);
    },
    /** @param {unknown} body */
    win(body) {
      if (
        !session ||
        !isRecord(body) ||
        body.session !== session.id ||
        body.game !== session.game
      )
        throw new ApplicationError(
          'STALE_SESSION',
          'Die Spielrunde ist nicht mehr aktuell.',
        );
      state.giftDay = session.day;
      state.giftPixels = [...hardware.gifts[session.day]];
      return snapshot();
    },
    /** @param {unknown} body */
    cancel(body) {
      if (session && isRecord(body) && body.session === session.id)
        session = null;
      return snapshot();
    },
  };
}
