const HOME = ['', '#/'];

/**
 * Shows the page named in the address, such as #/recipe/id. Sends "render" each time a page is drawn.
 * It changes the address itself instead of letting the browser follow links, because Safari on iPhone can reload the whole app.
 */
export class Router extends EventTarget {
  #shell;
  #createPage;
  #page = null;
  #homeScroll = 0;
  #lastHash = location.hash;

  /** @param shell shows a page  @param createPage makes the page for a name and id */
  constructor(shell, createPage) {
    super();
    this.#shell = shell;
    this.#createPage = createPage;
  }

  start() {
    history.scrollRestoration = 'manual';
    addEventListener('popstate', () => this.#changePage()); // Back and Forward.
    document.addEventListener('click', (e) => this.#followLink(e));
    this.render();
  }

  go(path) {
    if ((location.hash || '#/') === `#${path}`) return;
    history.pushState(null, '', `#${path}`);
    this.#changePage();
  }

  /** Goes to a page, starting it afresh if it is already open. */
  open(path) {
    if (location.hash === `#${path}`) this.render();
    else this.go(path);
  }

  /** Goes to a page so that Back skips the one being left. */
  replace(path) {
    history.replaceState(null, '', `#${path}`);
    this.#changePage();
  }

  #followLink(e) {
    const link = e.target.closest('a[href^="#/"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return; // Those open a new tab or window.
    e.preventDefault();
    this.go(link.getAttribute('href').slice(1));
  }

  render() {
    const [, name = '', id] = location.hash.slice(1).split('/');
    this.#page = this.#createPage(name, id);
    this.#draw(0);
    this.#shell.focus();
  }

  /** Redraws the open page with new recipes, without disturbing anything being typed. */
  refresh() {
    if (this.#page.showsLibrary && !this.#isTyping) this.#draw(this.#shell.scroll);
  }

  /** Whether the whole app could reload without losing anyone's work or place. */
  get canReload() {
    const keepsPlace = document.hidden || this.#shell.scroll === 0;
    return keepsPlace && !this.#page.isInUse && !this.#isTyping && !document.querySelector('dialog[open]');
  }

  get #isTyping() { return Boolean(document.activeElement?.matches('input, textarea, select')); }

  scrollToTop() { this.#shell.scroll = 0; }

  #changePage() {
    if (HOME.includes(this.#lastHash)) this.#homeScroll = this.#shell.scroll;
    const returning = HOME.includes(location.hash) && this.#lastHash.startsWith('#/recipe');
    this.render();
    if (returning) this.#shell.scroll = this.#homeScroll;
    this.#lastHash = location.hash;
  }

  #draw(scroll) {
    this.#shell.show(this.#page);
    this.dispatchEvent(new Event('render'));
    this.#shell.scroll = scroll;
  }
}
