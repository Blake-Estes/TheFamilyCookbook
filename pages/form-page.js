import { AppError } from '../core/app-error.js';
import { NEEDS_ONLINE, button, errorMessage, message, offlineNote, panel, titleBar } from '../ui/components.js';
import { confirmBox, toast } from '../ui/dialogs.js';
import { h, panelIcon } from '../ui/dom.js';
import { photoImg, shrinkPhoto } from '../ui/photos.js';
import { Page } from './page.js';

/** Adds a recipe or edits one. */
export class FormPage extends Page {
  #draft = this.app.drafts.current;
  #problem = h('div');
  // The button is in the header, outside the form, so it names the form it submits.
  #save = h('button', { type: 'submit', className: 'button primary', ...NEEDS_ONLINE }, 'Save');

  get tab() { return null; }
  get showsLibrary() { return false; }
  get isInUse() { return true; }

  get header() {
    this.#save.setAttribute('form', 'recipe-form');
    return { left: button('Cancel', () => this.#cancel()), right: this.#save };
  }

  content() {
    const draft = this.#draft;
    return [h('form', { id: 'recipe-form', className: 'form', onsubmit: (e) => { e.preventDefault(); this.#submit(); } },
      titleBar(panelIcon('type'), draft.isEdit ? 'Edit Recipe' : 'New Recipe'),
      draft.message && message(draft.message),
      this.#isByAnother() && message(`${draft.recipe.author} added this recipe. The version before your changes is kept in History.`),
      panel('details', 'About',
        this.#field('title', 'Title', { required: true, maxLength: 200 }),
        this.#field('recipeFrom', 'Recipe from', { placeholder: 'Optional', maxLength: 200 }),
        h('div', { className: 'pair' },
          this.#field('totalTime', 'Total time', { placeholder: '45 min', maxLength: 100 }),
          this.#field('serves', 'Serves', { placeholder: '6', maxLength: 100 }))),
      panel('categories', 'Categories', this.#categoryChecks()),
      panel('ingredients', 'Ingredients',
        this.#field('ingredients', 'One per line', { rows: 9, maxLength: 12000, hint: 'End a line with a colon to make a heading, such as “Sauce:”' })),
      panel('instructions', 'Instructions',
        this.#field('instructions', 'One step per line', { rows: 10, maxLength: 18000, hint: 'Steps are numbered for you.' })),
      panel('notes', 'Notes and Link',
        this.#field('notes', 'Notes', { rows: 4, maxLength: 8000 }),
        this.#field('link', 'Website link', { type: 'url', inputMode: 'url', placeholder: 'https://', maxLength: 2000 })),
      panel('photo', 'Photos', this.#photoEditor()),
      offlineNote('You are offline. Your text is kept on this phone, and you can save it once you reconnect.'),
      this.#problem)];
  }

  #isByAnother() { return this.#draft.isEdit && this.#draft.recipe.author !== this.app.session.user.name; }

  /** A labelled box. Giving it rows makes it several lines tall. */
  #field(name, label, { hint, ...props }) {
    const oninput = (e) => this.#draft.set(name, e.target.value);
    return h('label', { className: 'field' }, h('span', {}, label), hint && h('small', {}, hint),
      h(props.rows ? 'textarea' : 'input', { ...props, value: this.#draft.recipe[name], oninput }));
  }

  #categoryChecks() {
    const chosen = this.#draft.recipe.categories;
    const names = [...new Set([...this.app.library.categories, ...chosen])];
    return h('div', { className: 'checks' }, names.map((name) => h('label', {},
      h('input', { type: 'checkbox', checked: chosen.includes(name), onchange: (e) => this.#draft.setCategory(name, e.target.checked) }), name)));
  }

  #photoEditor() {
    const list = h('div');
    const show = () => list.replaceChildren(h('div', { className: 'photos' }, this.#draft.photos.map((photo) => h('div', {},
      photoImg(this.app.library, photo, 'Recipe photo'),
      button('Remove', () => { this.#draft.removePhoto(photo); show(); }, { style: 'danger' })))));
    const add = async (e) => {
      const files = [...e.target.files];
      e.target.value = '';
      try {
        for (const file of files) this.#draft.addPhoto(await shrinkPhoto(file));
      } catch (err) {
        toast(AppError.messageFor(err));
      }
      show();
    };
    show();
    return [list, h('label', { className: 'button filebox' }, 'Add Photo',
      h('input', { type: 'file', accept: 'image/*', multiple: true, onchange: add }))];
  }

  #submit() { return this.runFrom(this.#save, 'Saving…', () => this.#saveRecipe(), this.#problem); }

  async #saveRecipe() {
    try {
      const saved = await this.app.library.save(this.#draft);
      this.app.drafts.close();
      toast(this.#draft.isEdit ? 'Changes saved' : 'Recipe saved');
      this.app.router.replace(`/recipe/${saved.id}`);
    } catch (err) {
      if (err.code !== 'conflict') throw err;
      this.#showConflict(err);
    }
  }

  /** Someone else saved this recipe first, so the editor chooses which version to keep. */
  #showConflict(err) {
    const saveMine = () => { this.#draft.baseVersion = err.data.version; this.#submit(); };
    const keepTheirs = async () => {
      this.app.drafts.close();
      await this.app.library.sync();
      this.app.router.go(`/recipe/${this.#draft.recipe.id}`);
    };
    this.#problem.replaceChildren(errorMessage(
      h('p', {}, `${err.message} Your text is still here.`), button('Save Mine', saveMine), ' ', button('Keep Theirs', keepTheirs)));
    this.#problem.scrollIntoView({ block: 'center' });
  }

  async #cancel() {
    if (this.#draft.changed && !await confirmBox('Discard changes?', 'What you typed will not be saved.', 'Discard')) return;
    this.app.drafts.close();
    this.app.router.go(this.#draft.isEdit ? `/recipe/${this.#draft.recipe.id}` : '/');
  }
}
