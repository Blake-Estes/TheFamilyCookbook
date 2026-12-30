// Ingredient scaling and turning scanned text into a recipe draft.

const GLYPHS = { '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅕': '1/5', '⅙': '1/6',
  '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8' };
const NUMBER = '(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?)';
const RANGE = `${NUMBER}(?:\\s*(?:-|–|to|or)\\s*${NUMBER})?`;
const MEASURE = '(?:cups?|c\\.|tablespoons?|tbsps?\\.?|tbs\\.?|teaspoons?|tsps?\\.?|ounces?|oz\\.?|pounds?|lbs?\\.?|' +
  'grams?|g|kilograms?|kg|milliliters?|millilitres?|ml|liters?|litres?|l|sticks?|pints?|quarts?|gallons?)';
const PLURALS = ['cup', 'tablespoon', 'teaspoon', 'ounce', 'pound', 'gram', 'stick', 'pint', 'quart', 'clove', 'can', 'slice', 'egg'];

/** Adds up "1 1/2". Reads "1,000" as a thousand and "1,5" as one and a half. */
function toNumber(text) {
  return text.trim().split(/\s+/).reduce((sum, part) => {
    const [top, bottom] = part.replace(/^([1-9]\d{0,2}),(\d{3})$/, '$1$2').replace(',', '.').split('/').map(Number);
    return sum + (bottom ? top / bottom : top);
  }, 0);
}

export function formatAmount(value) {
  const whole = Math.floor(value + 1e-6);
  const rest = value - whole;
  if (rest < 1e-3) return String(whole);
  for (const bottom of [2, 3, 4, 6, 8, 16]) {
    const top = Math.round(rest * bottom);
    if (top > 0 && Math.abs(rest - top / bottom) < 2e-3) {
      const fraction = `${top}/${bottom}`;
      const glyph = Object.keys(GLYPHS).find((g) => GLYPHS[g] === fraction) || fraction;
      return whole ? `${whole}${glyph.length > 1 ? ' ' : ''}${glyph}` : glyph;
    }
  }
  return String(Number(value.toFixed(2)));
}

const scaleRange = (text, factor) =>
  text.replace(new RegExp(NUMBER, 'g'), (n) => formatAmount(toNumber(n) * factor));

