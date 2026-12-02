// Validate a recipe or a cookbook. Zero dependencies: this mirrors
// schema/recipe-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, BOOK_PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { parseQuantity } from './quantity.mjs';
import { LABEL_KEYS } from './labels.mjs';

export const UNIT_MODES = ['as-written', 'metric', 'us'];
export const LIMITS = {
  title: 120, subtitle: 160, category: 60, intro: 900, yields: 40, source: 200,
  unit: 24, item: 120, note: 120, section: 60, step: 700, tip: 300,
  by: 120, bookIntro: 1200, label: 120,
};
export const COUNTS = { ingredients: 80, method: 40, tips: 10, nutrition: 16, recipes: 80 };
export const RECIPE_REQUIRED = ['title', 'servings', 'ingredients', 'method'];
export const BOOK_REQUIRED = ['title', 'recipes'];
const RECIPE_FIELDS = ['$schema', 'title', 'subtitle', 'category', 'intro', 'servings', 'yields', 'times', 'oven',
  'ingredients', 'method', 'tips', 'source', 'nutrition', 'labels', 'lang', 'theme', 'paper', 'units', 'scaleTo'];
const BOOK_FIELDS = ['$schema', 'title', 'subtitle', 'by', 'intro', 'recipes', 'labels', 'lang', 'theme', 'paper', 'units', 'pad'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const MAX_SERVINGS = 500;
const MAX_MINUTES = 10080;

/** Rough length of the printed text, to warn before the type shrinks too far. */
export function recipeLength(doc) {
  const s = (v) => (typeof v === 'string' ? charCount(v) : 0);
  let n = s(doc.title) + s(doc.subtitle) + s(doc.intro) + s(doc.source);
  for (const x of flatIngredients(doc)) n += s(x.item) + s(x.note) + 12;
  for (const x of flatSteps(doc)) n += s(x) + 6;
  for (const t of Array.isArray(doc.tips) ? doc.tips : []) n += s(t);
  return n;
}

export function flatIngredients(doc) {
  const out = [];
  for (const x of Array.isArray(doc.ingredients) ? doc.ingredients : []) {
    if (x && Array.isArray(x.items)) out.push(...x.items.filter((i) => i && typeof i === 'object'));
    else if (x && typeof x === 'object') out.push(x);
  }
  return out;
}

export function flatSteps(doc) {
  const out = [];
  for (const x of Array.isArray(doc.method) ? doc.method : []) {
    if (x && Array.isArray(x.steps)) out.push(...x.steps);
    else out.push(x);
  }
  return out;
}

/** True when the document is a cookbook (it lists recipes). */
export const isCookbook = (doc) => Boolean(doc && typeof doc === 'object' && !Array.isArray(doc) && 'recipes' in doc);

function checker(errors, prefix) {
  const at = (path) => (prefix ? `${prefix}${path.startsWith('[') ? '' : '.'}${path}` : path);
  return {
    at,
    text(obj, key, max, { required = false, path = key } = {}) {
      const v = obj[key];
      if (v === undefined) {
        if (required) errors.push(`"${at(path)}" is required and must be non-empty text`);
        return;
      }
      if (typeof v !== 'string') return void errors.push(`"${at(path)}" must be text`);
      if (required && v.trim() === '') return void errors.push(`"${at(path)}" is required and must be non-empty text`);
      if (charCount(v) > max) errors.push(`"${at(path)}" has ${charCount(v)} characters; the limit is ${max}`);
    },
    int(obj, key, min, max, { required = false, path = key } = {}) {
      const v = obj[key];
      if (v === undefined) {
        if (required) errors.push(`"${at(path)}" is required: a whole number from ${min} to ${max}`);
        return;
      }
      if (!Number.isInteger(v) || v < min || v > max) errors.push(`"${at(path)}" is ${JSON.stringify(v)}; use a whole number from ${min} to ${max}`);
    },
    known(obj, fields, path) {
      for (const key of Object.keys(obj)) {
        if (!fields.includes(key)) errors.push(`unknown field "${at(path ? `${path}.${key}` : key)}" (allowed: ${fields.filter((f) => f !== '$schema').join(', ')})`);
      }
    },
    shared(doc, papers) {
      for (const key of ['$schema', 'theme', 'paper', 'units', 'lang']) {
        if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${at(key)}" must be text`);
      }
      if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"${at('theme')}" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
      if (typeof doc.paper === 'string' && !papers.includes(doc.paper)) errors.push(`"${at('paper')}" is "${doc.paper}"; use one of: ${papers.join(', ')}`);
      if (typeof doc.units === 'string' && !UNIT_MODES.includes(doc.units)) errors.push(`"${at('units')}" is "${doc.units}"; use one of: ${UNIT_MODES.join(', ')}`);
      if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"${at('lang')}" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);
      if (doc.labels !== undefined) {
        if (!doc.labels || typeof doc.labels !== 'object' || Array.isArray(doc.labels)) errors.push(`"${at('labels')}" must be an object of label texts`);
        else {
          for (const [k, v] of Object.entries(doc.labels)) {
            if (!LABEL_KEYS.includes(k)) errors.push(`unknown label "${at(`labels.${k}`)}" (allowed: ${LABEL_KEYS.join(', ')})`);
            else if (typeof v !== 'string' || charCount(v) > LIMITS.label) errors.push(`"${at(`labels.${k}`)}" must be text of at most ${LIMITS.label} characters`);
          }
        }
      }
    },
  };
}

