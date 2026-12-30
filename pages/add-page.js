import { AppError } from '../core/app-error.js';
import { RecipeDraft } from '../models/recipe-draft.js';
import { draftFromText } from '../models/recipe-text.js';
import { NEEDS_ONLINE, button, errorMessage, message, offlineNote, panel } from '../ui/components.js';
import { h } from '../ui/dom.js';
import { pasteBox, readClipboard } from '../ui/pasted-note.js';
import { shrinkPhoto } from '../ui/photos.js';
import { Page } from './page.js';

const MAX_PHOTOS = 8; // The most a recipe can have.
const ONLY_A_LINK = /^https?:\/\/\S+$/;

/** The ways to start a recipe: from a website, a note, by typing, or from a photo. */
export class AddPage extends Page {
  #url = h('input', { type: 'url', inputMode: 'url', placeholder: 'Paste link', 'aria-label': 'Recipe link', required: true });
  #isReadingPhoto = false;

  get tab() { return 'add'; }
  get showsLibrary() { return false; }
  get isInUse() { return super.isInUse || this.#isReadingPhoto || Boolean(this.#url.value); }

  get header() { return { title: 'Add Recipe' }; }

  content() {
    return [
      offlineNote('Offline. You can add recipes when you reconnect.'),
      this.#unfinishedPanel(this.app.drafts.unfinished),
      this.#websitePanel(),
      this.#notePanel(),
      panel('type', 'Enter', h('p', { className: 'soft' }, 'Start with a blank recipe.'),
        button('Create', () => this.#openForm(new RecipeDraft()), { style: 'primary', ...NEEDS_ONLINE })),
      this.#photoPanel(),
    ];
  }

  #openForm(draft) {
    this.app.drafts.open(draft);
    this.app.router.open('/form');
  }

  #unfinishedPanel(draft) {
    const discard = () => { this.app.drafts.discard(); this.app.router.render(); };
    return draft && panel('draft', 'Unfinished Recipe', h('p', {}, draft.recipe.title || 'Untitled'),
      h('div', { className: 'actions' },
        button('Continue', () => this.#openForm(draft), { style: 'primary' }),
        button('Discard', discard, { style: 'danger' })));
  }

  #websitePanel() {
    const problem = h('div');
    const submit = h('button', { className: 'button primary', ...NEEDS_ONLINE }, 'Import');
    const onsubmit = (e) => {
      e.preventDefault();
      this.runFrom(submit, 'Importing…', () => this.#importLink(this.#url.value.trim()), problem);
    };
    return panel('website', 'Website',
      h('form', { noValidate: true, onsubmit }, h('div', { className: 'inline' }, this.#url, submit), problem));
  }

  async #importLink(url) {
    try {
      this.#openForm(RecipeDraft.fromWebsite(await this.app.library.importLink(url)));
    } catch (err) {
      if (err.code !== 'import') throw err;
      this.#openForm(RecipeDraft.fromLinkOnly(url, err.message));
    }
  }

  #notePanel() {
    const problem = h('div');
    const paste = (note) => this.runFrom(pasteButton, 'Pasting…', async () => this.#importNote(await note), problem);
    const pasteButton = button('Paste', () => paste(readClipboard()), { style: 'primary', ...NEEDS_ONLINE });
    return panel('notes', 'Note', h('p', { className: 'soft' }, 'In Notes, select the whole recipe and copy it. Then paste it here, pictures too.'),
      h('div', { className: 'inline' }, pasteBox(paste), pasteButton), problem);
  }

  /** Pictures are read only when the note's own text does not list the ingredients, such as a note with just a scanned card. */
  async #importNote({ text, pictures, missesPictures }) {
    if (ONLY_A_LINK.test(text.trim()) && !pictures.length) { await this.#importLink(text.trim()); return; }
    const photos = [];
    for (const picture of pictures.slice(0, MAX_PHOTOS)) photos.push(await shrinkPhoto(picture));
    const photoTexts = [];
    if (!draftFromText(text).ingredients) {
      for (const photo of photos) photoTexts.push((await this.app.library.readPhoto(photo)).text);
    }
    this.#openForm(RecipeDraft.fromNote({ text, photos, photoTexts, missesPhotos: missesPictures || pictures.length > MAX_PHOTOS }));
  }

  #photoPanel() {
    const status = h('div');
    const onchange = async (e) => {
      const [file] = e.target.files;
      if (!file) return;
      this.#isReadingPhoto = true;
      status.replaceChildren(message('Reading the photo. This can take up to a minute…'));
      try {
        await this.#importPhoto(file);
      } catch (err) {
        status.replaceChildren(errorMessage(AppError.messageFor(err)));
      }
      this.#isReadingPhoto = false;
      e.target.value = ''; // So the same photo can be chosen again after a problem.
    };
    return panel('photo', 'Photo', h('p', { className: 'soft' }, 'Reads clear print. Handwritten cards are attached to type from.'),
      h('label', { className: 'button primary filebox' }, 'Choose',
        h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choose a photo', ...NEEDS_ONLINE, onchange })),
      status);
  }

  async #importPhoto(file) {
    const image = await shrinkPhoto(file);
    const { text } = await this.app.library.readPhoto(image);
    this.#openForm(RecipeDraft.fromPhoto(image, text));
  }
}
