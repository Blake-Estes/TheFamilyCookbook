import { matchesSearch, servesText, toSections } from './recipe-text.js';

/** A saved recipe. */
export class Recipe {
  constructor(data) { Object.assign(this, data); }

  get ingredientSections() { return toSections(this.ingredients); }
  get instructionSections() { return toSections(this.instructions); }
  get hasHistory() { return this.version > 1; }
  get hasWebsite() { return /^https?:/i.test(this.link); }

  /** The short facts shown under the title. */
  get facts() {
    return [this.totalTime, servesText(this.serves), this.categories.join(', '), this.recipeFrom && `From ${this.recipeFrom}`].filter(Boolean);
  }

  matches(query) { return matchesSearch(this, query); }
  canBeDeletedBy(user) { return user.admin || this.author === user.name; }
}
