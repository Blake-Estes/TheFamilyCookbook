const TEXT_SIZES = [0.9, 1, 1.15, 1.3, 1.5, 1.75];

/** Text size and light or dark mode. Sends "change" after either is applied to the page. */
export class Appearance extends EventTarget {
  static MODES = [['light', 'Light'], ['dark', 'Dark'], ['auto', 'Auto']];

  #storage;
  #page;
  #systemDark;

  constructor(storage, page, systemDark) {
    super();
    this.#storage = storage;
    this.#page = page;
    this.#systemDark = systemDark;
    systemDark.addEventListener('change', () => this.apply());
  }

  get mode() { return this.#storage.getItem('mode') || 'light'; }

  set mode(value) {
    this.#storage.setItem('mode', value);
    this.apply();
  }

  get textSize() {
    const saved = Number(this.#storage.getItem('textSize'));
    return TEXT_SIZES.includes(saved) ? saved : 1;
  }

  /** Moves one size up (1) or down (-1). */
  stepTextSize(by) {
    const next = TEXT_SIZES[TEXT_SIZES.indexOf(this.textSize) + by];
    if (!next) return;
    this.#storage.setItem('textSize', next);
    this.apply();
  }

  apply() {
    const dark = this.mode === 'dark' || (this.mode === 'auto' && this.#systemDark.matches);
    this.#page.style.setProperty('--text-size', this.textSize);
    this.#page.dataset.mode = dark ? 'dark' : 'light';
    this.dispatchEvent(new Event('change'));
  }
}
