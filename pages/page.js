import { AppError } from '../core/app-error.js';
import { backTo, errorMessage } from '../ui/components.js';
import { toast } from '../ui/dialogs.js';
import { h, kindIcon } from '../ui/dom.js';
import { categoryIcon } from '../ui/icons.js';

/** The shape every page shares: what to put in the header, which menu button is selected, and its content. */
export class Page {
  #running = 0;

  /** @param app the shared services  @param id the recipe in the address, if any */
  constructor(app, id) {
    this.app = app;
    this.id = id;
  }

  /** The bottom menu button to highlight, or null for no menu. */
  get tab() { return 'home'; }
  /** Whether to redraw the page when newer recipes load. */
  get showsLibrary() { return true; }
  /** Whether reloading the app now would lose something. */
  get isInUse() { return this.#running > 0; }

  /** For the header: { title }, or { left, right } buttons, or null to hide it. */
  get header() { return null; }
  /** A section that stays in place above the content while it scrolls, or null. */
  frozen() { return null; }
  /** The middle of the page. The header and bottom menu stay in place around it. */
  content() { return []; }

  recipeIcon(recipe) { return kindIcon(categoryIcon(this.app.finder.iconCategory(recipe))); }

  /** Runs an online action from a button, showing progress and any problem beside it. */
  async runFrom(el, label, work, problem) {
    const before = el.textContent;
    this.#running += 1;
    el.disabled = true;
    el.textContent = label;
    problem?.replaceChildren();
    try {
      await work();
    } catch (err) {
      this.#showProblem(AppError.messageFor(err), problem);
    } finally {
      this.#running -= 1;
      el.textContent = before;
      el.disabled = el.hasAttribute('data-online') && !this.app.connection.online;
    }
  }

  #showProblem(text, problem) {
    if (!problem) { toast(text); return; }
    problem.replaceChildren(errorMessage(text));
    problem.scrollIntoView({ block: 'center' });
  }
}

/** A page about one recipe, which may have been deleted. */
export class SavedRecipePage extends Page {
  get recipe() { return this.app.library.find(this.id); }

  recipeHeader() { return null; }
  recipeContent() { return []; }

  get header() { return this.recipe ? this.recipeHeader(this.recipe) : { left: backTo('#/') }; }

  content() {
    return this.recipe ? this.recipeContent(this.recipe) : [h('p', { className: 'empty' }, 'This recipe is not available.')];
  }
}