function checkIngredient(c, errors, x, path) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return void errors.push(`"${c.at(path)}" must be an object with at least "item"`);
  c.known(x, ['quantity', 'unit', 'item', 'note'], path);
  c.text(x, 'item', LIMITS.item, { required: true, path: `${path}.item` });
  c.text(x, 'unit', LIMITS.unit, { path: `${path}.unit` });
  c.text(x, 'note', LIMITS.note, { path: `${path}.note` });
  if (x.quantity !== undefined && !parseQuantity(x.quantity)) {
    errors.push(`"${c.at(`${path}.quantity`)}" is ${JSON.stringify(x.quantity)}; use a number such as 2, 1.5, "1 1/2", "¾" or a range "2-3"`);
  }
  if (x.unit !== undefined && x.quantity === undefined) errors.push(`"${c.at(`${path}.unit`)}" needs a "quantity"; for "a pinch of salt" put the words in "item"`);
}

/** Check one recipe. `prefix` names it inside a cookbook. */
export function validateRecipe(doc, { prefix = '', inBook = false } = {}) {
  const errors = [];
  const warnings = [];
  const c = checker(errors, prefix);
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return { errors: [`${prefix ? `${prefix}: ` : ''}a recipe must be one JSON object`], warnings };
  c.known(doc, RECIPE_FIELDS);
  c.text(doc, 'title', LIMITS.title, { required: true });
  for (const k of ['subtitle', 'category', 'intro', 'yields', 'source']) c.text(doc, k, LIMITS[k]);
  c.int(doc, 'servings', 1, MAX_SERVINGS, { required: true });
  c.int(doc, 'scaleTo', 1, MAX_SERVINGS);
  c.shared(doc, PAPER_IDS);

  if (doc.times !== undefined) {
    if (!doc.times || typeof doc.times !== 'object' || Array.isArray(doc.times)) errors.push(`"${c.at('times')}" must be an object such as {"prep": 20, "cook": 45}`);
    else {
      c.known(doc.times, ['prep', 'cook', 'rest'], 'times');
      for (const k of ['prep', 'cook', 'rest']) c.int(doc.times, k, 0, MAX_MINUTES, { path: `times.${k}` });
    }
  }
  if (doc.oven !== undefined) {
    const o = doc.oven;
    if (!o || typeof o !== 'object' || Array.isArray(o)) errors.push(`"${c.at('oven')}" must be an object such as {"temp": 180, "unit": "C"}`);
    else {
      c.known(o, ['temp', 'unit', 'fan'], 'oven');
      if (o.unit !== 'C' && o.unit !== 'F') errors.push(`"${c.at('oven.unit')}" must be "C" or "F"`);
      if (typeof o.temp !== 'number' || !Number.isFinite(o.temp) || o.temp < 30 || o.temp > 600) errors.push(`"${c.at('oven.temp')}" must be a number from 30 to 600`);
      if (o.fan !== undefined && typeof o.fan !== 'boolean') errors.push(`"${c.at('oven.fan')}" must be true or false`);
    }
  }

  if (!Array.isArray(doc.ingredients) || !doc.ingredients.length) errors.push(`"${c.at('ingredients')}" is required: a list of ingredients`);
  else {
    let count = 0;
    doc.ingredients.forEach((x, i) => {
      if (x && typeof x === 'object' && ('items' in x || 'section' in x)) {
        c.known(x, ['section', 'items'], `ingredients[${i}]`);
        c.text(x, 'section', LIMITS.section, { required: true, path: `ingredients[${i}].section` });
        if (!Array.isArray(x.items) || !x.items.length) errors.push(`"${c.at(`ingredients[${i}].items`)}" must list at least one ingredient`);
        else x.items.forEach((y, j) => { count++; checkIngredient(c, errors, y, `ingredients[${i}].items[${j}]`); });
      } else {
        count++;
        checkIngredient(c, errors, x, `ingredients[${i}]`);
      }
    });
    if (count > COUNTS.ingredients) errors.push(`"${c.at('ingredients')}" has ${count} ingredients; the limit is ${COUNTS.ingredients}`);
  }

  if (!Array.isArray(doc.method) || !doc.method.length) errors.push(`"${c.at('method')}" is required: a list of steps`);
  else {
    let count = 0;
    doc.method.forEach((x, i) => {
      if (x && typeof x === 'object' && !Array.isArray(x)) {
        c.known(x, ['section', 'steps'], `method[${i}]`);
        c.text(x, 'section', LIMITS.section, { required: true, path: `method[${i}].section` });
        if (!Array.isArray(x.steps) || !x.steps.length) errors.push(`"${c.at(`method[${i}].steps`)}" must list at least one step`);
        else x.steps.forEach((s, j) => { count++; c.text({ s }, 's', LIMITS.step, { required: true, path: `method[${i}].steps[${j}]` }); });
      } else {
        count++;
        c.text({ s: x }, 's', LIMITS.step, { required: true, path: `method[${i}]` });
      }
    });
    if (count > COUNTS.method) errors.push(`"${c.at('method')}" has ${count} steps; the limit is ${COUNTS.method}`);
  }

  if (doc.tips !== undefined) {
    if (!Array.isArray(doc.tips)) errors.push(`"${c.at('tips')}" must be a list of short texts`);
    else {
      if (doc.tips.length > COUNTS.tips) errors.push(`"${c.at('tips')}" has ${doc.tips.length} tips; the limit is ${COUNTS.tips}`);
      doc.tips.forEach((t, i) => c.text({ t }, 't', LIMITS.tip, { required: true, path: `tips[${i}]` }));
    }
  }

  if (doc.nutrition !== undefined) {
    const n = doc.nutrition;
    if (!n || typeof n !== 'object' || Array.isArray(n)) errors.push(`"${c.at('nutrition')}" must be an object: {"per": "serving", "values": [...]}`);
    else {
      c.known(n, ['per', 'values'], 'nutrition');
      c.text(n, 'per', 40, { required: true, path: 'nutrition.per' });
      if (!Array.isArray(n.values) || !n.values.length) errors.push(`"${c.at('nutrition.values')}" must list at least one {"label", "value"}`);
      else {
        if (n.values.length > COUNTS.nutrition) errors.push(`"${c.at('nutrition.values')}" has ${n.values.length} rows; the limit is ${COUNTS.nutrition}`);
        n.values.forEach((v, i) => {
          if (!v || typeof v !== 'object' || Array.isArray(v)) return void errors.push(`"${c.at(`nutrition.values[${i}]`)}" must be {"label", "value"}`);
          c.known(v, ['label', 'value'], `nutrition.values[${i}]`);
          c.text(v, 'label', 40, { required: true, path: `nutrition.values[${i}].label` });
          c.text(v, 'value', 24, { required: true, path: `nutrition.values[${i}].value` });
        });
      }
    }
  }

  if (!errors.length) {
    const len = recipeLength(doc);
    const paper = doc.paper || 'a5';
    if (!inBook && paper === '4x6' && len > 1500) warnings.push(`${prefix || 'the recipe'} has about ${len} characters; on a 4x6 card the type shrinks. Consider --paper a5.`);
    if (len > 2600) warnings.push(`${prefix || 'the recipe'} has about ${len} characters; on A5 the type shrinks to fit one page. Consider --paper a4 or a shorter intro.`);
    if (doc.nutrition && doc.scaleTo && doc.scaleTo !== doc.servings && !/serv|porç|porc|raci|portion|حص/i.test(doc.nutrition.per)) {
      warnings.push(`${prefix || 'the recipe'}: nutrition is per "${doc.nutrition.per}" and is printed as given; scaling does not change it.`);
    }
  }
  return { errors, warnings };
}

