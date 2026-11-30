/** @param {unknown} error */
export function errorMessage(error) {
  return error instanceof Error
    ? error.message
    : 'Ein unerwarteter Fehler ist aufgetreten.';
}
