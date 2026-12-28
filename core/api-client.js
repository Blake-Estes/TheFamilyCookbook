import { AppError } from './app-error.js';

const TIMEOUT_MS = 60000;

/** Sends requests to the Google script for the person signed in. */
export class ApiClient {
  #url;
  #session;
  #connection;

  constructor(url, session, connection) {
    this.#url = url;
    this.#session = session;
    this.#connection = connection;
  }

  async call(action, body = {}) {
    const res = await this.#send({ action, token: this.#session.user?.token, ...body });
    if (res.ok) return res.data;
    if (res.code === 'auth') this.#session.end();
    throw new AppError(res.message, res.code, res.data);
  }

  async #send(body) {
    try {
      const res = await fetch(this.#url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Avoids a browser pre-check Google does not answer.
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const data = await res.json();
      this.#connection.online = true;
      return data;
    } catch {
      this.#connection.online = false;
      throw new AppError('Could not connect. Please check your internet connection and try again.', 'offline');
    }
  }
}
