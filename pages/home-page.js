import { RecipeFinder } from '../core/recipe-finder.js';
import { APP_NAME, offlineNote, segments } from '../ui/components.js';
import { h, icon } from '../ui/dom.js';
import { Page } from './page.js';

/** The searchable list of recipes. */
export class HomePage extends Page {
  #picker = h('select', { onchange: () => { this.#finder.group = this.#picker.value; this.#showResults(); } });
  #results = h('div', { className: 'results', 'aria-live': 'polite' });

  get #finder() { return this.app.finder; }

  get header() { return { title: APP_NAME }; }

  content() {
    this.#results.replaceChildren(...this.#resultList());
    return [offlineNote('Offline. You can view recipes but not change them.'), this.#results];
  }

  /** The view and search. Kept out of the scrolling part, so pulling down on an iPhone cannot move them. */
  frozen() {
    const finder = this.#finder;
    const chooseView = (view) => { finder.view = view; this.#fillPicker(); this.#showResults(); };
    const search = h('input', { type: 'search', value: finder.query, placeholder: 'Search', 'aria-label': 'Search recipes',
      oninput: () => { finder.query = search.value; this.#showResults(); } });
    this.#fillPicker();
    return h('div', { className: 'frozen' },
      h('div', { className: 'finder' },
        segments('View by', RecipeFinder.CHOICES, finder.view, chooseView),
        h('div', { className: 'picker' }, this.#picker, icon('down'))),
      h('label', { className: 'search' }, icon('search'), search));
  }

  #fillPicker() {
    const { groups, group, label, allLabel } = this.#finder;
    if (!groups.includes(group)) this.#finder.group = '';
    this.#picker.setAttribute('aria-label', label);
    this.#picker.replaceChildren(...['', ...groups].map((name) => h('option', { value: name }, name || allLabel)));
    this.#picker.value = this.#finder.group;
  }

  #showResults() {
    this.#results.replaceChildren(...this.#resultList());
    this.app.router.scrollToTop();
  }

  #resultList() {
    const { results, group } = this.#finder;
    return [
      h('div', { className: 'heading' }, h('h2', {}, group || 'All Recipes'), h('span', {}, String(results.length))),
      results.length
        ? h('ul', { className: 'list' }, results.map((recipe) => h('li', {}, this.#link(recipe))))
        : h('p', { className: 'empty' }, this.app.library.recipes.length ? 'No recipes match.' : 'No recipes yet.'),
    ];
  }

  #link(recipe) {
    return h('a', { href: `#/recipe/${recipe.id}` }, h('div', { className: 'recipe-bar' }, this.recipeIcon(recipe), h('div', {},
      h('b', {}, recipe.title),
      h('small', {}, [recipe.totalTime, recipe.author].filter(Boolean).join(' · ')))));
  }
}
