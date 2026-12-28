import { AppError } from './app-error.js';
import { Recipe } from '../models/recipe.js';

const EMPTY = { recipes: [], deleted: [], members: [], categories: [], syncedAt: null };
const STALE_MS = 300000;

/**
 * The family's recipes, with a copy on this device for offline reading.
 * Sends "change" when newly loaded recipes differ, and "problem" when loading fails.
 */
export class Library extends EventTarget {
  #api;
  #store;
  #session;
  #data = EMPTY;
  #syncing = null;
  #changes = 0; // Counts changes made here, so an older load cannot undo them.

  constructor(api, store, session) {
    super();
    this.#api = api;
    this.#store = store;
    this.#session = session;
  }

  get recipes() { return this.#data.recipes.map((data) => new Recipe(data)); }
  get deleted() { return this.#data.deleted.map((data) => new Recipe(data)); }
  get members() { return this.#data.members; }
  get categories() { return this.#data.categories; }
  get syncedAt() { return this.#data.syncedAt; }
  get isStale() { return Date.now() - Date.parse(this.syncedAt || 0) > STALE_MS; }

  find(id) { return this.recipes.find((recipe) => recipe.id === id); }

  /** Opens the copy saved on this device. */
  async open() {
    const saved = this.#session.user && await this.#store.get('data', 'library').catch(() => null);
    this.#data = { ...EMPTY, ...saved };
  }

  async clear() {
    this.#data = EMPTY;
    await this.#store.wipe();
  }

  /** Loads the latest recipes. Calls made while one is running share it. */
  sync() {
    if (!this.#session.user) return Promise.resolve();
    this.#syncing ||= this.#load().finally(() => { this.#syncing = null; });
    return this.#syncing;
  }

  async save({ recipe, baseVersion, newPhotos }) {
    return this.#apply(await this.#api.call('save', { recipe, baseVersion, newPhotos }));
  }

  async remove(id) { return this.#apply(await this.#api.call('remove', { id })); }
  async restore(id) { return this.#apply(await this.#api.call('restore', { id })); }
  history(id) { return this.#api.call('history', { id }); }
  importLink(url) { return this.#api.call('importLink', { url }); }
  readPhoto(image) { return this.#api.call('readPhoto', { image }); }

  async photo(id) {
    const saved = await this.#store.get('photos', id).catch(() => null);
    if (saved) return saved;
    const { image } = await this.#api.call('photo', { id });
    await this.#store.put('photos', id, image).catch((err) => console.warn('Photo not saved', err));
    return image;
  }

  /** Shows a changed recipe straight away, then loads the rest in the background. */
  #apply(recipe) {
    this.#changes += 1;
    const put = (list, belongs) => {
      const others = list.filter((r) => r.id !== recipe.id);
      return belongs ? [...others, recipe] : others;
    };
    const { recipes, deleted } = this.#data;
    this.#data = { ...this.#data, recipes: put(recipes, !recipe.deleted), deleted: put(deleted, recipe.deleted) };
    this.#syncAgain();
    return new Recipe(recipe);
  }

  async #syncAgain() {
    await this.#syncing;
    await this.sync();
  }

  async #load() {
    const startedAt = this.#changes;
    try {
      const latest = await this.#api.call('list');
      if (!this.#session.user || startedAt !== this.#changes) return; // Signed out or changed while loading.
      const { syncedAt, ...current } = this.#data;
      this.#data = { ...latest, syncedAt: new Date().toISOString() };
      if (JSON.stringify(current) !== JSON.stringify(latest)) this.dispatchEvent(new Event('change'));
      this.#saveOffline().catch((err) => console.warn('Offline copy not saved', err));
    } catch (err) {
      if (['offline', 'auth'].includes(err.code)) return;
      this.dispatchEvent(Object.assign(new Event('problem'), { message: AppError.messageFor(err) }));
    }
  }

  async #saveOffline() {
    await this.#store.put('data', 'library', this.#data);
    const wanted = new Set(this.#data.recipes.flatMap((r) => r.photos));
    const saved = new Set(await this.#store.keys('photos'));
    for (const id of saved) if (!wanted.has(id)) await this.#store.drop('photos', id);
    for (const id of wanted) if (!saved.has(id)) await this.photo(id);
  }
}
