import { randomUUID } from 'node:crypto';
import { stations } from '../web/content/stations.js';
import { games } from '../web/content/games.js';
import { mapLayout } from '../web/content/map.js';
import { hardware } from '../web/content/hardware.js';
import { validateConfiguration } from '../web/src/domain/configuration.js';
import { isAdventDay } from '../web/src/domain/calendar.js';
import { isLightSettings, isRecord } from '../web/src/contracts/validation.js';

export class ApiError extends Error {
  /** @param {number} status @param {string} message */
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function createSimulator() {
  validateConfiguration(stations, games, mapLayout, hardware);
  /** @type {import('../web/src/contracts/types.js').LightState} */
  let state = {
    apiVersion: 1,
    simulated: true,
    pixelCount: hardware.pixelCount,
    mode: 'off',
    color: '#f5c96a',
    brightness: 25,
    giftDay: null,
    giftPixels: [],
  };
  /** @type {import('../web/src/contracts/types.js').GameSession | null} */
  let session = null;
  const snapshot = () => structuredClone(state);
  return {
    state: snapshot,
    /** @param {unknown} body */
    lights(body) {
      if (!isLightSettings(body))
        throw new ApiError(400, 'Ungültige Lichteinstellung.');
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
        throw new ApiError(400, 'Tag muss zwischen 1 und 24 liegen.');
      const station = stations.find((station) => station.day === body.day);
      if (!station?.game)
        throw new ApiError(409, 'Dieses Spiel ist noch nicht eingebunden.');
      session = {
        id: randomUUID(),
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
        throw new ApiError(409, 'Die Spielrunde ist nicht mehr aktuell.');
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
