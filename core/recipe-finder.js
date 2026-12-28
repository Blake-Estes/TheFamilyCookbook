/** The two ways to view recipes: each names its groups and says which a recipe belongs to. */
const VIEWS = {
  category: { label: 'Category', all: 'All Categories', known: (library) => library.categories, groupsOf: (recipe) => recipe.categories },
  author: { label: 'Author', all: 'All Authors', known: (library) => library.members, groupsOf: (recipe) => [recipe.author] },
};

/** Remembers how the home page is being viewed, and finds the recipes that match. */
export class RecipeFinder {
  static CHOICES = Object.entries(VIEWS).map(([id, view]) => [id, view.label]);

  #library;
  #storage;
  #view;
  group = ''; // The category or author chosen, or '' for all.
  query = '';

  constructor(library, storage) {
    this.#library = library;
    this.#storage = storage;
    this.#view = storage.getItem('view') === 'author' ? 'author' : 'category';
  }

  get view() { return this.#view; }

  set view(value) {
    this.#view = value;
    this.#storage.setItem('view', value);
  }

  get label() { return VIEWS[this.#view].label; }
  get allLabel() { return VIEWS[this.#view].all; }

  /** Only the categories or authors that have recipes, in the Sheet's order. */
  get groups() {
    const { known, groupsOf } = VIEWS[this.#view];
    const used = new Set(this.#library.recipes.flatMap(groupsOf));
    return [...new Set([...known(this.#library), ...used])].filter((name) => used.has(name));
  }

  get results() {
    const { groupsOf } = VIEWS[this.#view];
    return this.#library.recipes
      .filter((recipe) => (!this.group || groupsOf(recipe).includes(this.group)) && recipe.matches(this.query))
      .sort((a, b) => a.title.localeCompare(b.title));
  }

  /** The category whose icon to show: the one being viewed, or else the recipe's first alphabetically. */
  iconCategory({ categories }) {
    if (this.#view === 'category' && categories.includes(this.group)) return this.group;
    return [...categories].sort((a, b) => a.localeCompare(b))[0];
  }
}
