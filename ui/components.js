// Pieces of a page that need nothing but what they are given.
import { h, icon, panelIcon } from './dom.js';

export const APP_NAME = 'Estes Family Recipes';

/** Add to a button or input that only works online. */
export const NEEDS_ONLINE = { 'data-online': true };

export const button = (text, onclick, { style = '', ...props } = {}) =>
  h('button', { type: 'button', className: `button ${style}`.trim(), onclick, ...props }, text);

export const backTo = (hash) => h('a', { className: 'button back', href: hash }, icon('back'), 'Back');

/** Plays the frosted glass over a menu button, from the start if it is still playing. */
function playGlass(e) {
  const link = e.currentTarget;
  link.classList.remove('tapped');
  link.getBoundingClientRect(); // Makes the browser notice the change, so the effect starts again.
  link.classList.add('tapped');
}

export function tabBar() {
  const tab = (id, hash, name, label) => h('a', { href: hash, 'data-tab': id, onclick: playGlass }, icon(name), label, h('span', { className: 'glass', 'aria-hidden': 'true' }));
  return h('nav', { className: 'tabs', 'aria-label': 'Main' }, h('div', {},
    tab('home', '#/', 'book', 'Recipes'),
    tab('add', '#/add', 'plus', 'Add Recipe'),
    tab('account', '#/account', 'person', 'Account')));
}

/** A block with a green title bar and icon. */
export const panel = (iconName, title, ...content) => h('section', { className: 'card panel' },
  h('div', { className: 'heading' }, panelIcon(iconName), h('h2', {}, title)),
  h('div', { className: 'body' }, content));

/** The green bar with the page's title, for a recipe, its history and the form. */
export const titleBar = (kind, title, ...details) =>
  h('header', { className: 'recipe-bar' }, kind, h('div', {}, h('h1', {}, title), details));

/** A row of choices where one is selected. */
export function segments(label, options, chosen, onchoose) {
  const buttons = options.map(([value, text]) => h('button', {
    type: 'button',
    'aria-pressed': String(value === chosen),
    onclick: (e) => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === e.currentTarget));
      onchoose(value);
    },
  }, text));
  return h('div', { className: 'segments', role: 'group', 'aria-label': label }, buttons);
}

export function sizeControl(appearance) {
  const level = h('span', { 'aria-live': 'polite' });
  const show = () => { level.textContent = `${Math.round(appearance.textSize * 100)}%`; };
  const step = (label, text, by) => button(text, () => { appearance.stepTextSize(by); show(); }, { 'aria-label': label });
  show();
  return h('div', { className: 'stepper' }, step('Smaller text', 'A−', -1), level, step('Larger text', 'A+', 1));
}

export const message = (text) => h('p', { className: 'message' }, text);
export const errorMessage = (...content) => h('div', { className: 'message bad', role: 'alert' }, content);
export const offlineNote = (text) => h('p', { className: 'message bad', 'data-offline-note': true, hidden: true }, text);

/** Updates the indicator, and turns off anything that would change recipes while offline. */
export function paintConnection(online) {
  document.querySelectorAll('.status').forEach((el) => {
    el.textContent = online ? 'Online' : 'Offline';
    el.classList.toggle('offline', !online);
  });
  document.querySelectorAll('[data-online]').forEach((el) => { el.disabled = !online; });
  document.querySelectorAll('[data-offline-note]').forEach((el) => { el.hidden = online; });
}
