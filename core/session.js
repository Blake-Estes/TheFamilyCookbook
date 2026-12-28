/** Who is signed in on this phone. Sends "end" when they are signed out. */
export class Session extends EventTarget {
  #storage;
  #user;

  constructor(storage) {
    super();
    this.#storage = storage;
    this.#user = JSON.parse(storage.getItem('user') || 'null');
  }

  get user() { return this.#user; }

  start(user) {
    this.#user = user;
    this.#storage.setItem('user', JSON.stringify(user));
  }

  end() {
    this.#user = null;
    this.#storage.removeItem('user');
    this.dispatchEvent(new Event('end'));
  }
}
