/** Uses the phone's local date; manual replay remains unrestricted. */
export function suggestedDay(date = new Date()) {
  return date.getMonth() === 11 ? Math.min(24, date.getDate()) : 1;
}
/** @param {number} day */
export function isAdventDay(day) {
  return Number.isInteger(day) && day >= 1 && day <= 24;
}
