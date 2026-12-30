import { draftFromText } from './recipe-text.js';

const MIN_READABLE_LETTERS = 20;
const LINK = /https?:\/\/\S+/;
const BLANK = { title: '', recipeFrom: '', totalTime: '', serves: '', ingredients: '', instructions: '', notes: '', link: '', categories: [], photos: [] };

const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');

const isReadable = (text) => text.replace(/\s/g, '').length >= MIN_READABLE_LETTERS;

/** A recipe being added or edited. Sends "change" after every edit. */
export class RecipeDraft extends EventTarget {
  constructor({ recipe = {}, baseVersion = null, message = '', newPhotos = [], changed = false } = {}) {
    super();
    this.recipe = { ...BLANK, ...recipe, id: recipe.id || newId() };
    this.baseVersion = baseVersion;
    this.message = message;
    this.newPhotos = newPhotos;
    this.changed = changed;
  }

  static editing(recipe, { message, baseVersion = recipe.version } = {}) {
    return new RecipeDraft({ recipe, baseVersion, message });
  }

  /** From the script's reading of a web page. A video comes with its description as text. */
  static fromWebsite({ text, ...recipe }) {
    if (text === undefined) return new RecipeDraft({ recipe, message: 'Imported from the website. Please check it before saving.' });
    const { ingredients, instructions, notes } = draftFromText(text);
    return ingredients
      ? new RecipeDraft({
        recipe: { ...recipe, ingredients, instructions, notes },
        message: 'Imported from the video’s description. Please check it before saving, as descriptions often leave things out.',
      })
      : new RecipeDraft({
        recipe,
        message: 'This video’s description does not list a recipe. The link is saved below, so just type in the recipe, or save it as it is.',
      });
  }

  static fromLinkOnly(link, reason) {
    return new RecipeDraft({
      recipe: { link },
      message: `${reason} The link is saved below, so just type in the recipe, or only a title if the link is enough.`,
    });
  }

  /** From a photo and the text read from it. The photo is kept even if the text could not be read. */
  static fromPhoto(image, text) {
    const readable = isReadable(text);
    return new RecipeDraft({
      recipe: readable ? draftFromText(text) : {},
      newPhotos: [image],
      message: readable
        ? 'We read this from your photo. Please check every amount before saving.'
        : 'We could not read the writing in this photo. The photo is attached, so please type in the recipe.',
    });
  }

  /**
   * From a pasted note. Its first link is kept as the recipe's link.
   * @param photos the note's pictures  @param photoTexts what was read from each, if they were read  @param missesPhotos whether some did not come across
   */
  static fromNote({ text, photos = [], photoTexts = [], missesPhotos = false }) {
    const [link = ''] = LINK.exec(text) || [];
    const typed = text.split('\n').filter((line) => line.trim() !== link || !link);
    const recipe = draftFromText([...typed, ...photoTexts.filter(isReadable)].join('\n'));
    return new RecipeDraft({
      recipe: { ...recipe, link },
      newPhotos: photos,
      message: ['Pasted from your note. Please check that everything is in the right box before saving.',
        missesPhotos && 'The note’s pictures did not come across, so please add them under Photos.'].filter(Boolean).join(' '),
    });
  }

  get isEdit() { return Boolean(this.baseVersion); }
  get photos() { return [...this.recipe.photos, ...this.newPhotos]; }

  set(field, value) {
    this.recipe[field] = value;
    this.#change();
  }

  setCategory(name, chosen) {
    const others = this.recipe.categories.filter((c) => c !== name);
    this.set('categories', chosen ? [...others, name] : others);
  }

  addPhoto(image) {
    this.newPhotos = [...this.newPhotos, image];
    this.#change();
  }

  removePhoto(photo) {
    this.newPhotos = this.newPhotos.filter((p) => p !== photo);
    this.set('photos', this.recipe.photos.filter((p) => p !== photo));
  }

  /** What is kept if the app closes. New photos are too large to include. */
  toJSON() {
    const { recipe, baseVersion, message, changed } = this;
    return { recipe, baseVersion, message, changed };
  }

  #change() {
    this.changed = true;
    this.dispatchEvent(new Event('change'));
  }
}
