import { RecipeDraft } from '../models/recipe-draft.js';
import { cleanStep, scaleIngredient } from '../models/recipe-text.js';
import { NEEDS_ONLINE, backTo, button, offlineNote, panel, segments, titleBar } from '../ui/components.js';
import { confirmBox, toast } from '../ui/dialogs.js';
import { h, showDate } from '../ui/dom.js';
import { photoButton } from '../ui/photos.js';
import { SavedRecipePage } from './page.js';

const AMOUNTS = [[0.5, 'Half'], [1, 'Original'], [2, 'Double']];

export class RecipePage extends SavedRecipePage {
  // Kept while the recipe stays open, even if newer recipes load.
  #factor = 1;
  #ticked = new Set();
  #version = null;

  get isInUse() { return super.isInUse || this.#factor !== 1 || this.#ticked.size > 0; }

  recipeHeader(recipe) {
    const edit = () => {
      this.app.drafts.open(RecipeDraft.editing(recipe));
      this.app.router.open('/form');
    };
    return { left: backTo('#/'), right: button('Edit', edit, NEEDS_ONLINE) };
  }

  recipeContent(recipe) {
    this.#startAgainIfEdited(recipe);
    const [mainPhoto, ...otherPhotos] = recipe.photos;
    const photo = (id, number, className) => photoButton(this.app.library, id, `Photo ${number} of ${recipe.title}`, className);
    return [h('article', { className: 'recipe' },
      mainPhoto && photo(mainPhoto, 1, 'hero'),
      titleBar(this.recipeIcon(recipe), recipe.title, recipe.facts.length > 0 && h('p', {}, recipe.facts.join(' · '))),
      offlineNote('Offline. You can view this recipe but not change it.'),
      this.#ingredientsPanel(recipe),
      panel('instructions', 'Instructions', this.#instructions(recipe)),
      recipe.notes && panel('notes', 'Notes', h('p', { className: 'notes' }, recipe.notes)),
      otherPhotos.length > 0 && panel('photo', 'Photos', h('div', { className: 'photos' }, otherPhotos.map((id, i) => photo(id, i + 2)))),
      this.#detailsPanel(recipe))];
  }

  /** Ticks belong to lines, so they no longer apply once the recipe has been edited. */
  #startAgainIfEdited({ version }) {
    if (version === this.#version) return;
    this.#version = version;
    this.#factor = 1;
    this.#ticked.clear();
  }

  #ingredientsPanel(recipe) {
    const list = h('div');
    const hint = h('p', { className: 'message' });
    const show = () => {
      list.replaceChildren(...this.#ingredientLists(recipe));
      hint.hidden = this.#factor === 1;
      hint.textContent = `${this.#factor === 2 ? 'Doubled' : 'Halved'}. Lines without a number stay the same. Steps, times and pan sizes are for the original recipe.`;
    };
    show();
    return panel('ingredients', 'Ingredients',
      segments('Amount to make', AMOUNTS, this.#factor, (factor) => { this.#factor = factor; show(); }),
      hint,
      recipe.ingredients ? list : h('p', {}, 'None listed.'));
  }

  #ingredientLists(recipe) {
    return recipe.ingredientSections.map(({ heading, items }, s) => h('div', {},
      heading && h('h3', {}, heading),
      h('ul', { className: 'ingredients' }, items.map((item, i) => this.#ingredient(item, `${s}-${i}`)))));
  }

  #ingredient(text, key) {
    const tick = (e) => { if (e.target.checked) this.#ticked.add(key); else this.#ticked.delete(key); };
    return h('li', {}, h('label', {},
      h('input', { type: 'checkbox', checked: this.#ticked.has(key), onchange: tick }),
      h('span', {}, scaleIngredient(text, this.#factor))));
  }

  #instructions(recipe) {
    const sections = recipe.instructionSections;
    if (!sections.length) return h('p', {}, recipe.link ? 'See the original recipe.' : 'None listed.');
    let number = 0; // Steps are numbered through all the sections.
    return sections.map(({ heading, items }) => h('div', {},
      heading && h('h3', {}, heading),
      h('ol', { className: 'steps' }, items.map((step) => h('li', { 'data-n': ++number }, h('span', {}, cleanStep(step)))))));
  }

  #detailsPanel(recipe) {
    const remove = button('Delete', () => this.#remove(recipe, remove), { style: 'danger', ...NEEDS_ONLINE });
    return panel('details', 'Details',
      h('p', {}, `Added by ${recipe.author}`, h('br'), showDate(recipe.dateAdded)),
      h('div', { className: 'actions' },
        recipe.hasWebsite && h('a', { className: 'button', href: recipe.link, target: '_blank', rel: 'noopener noreferrer' }, 'Website'),
        recipe.hasHistory && button('History', () => this.app.router.go(`/history/${recipe.id}`), NEEDS_ONLINE),
        recipe.canBeDeletedBy(this.app.session.user) && remove));
  }

  async #remove(recipe, el) {
    if (!await confirmBox('Delete recipe?', `“${recipe.title}” will be removed for everyone. You can restore it from Account.`, 'Delete')) return;
    await this.runFrom(el, 'Deleting…', async () => {
      await this.app.library.remove(recipe.id);
      toast('Recipe deleted');
      this.app.router.go('/');
    });
  }
}