/** Check a cookbook whose recipes are already loaded (see load.mjs). */
export function validateBook(doc) {
  const errors = [];
  const warnings = [];
  const c = checker(errors, '');
  c.known(doc, BOOK_FIELDS);
  c.text(doc, 'title', LIMITS.title, { required: true });
  for (const k of ['subtitle', 'by']) c.text(doc, k, LIMITS[k]);
  c.text(doc, 'intro', LIMITS.bookIntro);
  c.shared(doc, BOOK_PAPER_IDS);
  if (doc.pad !== undefined && typeof doc.pad !== 'boolean') errors.push('"pad" must be true or false');
  if (!Array.isArray(doc.recipes) || !doc.recipes.length) errors.push('"recipes" is required: a list of recipes or recipe file paths');
  else {
    if (doc.recipes.length > COUNTS.recipes) errors.push(`"recipes" has ${doc.recipes.length} recipes; the limit is ${COUNTS.recipes}`);
    doc.recipes.forEach((r, i) => {
      if (typeof r === 'string') return void errors.push(`"recipes[${i}]" is the path "${r}"; load the cookbook with the CLI so the file is read`);
      const res = validateRecipe(r, { prefix: `recipes[${i}]`, inBook: true });
      errors.push(...res.errors);
      warnings.push(...res.warnings);
    });
  }
  return { errors, warnings };
}

/** Check any document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return { errors: ['the file must hold one JSON object'], warnings: [] };
  return isCookbook(doc) ? validateBook(doc) : validateRecipe(doc);
}
