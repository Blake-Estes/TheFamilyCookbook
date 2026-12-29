// Builds the app from its parts and starts it.
import { API_URL } from './config.js';
import { ApiClient } from './core/api-client.js';
import { AppUpdater } from './core/app-updater.js';
import { Appearance } from './core/appearance.js';
import { Connection } from './core/connection.js';
import { DeviceStore } from './core/device-store.js';
import { DraftBox } from './core/draft-box.js';
import { Library } from './core/library.js';
import { RecipeFinder } from './core/recipe-finder.js';
import { Router } from './core/router.js';
import { Session } from './core/session.js';
import { AccountPage } from './pages/account-page.js';
import { AddPage } from './pages/add-page.js';
import { FormPage } from './pages/form-page.js';
import { HistoryPage } from './pages/history-page.js';
import { HomePage } from './pages/home-page.js';
import { RecipePage } from './pages/recipe-page.js';
import { SignInPage } from './pages/sign-in-page.js';
import { paintConnection } from './ui/components.js';
import { toast } from './ui/dialogs.js';
import { fitFrozen } from './ui/fit-frozen.js';
import { Shell } from './ui/shell.js';

const PAGES = { recipe: RecipePage, history: HistoryPage, add: AddPage, form: FormPage, account: AccountPage };
const CHECK_MS = 20000;

/** Owns the shared services, which every page is given, and connects their events to the screen. */
class App {
  constructor() {
    this.connection = new Connection(navigator.onLine);
    this.session = new Session(localStorage);
    this.api = new ApiClient(API_URL, this.session, this.connection);
    this.library = new Library(this.api, new DeviceStore(), this.session);
    this.finder = new RecipeFinder(this.library, localStorage);
    this.drafts = new DraftBox(sessionStorage, localStorage);
    this.appearance = new Appearance(localStorage, document.documentElement, matchMedia('(prefers-color-scheme: dark)'));
    this.router = new Router(new Shell(document.getElementById('app'), this.appearance), (name, id) => this.#createPage(name, id));
    this.updater = new AppUpdater(navigator.serviceWorker, () => this.router.canReload, () => location.reload());
  }

  async start() {
    this.#connectEvents();
    this.appearance.apply();
    await this.library.open();
    this.router.start();
    this.#keepInSync();
    this.updater.start().catch((err) => console.warn('Offline copy unavailable', err));
    navigator.storage?.persist?.();
  }

  #createPage(name, id) {
    const PageClass = this.session.user ? PAGES[name] || HomePage : SignInPage;
    return new PageClass(this, id);
  }

  #connectEvents() {
    this.connection.addEventListener('change', () => paintConnection(this.connection.online));
    this.session.addEventListener('end', () => this.router.render());
    this.library.addEventListener('change', () => this.router.refresh());
    this.library.addEventListener('problem', (e) => toast(e.message));
    this.appearance.addEventListener('change', fitFrozen);
    this.router.addEventListener('render', () => { paintConnection(this.connection.online); fitFrozen(); });
    addEventListener('resize', fitFrozen);
    addEventListener('offline', () => { this.connection.online = false; });
    // iPhones push the page up to show a box above the keyboard, and can leave it there once the keyboard closes.
    visualViewport?.addEventListener('resize', () => { if (visualViewport.height >= innerHeight) scrollTo(0, 0); });
    // iPhones only show a button's pressed look when the page listens for touches.
    document.addEventListener('touchstart', () => {}, { passive: true });
  }

  /** Checks for new recipes and a new version of the app when it is opened again, comes back online, or has been open for a while. */
  #keepInSync() {
    const check = () => { this.library.sync(); this.updater.check(); };
    const isDue = () => !document.hidden && (!this.connection.online || this.library.isStale);
    addEventListener('online', check);
    document.addEventListener('visibilitychange', () => { this.updater.reloadIfWaiting(); if (!document.hidden) check(); });
    setInterval(() => { this.updater.reloadIfWaiting(); if (isDue()) check(); }, CHECK_MS);
    check();
  }
}

new App().start();
