import { ApplicationError } from '../application/errors.mjs';

export class HttpError extends Error {
  /** @param {number} status @param {string} message */
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
/** @param {unknown} error */
export function errorResponse(error) {
  if (error instanceof HttpError)
    return { status: error.status, body: { error: error.message } };
  if (error instanceof ApplicationError) {
    const statuses = {
      INVALID_INPUT: 400,
      UNAVAILABLE: 409,
      STALE_SESSION: 409,
    };
    return { status: statuses[error.code], body: { error: error.message } };
  }
  return { status: 500, body: { error: 'Interner Fehler.' } };
}
/** @param {import('node:http').ServerResponse} response @param {number} status @param {unknown} body */
export function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
}
