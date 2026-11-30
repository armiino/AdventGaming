/** Application failures describe what went wrong, not how HTTP represents it. */
export class ApplicationError extends Error {
  /** @param {'INVALID_INPUT'|'UNAVAILABLE'|'STALE_SESSION'} code @param {string} message */
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
