/** Knows whether the app can reach the internet. Sends "change" when that switches. */
export class Connection extends EventTarget {
  #online;

  constructor(online = true) {
    super();
    this.#online = online;
  }

  get online() { return this.#online; }

  set online(value) {
    if (this.#online === value) return;
    this.#online = value;
    this.dispatchEvent(new Event('change'));
  }
}
