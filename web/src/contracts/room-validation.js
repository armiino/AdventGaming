import { isRecord } from './validation.js';
/** @param {unknown} n @returns {n is number} */
export const isSequence = (n) =>
  typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
/** @param {unknown} value @returns {value is import('./rooms.js').RoomAction} */
export const isRoomAction = (value) =>
  isRecord(value) &&
  isSequence(value.id) &&
  value.id > 0 &&
  isRecord(value.payload);
/** @param {unknown} value @returns {value is import('./rooms.js').RoomState} */
export function isRoomState(value) {
  return (
    isRecord(value) &&
    typeof value.room === 'string' &&
    /^[A-F0-9]{8}$/.test(value.room) &&
    (value.role === 0 || value.role === 1) &&
    typeof value.ready === 'boolean' &&
    typeof value.joined === 'boolean' &&
    typeof value.revision === 'number' &&
    Number.isSafeInteger(value.revision) &&
    value.revision >= -1 &&
    (value.snapshot === null || isRecord(value.snapshot)) &&
    (value.action === null || isRoomAction(value.action)) &&
    isSequence(value.receivedAction) &&
    isSequence(value.processedAction) &&
    isSequence(value.guestSeen)
  );
}
