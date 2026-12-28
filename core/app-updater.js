/**
 * Moves an open app to a newly published version. sw.js downloads the version, then this reloads the page to use it,
 * as soon as nobody would lose what they are doing.
 */
export class AppUpdater {
  #workers;
  #canReload;
  #reload;
  #registration = null;
  #isWaiting = false;

  /** @param workers navigator.serviceWorker, which old browsers lack  @param canReload whether nothing would be lost  @param reload reloads the page */
  constructor(workers, canReload, reload) {
    this.#workers = workers;
    this.#canReload = canReload;
    this.#reload = reload;
  }

  async start() {
    if (!this.#workers) return;
    let isFirstVisit = !this.#workers.controller; // The page then already has the version being saved.
    this.#workers.addEventListener('controllerchange', () => {
      if (!isFirstVisit) this.#isWaiting = true;
      isFirstVisit = false;
      this.reloadIfWaiting();
    });
    this.#registration = await this.#workers.register('sw.js');
  }

  /** Asks the website for a newer version. Does nothing when offline. */
  check() { return this.#registration?.update().catch(() => {}); }

  reloadIfWaiting() {
    if (!this.#isWaiting || !this.#canReload()) return;
    this.#isWaiting = false;
    this.#reload();
  }
}
