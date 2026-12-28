const NAMES = ['data', 'photos'];

/** Saves recipes and photos on this device (IndexedDB) so they can be read offline. */
export class DeviceStore {
  #opening;

  get(name, key) { return this.#run(name, 'readonly', (s) => s.get(key)); }
  put(name, key, value) { return this.#run(name, 'readwrite', (s) => s.put(value, key)); }
  drop(name, key) { return this.#run(name, 'readwrite', (s) => s.delete(key)); }
  keys(name) { return this.#run(name, 'readonly', (s) => s.getAllKeys()); }
  wipe() { return Promise.all(NAMES.map((name) => this.#run(name, 'readwrite', (s) => s.clear()))); }

  #open() {
    this.#opening ||= new Promise((resolve, reject) => {
      const req = indexedDB.open('estes-recipes', 1);
      req.onupgradeneeded = () => NAMES.forEach((name) => req.result.createObjectStore(name));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return this.#opening;
  }

  async #run(name, mode, work) {
    const tx = (await this.#open()).transaction(name, mode);
    const req = work(tx.objectStore(name));
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }
}
