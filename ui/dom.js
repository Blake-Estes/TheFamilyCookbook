// Small helpers for building the page and showing dates.
import { ICONS, PANEL_ICONS } from './icons.js';

/** Builds an element. Text is always inserted as text, never as HTML. */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key in el && !key.startsWith('aria')) el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(3).filter((c) => c != null && c !== false));
  return el;
}

export const icon = (name) => h('span', { className: 'icon', innerHTML: ICONS[name] });

/** The dark green square with a gold icon at the left of a title bar. */
export const kindIcon = (svg) => h('span', { className: 'kind', innerHTML: svg });
export const panelIcon = (name) => kindIcon(PANEL_ICONS[name]);

export const showDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '');
export const showDateTime = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
