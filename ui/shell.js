import { APP_NAME, button, tabBar } from './components.js';
import { openTextSize } from './dialogs.js';
import { h } from './dom.js';

/**
 * The permanent frame of the app: the header, the page area and the bottom menu.
 * Only the list or text in the page area scrolls, and changing pages replaces only what is in the page area. The header and menu stay in place and are updated.
 */
export class Shell {
  #title = h('h1');
  #spacer = h('span');
  #left = h('div', { className: 'side' });
  #right = h('div', { className: 'side end' });
  #corner;
  #header;
  #scroller = h('div', { className: 'scroll', tabIndex: -1 });
  #main = h('main', {}, this.#scroller);
  #menu = tabBar();

  constructor(root, appearance) {
    // The text size button, with the connection status under it.
    this.#corner = h('div', { className: 'corner' },
      button('Aa', () => openTextSize(appearance), { style: 'aa', 'aria-label': 'Text size' }),
      h('span', { className: 'status', role: 'status' }));
    this.#right.append(this.#corner);
    this.#header = h('header', { className: 'top' }, this.#left, this.#title, this.#right);
    root.replaceChildren(this.#header, this.#main, this.#menu);
  }

  /** How far down the page area is scrolled. */
  get scroll() { return this.#scroller.scrollTop || this.#main.scrollTop; }
  set scroll(top) { for (const el of [this.#scroller, this.#main]) el.scrollTop = top; } // With large text, all of main scrolls.

  /** Lets the keyboard scroll the new page, and tells screen readers it changed. */
  focus() { this.#scroller.focus({ preventScroll: true }); }

  show(page) {
    this.#updateHeader(page.header);
    this.#updateMenu(page.tab);
    this.#scroller.replaceChildren(...page.content().filter(Boolean));
    while (this.#main.firstChild !== this.#scroller) this.#main.firstChild.remove();
    const frozen = page.frozen();
    if (frozen) this.#scroller.before(frozen);
  }

  /** @param header a title, or buttons for the left and right, or null to hide the header */
  #updateHeader(header) {
    this.#header.hidden = !header;
    const { title = '', left, right } = header || {};
    this.#header.classList.toggle('main', Boolean(title));
    this.#title.textContent = title;
    this.#title.classList.toggle('app-name', title === APP_NAME);
    const middle = title ? this.#title : this.#spacer;
    if (!middle.isConnected) this.#left.after(middle);
    (title ? this.#spacer : this.#title).remove();
    this.#left.replaceChildren(...[left].filter(Boolean));
    while (this.#corner.nextSibling) this.#corner.nextSibling.remove();
    if (right) this.#corner.after(right);
  }

  #updateMenu(tab) {
    this.#menu.hidden = !tab;
    for (const link of this.#menu.querySelectorAll('a')) {
      if (link.dataset.tab === tab) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }
}
