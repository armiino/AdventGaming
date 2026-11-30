/** @param {unknown} value @returns {value is Record<string, unknown>} */
export function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/** @param {unknown} value @returns {value is import('./types.js').LightSettings} */
export function isLightSettings(value) {
  return (
    isRecord(value) &&
    typeof value.mode === 'string' &&
    ['off', 'white', 'color', 'rainbow'].includes(value.mode) &&
    typeof value.color === 'string' &&
    /^#[0-9a-f]{6}$/i.test(value.color) &&
    typeof value.brightness === 'number' &&
    Number.isInteger(value.brightness) &&
    value.brightness >= 0 &&
    value.brightness <= 100
  );
}
/** @param {unknown} value @returns {value is import('./types.js').LightState} */
export function isLightState(value) {
  return (
    isRecord(value) &&
    isLightSettings(value) &&
    value.apiVersion === 1 &&
    typeof value.simulated === 'boolean' &&
    typeof value.pixelCount === 'number' &&
    Number.isInteger(value.pixelCount) &&
    value.pixelCount > 0 &&
    (value.giftDay === null ||
      (typeof value.giftDay === 'number' &&
        Number.isInteger(value.giftDay) &&
        value.giftDay >= 1 &&
        value.giftDay <= 24)) &&
    Array.isArray(value.giftPixels) &&
    value.giftPixels.every(
      (p) => Number.isInteger(p) && p >= 0 && p < Number(value.pixelCount),
    )
  );
}
/** @param {unknown} value @returns {value is import('./types.js').GameSession} */
export function isGameSession(value) {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.day === 'number' &&
    Number.isInteger(value.day) &&
    value.day >= 1 &&
    value.day <= 24 &&
    typeof value.game === 'string' &&
    value.game.length > 0 &&
    isRecord(value.options) &&
    !('session' in value.options) &&
    Object.values(value.options).every(
      (option) =>
        ['string', 'number', 'boolean'].includes(typeof option) &&
        (typeof option !== 'number' || Number.isFinite(option)),
    )
  );
}
/** Only the mounted frame and current round may report a win.
 * @param {{source: unknown, origin: string, data: unknown}} event
 * @param {unknown} frameWindow @param {string} origin
 * @param {{id:string,game:string}|null} session */
export function validWin(event, frameWindow, origin, session) {
  return (
    !!session &&
    !!frameWindow &&
    event.source === frameWindow &&
    event.origin === origin &&
    isRecord(event.data) &&
    event.data.type === 'advent:win' &&
    event.data.version === 1 &&
    event.data.session === session.id &&
    event.data.game === session.game
  );
}
