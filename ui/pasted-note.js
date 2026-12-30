// Reads a note copied from another app, such as Notes on an iPhone: its text and its pictures.
import { AppError } from '../core/app-error.js';
import { h } from './dom.js';

const PICTURE_MARK = '\uFFFC'; // Left in the text wherever a note had a picture.
const HOLD_BOX = 'Touch and hold the box, then choose Paste.';

/** @returns the text, the pictures as files, and whether the note had pictures that did not come across */
function note(text, pictures, mentionsPictures) {
  if (!text.replaceAll(PICTURE_MARK, '').trim() && !pictures.length) {
    throw new AppError('There is nothing to paste yet. Copy the recipe in Notes first.', 'paste');
  }
  return { text, pictures, missesPictures: mentionsPictures && !pictures.length };
}

const mentionsPictures = (text, html) => text.includes(PICTURE_MARK) || /<img\b/i.test(html);

/** Reads what was copied. Must be called straight from a tap. iPhones then show their own Paste button to confirm. */
export async function readClipboard() {
  const items = await navigator.clipboard?.read?.().catch(() => null);
  if (!items) throw new AppError(HOLD_BOX, 'paste');
  const texts = { 'text/plain': '', 'text/html': '' };
  const pictures = [];
  for (const item of items) {
    for (const type of Object.keys(texts)) {
      if (item.types.includes(type)) texts[type] += await (await item.getType(type)).text();
    }
    const pictureType = item.types.find((type) => type.startsWith('image/'));
    if (pictureType) pictures.push(await item.getType(pictureType));
  }
  return note(texts['text/plain'], pictures, mentionsPictures(texts['text/plain'], texts['text/html']));
}

/** Pictures inside a note reach the page only by letting the phone paste them into the box, where they become temporary files. */
async function picturesLeftIn(box) {
  await new Promise((resolve) => { setTimeout(resolve); });
  const own = [...box.querySelectorAll('img')].map((img) => img.src).filter((src) => /^(blob|data):/.test(src));
  return Promise.all(own.map((src) => fetch(src).then((res) => res.blob())));
}

async function readPaste(e, box) {
  const text = e.clipboardData.getData('text/plain');
  const hasPictures = mentionsPictures(text, e.clipboardData.getData('text/html'));
  let pictures = [...e.clipboardData.files].filter((file) => file.type.startsWith('image/'));
  if (pictures.length || !hasPictures) e.preventDefault();
  else pictures = await picturesLeftIn(box).finally(() => box.replaceChildren());
  return note(text, pictures, hasPictures);
}

/** A box that takes a pasted note but no typing. @param onpaste is given a promise of the note */
export function pasteBox(onpaste) {
  const box = h('div', { className: 'paste-box', contentEditable: 'true', inputMode: 'none', role: 'textbox', 'aria-label': 'Paste a note here',
    onpaste: (e) => onpaste(readPaste(e, box)),
    onbeforeinput: (e) => { if (!e.inputType.startsWith('insertFromPaste')) e.preventDefault(); } });
  return box;
}
