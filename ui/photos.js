// Showing photos, and making new ones small enough to send.
import { AppError } from '../core/app-error.js';
import { button } from './components.js';
import { openDialog } from './dialogs.js';
import { h } from './dom.js';

const MAX_SIDE = 1800;
const JPEG_QUALITY = 0.82;

/** Shows a new photo (a data: address) or a saved one (its ID). */
export function photoImg(library, source, alt) {
  const img = h('img', { alt });
  if (source.startsWith('data:')) img.src = source;
  else library.photo(source).then((src) => { img.src = src; }, () => { img.alt = 'Photo not saved on this phone yet'; });
  return img;
}

/** A photo that opens larger when tapped. */
export function photoButton(library, source, alt, className = '') {
  const open = () => {
    const dialog = openDialog('photo', [button('Close', () => dialog.close(), { style: 'primary' }), photoImg(library, source, alt)]);
  };
  return h('button', { className, 'aria-label': 'View photo larger', onclick: open }, photoImg(library, source, alt));
}

/** Makes photos small enough to send and store, and fixes sideways phone photos. */
export async function shrinkPhoto(file) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new AppError('That photo type is not supported. Please try a JPEG or a screenshot of it.', 'photo');
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = h('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}
