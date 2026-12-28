// Pop-ups and brief messages.
import { h } from './dom.js';
import { button, sizeControl } from './components.js';

const TOAST_MS = 4000;

/** Opens a pop-up that is removed once closed. */
export function openDialog(className, content, onclose = () => {}) {
  const dialog = h('dialog', { className, onclose: () => { onclose(dialog.returnValue); dialog.remove(); } }, content);
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

export function openTextSize(appearance) {
  const done = button('Done', () => dialog.close(), { style: 'primary wide' });
  const dialog = openDialog('sheet', h('div', {}, h('h2', {}, 'Text Size'), sizeControl(appearance), done));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
}

/** Asks before something that cannot easily be undone. Resolves to true or false. */
export function confirmBox(title, text, yes) {
  return new Promise((resolve) => {
    const dialog = openDialog('sheet', h('div', {}, h('h2', {}, title), h('p', {}, text),
      button(yes, () => dialog.close('yes'), { style: 'danger wide' }),
      button('Cancel', () => dialog.close(''), { style: 'wide' })),
    (answer) => resolve(answer === 'yes'));
  });
}

let toastTimer;
export function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.textContent = ''; }, TOAST_MS);
}
