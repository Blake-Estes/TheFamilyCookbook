import { AppError } from '../core/app-error.js';
import { RecipeDraft } from '../models/recipe-draft.js';
import { NEEDS_ONLINE, backTo, button, errorMessage, panel, titleBar } from '../ui/components.js';
import { h, showDateTime } from '../ui/dom.js';
import { SavedRecipePage } from './page.js';

/** Earlier versions of a recipe, which can be opened and saved again. */
export class HistoryPage extends SavedRecipePage {
  recipeHeader(recipe) { return { left: backTo(`#/recipe/${recipe.id}`) }; }

  recipeContent(recipe) {
    const list = h('div', {}, h('p', {}, 'Loading…'));
    this.app.library.history(recipe.id).then(
      (versions) => list.replaceChildren(...versions.map((version) => this.#row(version, recipe.version))),
      (err) => list.replaceChildren(errorMessage(AppError.messageFor(err))));
    return [titleBar(this.recipeIcon(recipe), recipe.title), panel('history', 'History', list)];
  }

  #row({ recipe, replacedAt, replacedBy }, baseVersion) {
    const open = () => {
      this.app.drafts.open(RecipeDraft.editing(recipe, { baseVersion, message: 'This is the earlier version. Save it to bring it back.' }));
      this.app.router.open('/form');
    };
    return h('div', { className: 'row' },
      h('div', {}, `Before ${replacedBy}’s edit`, h('small', {}, showDateTime(replacedAt))),
      button('Open', open, NEEDS_ONLINE));
  }
}