/** Scales the amount at the start of an ingredient line. Sizes such as "(14 oz) can" stay as they are. */
export function scaleIngredient(line, factor) {
  if (factor === 1) return line;
  const plain = line.replace(/(\d)?\s*([½⅓⅔¼¾⅕⅙⅛⅜⅝⅞])/g, (_, digit, g) => (digit ? `${digit} ` : '') + GLYPHS[g])
    .replace(/⁄/g, '/')
    // "2 and 1/4" and "1-1/2" are single amounts, not ranges.
    .replace(/(?<![\d/.])(\d+)(?:\s*(?:and|&)\s*|-)(\d+\/\d+)/gi, '$1 $2');
  const lead = new RegExp(`^(\\s*(?:about |approximately )?)(${RANGE})(?![\\d/]|[.,]\\d)`, 'i').exec(plain);
  if (!lead) return line;
  let rest = plain.slice(lead[0].length);
  // "2-inch piece" or "9x13 pan" is a size, not an amount.
  if (/^(?:x\s*\d|\s*(?:-\s*[a-z]|%|°|["”]|inch))/i.test(rest)) return line;
  const last = lead[2].split(/-|–|to|or/i).pop();
  const amount = toNumber(last) * factor;

  if (new RegExp(`^\\s*${MEASURE}(?![a-z])`, 'i').test(rest)) {
    // The same amount given a second way: "1 cup (240 ml)", "1 cup / 240 ml", "1 cup plus 2 tablespoons".
    const amounts = (text) => text.replace(new RegExp(`(?<![\\d.,/$])(${RANGE})(?=\\s*${MEASURE}(?![a-z]))`, 'gi'), (n) => scaleRange(n, factor));
    rest = rest.replace(/\([^)]*\)/g, (group) => (/\beach\b/i.test(group) ? group : amounts(group)))
      .replace(new RegExp(`(/\\s*|\\bplus |\\+\\s*)(${RANGE}\\s*${MEASURE})(?![a-z])`, 'gi'), (_, join, second) => join + amounts(second));
  }
  rest = rest.replace(new RegExp(`^(\\s*(?:(?:large|medium|small) )?)(${PLURALS.join('|')})(s?)\\b`, 'i'),
    (_, gap, unit) => gap + unit + (amount > 1 ? 's' : ''));
  return lead[1] + scaleRange(lead[2], factor) + rest;
}

const isHeading = (line) => line.endsWith(':') && line.length < 60;
const toLines = (text) => (text || '').split('\n').map((l) => l.trim()).filter(Boolean);

/** Splits ingredients or instructions into sections at each line ending with a colon. */
export function toSections(text) {
  const sections = [{ heading: '', items: [] }];
  for (const line of toLines(text)) {
    if (isHeading(line)) sections.push({ heading: line.slice(0, -1), items: [] });
    else sections.at(-1).items.push(line);
  }
  return sections.filter((s) => s.heading || s.items.length);
}

/** Adds "Serves" to a plain number, but not to wording such as "4 servings" or "Makes 12". */
export const servesText = (serves) => (/^\d+(\s*(-|–|to)\s*\d+)?$/i.test(serves) ? `Serves ${serves}` : serves);

export function matchesSearch(recipe, query) {
  const { title, author, recipeFrom, categories, ingredients, notes } = recipe;
  const text = [title, author, recipeFrom, ...categories, ingredients, notes].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

/** Steps are numbered by the app, so typed or scanned numbers are dropped. */
export const cleanStep = (line) => line.replace(/^(?:step\s*)?\d{1,2}\s*[.):]\s+/i, '');

const STARTS_WITH_AMOUNT = /^(\d|[½⅓⅔¼¾⅛]|a pinch|pinch|salt)/i;

/** The part of a recipe a heading starts, or null if the line is not one of those headings. */
function partNamed(line) {
  const words = line.toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
  if (/^(the )?ingredients?( listed below)?$/.test(words)) return 'ingredients';
  if (/^(instructions?|directions?|method|preparation|steps)$/.test(words)) return 'instructions';
  return /^(notes?|tips?)$/.test(words) ? 'notes' : null;
}

/** Removes list bullets and checkboxes, such as the "- [ ]" that Notes puts before each line of a checklist. */
const cleanLine = (line) => line.replace(/[\uFFFC\u00A0]/g, ' ').trim().replace(/^[•·*▪◦⁃‣–-]\s+/, '').replace(/^\[[ x]?\]\s*/i, '');

/** Sorts text read from a photo, a note or a video's description into title, ingredients and instructions. The author then reviews it. */
export function draftFromText(text) {
  const draft = { title: '', ingredients: '', instructions: '', notes: '' };
  const parts = { top: [], ingredients: [], instructions: [], notes: [] };
  const lines = (text || '').split('\n').map(cleanLine);
  const stepsHaveHeading = lines.some((line) => partNamed(line) === 'instructions');
  let part = 'top';
  lines.forEach((line, i) => {
    const named = partNamed(line);
    if (named) part = named;
    else if (line) {
      // With no heading for the steps, they start at the first gap followed by something that is not an amount.
      const gap = parts.ingredients.length > 0 && !lines[i - 1];
      if (part === 'ingredients' && !stepsHaveHeading && gap && !STARTS_WITH_AMOUNT.test(line) && !isHeading(line)) part = 'instructions';
      parts[part].push(line);
    }
  });
  draft.title = parts.top.shift() || '';
  if (!parts.ingredients.length && !parts.instructions.length) {
    for (const line of parts.top) {
      (STARTS_WITH_AMOUNT.test(line) && line.length < 70 && !/^\d+[.)]\s/.test(line) ? parts.ingredients : parts.instructions).push(line);
    }
  } else {
    parts.notes.unshift(...parts.top);
  }
  draft.ingredients = parts.ingredients.join('\n');
  draft.instructions = parts.instructions.map(cleanStep).join('\n');
  draft.notes = parts.notes.join('\n');
  return draft;
}
