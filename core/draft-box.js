import { RecipeDraft } from '../models/recipe-draft.js';

/**
 * Holds the recipe being added or edited. It survives a page reload and, once changed, closing the app.
 * New photos are too large to keep, so they last only while the form is open.
 */
export class DraftBox {
  #tab;
  #device;
  #draft = null;

  /** @param tab storage that lasts until the app closes  @param device storage that lasts after it closes */
  constructor(tab, device) {
    this.#tab = tab;
    this.#device = device;
  }

  get current() {
    return this.#draft || this.open(this.#read(this.#tab, 'form') || this.unfinished || new RecipeDraft());
  }

  /** The recipe left unfinished when the app was last closed, if any. */
  get unfinished() { return this.#read(this.#device, 'draft'); }

  open(draft) {
    this.#draft = draft;
    this.#tab.setItem('form', JSON.stringify(draft));
    draft.addEventListener('change', () => this.#keep(draft));
    return draft;
  }

  /** Closes the form. An earlier unfinished recipe is kept if this one was never changed. */
  close() {
    if (this.#draft?.changed) this.#device.removeItem('draft');
    this.#draft = null;
    this.#tab.removeItem('form');
  }

  discard() {
    this.close();
    this.#device.removeItem('draft');
  }

  #keep(draft) {
    if (draft !== this.#draft) return; // Closed since, for example while a photo was being added.
    const text = JSON.stringify(draft);
    this.#tab.setItem('form', text);
    this.#device.setItem('draft', text);
  }

  #read(storage, key) {
    const saved = storage.getItem(key);
    return saved && new RecipeDraft(JSON.parse(saved));
  }
}
