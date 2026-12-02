// Engine tests: validation, quantities, scaling, conversion, rendering, cookbooks,
// direction, and agreement between the schema and the engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, RECIPE_REQUIRED, BOOK_REQUIRED, UNIT_MODES } from '../skills/recipe-md/scripts/lib/validate.mjs';
import { renderDocument, renderPreview, recipeModel, bookPlan, expectedPages } from '../skills/recipe-md/scripts/lib/render.mjs';
import { parseQuantity, convertAmount, formatQuantity, frac, ovenTemp, UNITS } from '../skills/recipe-md/scripts/lib/quantity.mjs';
import { textDir, langDir, esc, paragraphs } from '../skills/recipe-md/scripts/lib/text.mjs';
import { loadDocument } from '../skills/recipe-md/scripts/lib/load.mjs';
import { LABEL_KEYS } from '../skills/recipe-md/scripts/lib/labels.mjs';
import { PAPERS, PAPER_IDS, BOOK_PAPER_IDS } from '../skills/recipe-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/recipe-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const examples = fs.readdirSync(exDir).filter((f) => f.endsWith('.json'));
const load = (f) => loadDocument(path.join(exDir, f));
const base = { title: 'Toast', servings: 2, ingredients: [{ quantity: 2, item: 'slices of bread' }], method: ['Toast the bread.'] };
const q = (qty, unit, factor = frac(1), mode = 'as-written') => formatQuantity(convertAmount(parseQuantity(qty), unit, factor, mode));

test('at least five recipes from different kitchens and a cookbook; every example is valid', () => {
  const docs = examples.map(load);
  const recipes = docs.filter((d) => !d.recipes);
  assert.ok(recipes.length >= 5);
  assert.ok(docs.some((d) => d.recipes), 'a cookbook example');
  assert.ok(recipes.some((d) => d.lang?.startsWith('pt')), 'a recipe in Portuguese');
  assert.ok(recipes.some((d) => /\p{Script=Arabic}/u.test(d.title)), 'a recipe in Arabic');
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('validate: required fields, unknown fields, limits and enums, with a fix in each message', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ ...base, title: undefined }).errors.join(), /"title" is required/);
  assert.match(validate({ ...base, servings: 0 }).errors.join(), /"servings" is 0; use a whole number from 1 to 500/);
  assert.match(validate({ ...base, ingredients: [] }).errors.join(), /"ingredients" is required/);
  assert.match(validate({ ...base, method: [] }).errors.join(), /"method" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(121) }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"; use one of/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, units: 'imperial' }).errors.join(), /"units" is "imperial"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, ingredients: [{ quantity: 'some', item: 'salt' }] }).errors.join(), /use a number such as 2/);
  assert.match(validate({ ...base, ingredients: [{ unit: 'g', item: 'salt' }] }).errors.join(), /needs a "quantity"/);
  assert.match(validate({ ...base, oven: { temp: 180 } }).errors.join(), /"oven.unit" must be "C" or "F"/);
  assert.match(validate({ ...base, times: { bake: 5 } }).errors.join(), /unknown field "times.bake"/);
  assert.match(validate({ ...base, labels: { method: 5 } }).errors.join(), /"labels.method" must be text/);
  assert.match(validate({ ...base, nutrition: { per: 'serving', values: [] } }).errors.join(), /nutrition.values/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
  assert.match(validate({ title: 'Book', recipes: [] }).errors.join(), /"recipes" is required/);
  assert.match(validate({ title: 'Book', recipes: [{ ...base, servings: 'two' }] }).errors.join(), /recipes\[0\]\.servings/);
  assert.match(validate({ title: 'Book', recipes: [base], paper: '4x6' }).errors.join(), /"paper" is "4x6"/);
});

test('a long recipe on a small card warns before the type shrinks', () => {
  const long = { ...base, paper: '4x6', method: Array.from({ length: 12 }, () => 'Stir and wait. '.repeat(10)) };
  assert.ok(validate(long).warnings.some((w) => /4x6/.test(w)));
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, category: '🌶'.repeat(60) }).errors, []);
  assert.equal(validate({ ...base, category: '🌶'.repeat(61) }).errors.length, 1);
});

test('quantities parse from numbers, fractions, glyphs, decimal commas and ranges', () => {
  assert.deepEqual(parseQuantity(2), { lo: { n: 2, d: 1 } });
  assert.deepEqual(parseQuantity('1 1/2'), { lo: { n: 3, d: 2 } });
  assert.deepEqual(parseQuantity('1½'), { lo: { n: 3, d: 2 } });
  assert.deepEqual(parseQuantity('¾'), { lo: { n: 3, d: 4 } });
  assert.deepEqual(parseQuantity('0,25'), { lo: { n: 1, d: 4 } });
  assert.deepEqual(parseQuantity(0.33), { lo: { n: 1, d: 3 } });
  assert.deepEqual(parseQuantity('2-3'), { lo: { n: 2, d: 1 }, hi: { n: 3, d: 1 } });
  for (const bad of ['', 'a pinch', '3-2', '1/0', -1, 0, NaN, '1-2-3']) assert.equal(parseQuantity(bad), null, String(bad));
});

test('scaling keeps exact fractions', () => {
  assert.equal(q('1/3', 'cup', frac(8, 4)), '⅔ cup');
  assert.equal(q('3/4', 'cup', frac(1, 2)), '⅜ cup');
  assert.equal(q('1/2', 'tsp', frac(3)), '1½ tsp');
  assert.equal(q('1 1/2', 'cups', frac(2)), '3 cups');
  assert.equal(q('2-3', '', frac(2)), '4–6');
  assert.equal(q(1, 'clove', frac(3, 2)), '1½ clove');
  assert.equal(q('3/4', 'tbsp'), '2¼ tsp', 'small spoons read one size down, exactly');
  assert.equal(q('1/8', 'cup'), '2 tbsp');
  assert.equal(q(1, 'cup', frac(5, 12)), '≈⅜ cup', 'no glyph: nearest eighth, marked');
});

test('conversion: mass to mass, volume to volume, never across', () => {
  assert.equal(q(1, 'cup', frac(1), 'metric'), '235 ml', 'a cup of anything stays a volume');
  assert.equal(q(200, 'g', frac(1), 'us'), '7 oz', 'grams stay a mass');
  assert.equal(q(500, 'g', frac(1), 'us'), '1 lb');
  assert.equal(q(1, 'stick', frac(1), 'metric'), '115 g');
  assert.equal(q(4, 'oz', frac(1), 'metric'), '115 g');
  assert.equal(q(2, 'tbsp', frac(1), 'metric'), '2 tbsp', 'spoons stay spoons');
  assert.equal(q(1, 'can', frac(1), 'us'), '1 can', 'unknown units never convert');
  assert.equal(q(1.5, 'kg', frac(1), 'us'), '3¼ lb');
  for (const [k, u] of Object.entries(UNITS)) assert.ok(['mass', 'volume', 'length'].includes(u.dim), k);
  const r = convertAmount(parseQuantity(1), 'cup', frac(1), 'metric');
  assert.equal(r.unit, 'ml');
});

test('conversion keeps an amount as written when no kitchen measure is close', () => {
  const r = convertAmount(parseQuantity(3), 'ml', frac(1), 'us');
  assert.equal(r.kept, true);
  assert.equal(formatQuantity(r), '3 ml');
});

test('oven temperatures convert and round to 5 degrees', () => {
  assert.deepEqual(ovenTemp({ temp: 425, unit: 'F' }, 'metric'), { temp: 220, unit: 'C', converted: true });
  assert.deepEqual(ovenTemp({ temp: 180, unit: 'C' }, 'us'), { temp: 355, unit: 'F', converted: true });
  assert.deepEqual(ovenTemp({ temp: 180, unit: 'C' }), { temp: 180, unit: 'C', converted: false });
});

test('the recipe model: total time, scaled servings, conversion notes', () => {
  const doc = { ...base, servings: 4, times: { prep: 20, cook: 45, rest: 10 }, ingredients: [{ quantity: 1, unit: 'cup', item: 'milk' }] };
  const m = recipeModel(doc, { servings: 6, units: 'metric' });
  assert.deepEqual(m.meta.map((x) => x.key), ['serves', 'prep', 'cook', 'rest', 'total']);
  assert.equal(m.meta.find((x) => x.key === 'total').value, '1 h 15 min');
  assert.equal(m.meta[0].value, '6');
  assert.equal(m.meta[0].scaled, 'scaled from 4');
  assert.ok(m.notes.some((n) => /converted to metric/.test(n)));
  assert.equal(recipeModel({ ...base, times: { cook: 5 } }).meta.some((x) => x.key === 'total'), false, 'one time: no total');
  const pt = recipeModel(load('arroz-doce.json'));
  assert.equal(pt.L.method, 'Modo de fazer');
});

test('nutrition prints only when given, exactly as given', () => {
  assert.doesNotMatch(renderDocument(base), /class="r-nutri"/);
  const html = renderDocument({ ...base, nutrition: { per: 'slice', values: [{ label: 'Energy', value: '90 kcal' }] } });
  assert.match(html, /Nutrition per slice/);
  assert.match(html, /<dd dir="auto">90 kcal<\/dd>/);
});

test('render: the right page size and page count on every paper and theme', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderDocument(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<section class="page /g) || []).length, p.sides, `${theme}/${paper}`);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Toast<\/title>/);
    }
  }
});

test('render: options override the document; unknown theme or paper throws', () => {
  assert.match(renderDocument({ ...base, theme: 'washoku' }), /theme-washoku/);
  assert.doesNotMatch(renderDocument({ ...base, theme: 'washoku' }, { theme: 'minimal' }), /class="page[^"]*theme-washoku/);
  assert.throws(() => renderDocument(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderDocument(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderDocument(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderDocument(base), /fonts\.googleapis/);
});

test('cookbook: cover, contents with page numbers, one page per recipe, notes to a multiple of 4', () => {
  const book = load('family-cookbook.json');
  const plan = bookPlan(book);
  assert.equal(plan.total % 4, 0);
  assert.equal(expectedPages(book, 'a5'), plan.total);
  const html = renderDocument(book);
  assert.equal((html.match(/<section class="page /g) || []).length, plan.total);
  assert.equal((html.match(/class="page cover /g) || []).length, 1);
  assert.equal((html.match(/class="page contents /g) || []).length, plan.contents);
  assert.match(html, /<span class="toc-n">3<\/span>/);
  assert.match(html, /<span class="folio-n">8<\/span>/);
  for (const r of book.recipes) assert.ok(html.includes(esc(r.title)), r.title);
  assert.throws(() => renderDocument(book, { paper: '4x6' }), /cookbook prints on/);
  assert.throws(() => renderDocument(book, { servings: 4 }), /scaleTo/);
  const big = { title: 'Big', recipes: Array.from({ length: 30 }, (_, i) => ({ ...base, title: `R${i}` })) };
  assert.equal(bookPlan(big).contents, 2);
  assert.equal(bookPlan({ ...big, pad: false }).notes, 0);
});

test('preview: one figure per theme, with labels; a cookbook shows its cover and first recipe', () => {
  const html = renderPreview(base, { themes: THEME_IDS });
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base).match(/<figure/g) || []).length, 3, 'three themes by default');
  const book = renderPreview(load('family-cookbook.json'), { themes: ['grandma'] });
  assert.equal((book.match(/<section class="page /g) || []).length, 2);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  const ar = renderDocument(load('maqluba.json'));
  assert.match(ar, /<html lang="ar" dir="rtl"/);
  assert.match(ar, /class="page recipe theme-farmhouse paper-a5" lang="ar" dir="rtl"/);
  assert.match(ar, /<h2 class="r-h">المكوّنات<\/h2>/);
  assert.match(ar, /family=Amiri/, 'loads an Arabic face');
  const jp = renderDocument(load('oyakodon.json'));
  assert.match(jp, /親子丼/);
  assert.match(jp, /family=Noto\+Serif\+JP|family=Shippori/, 'loads a Japanese face');
  const pl = renderDocument(load('pierogi-ruskie.json'));
  assert.match(pl, /twaróg/);
  assert.match(pl, /Wróblewska/);
});

test('paragraphs: blank lines split, single newlines break', () => {
  assert.equal(paragraphs('a\nb\n\nc'), '<p dir="auto">a<br>b</p>\n<p dir="auto">c</p>');
  assert.equal(paragraphs(''), '');
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/recipe-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/recipe-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/recipe-md.schema.json to skills/recipe-md/schema.json');
  const { $defs: d } = JSON.parse(a);
  assert.deepEqual(d.theme.enum, THEME_IDS);
  assert.deepEqual(d.recipe.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(d.cookbook.properties.paper.enum, BOOK_PAPER_IDS);
  assert.deepEqual(d.units.enum, UNIT_MODES);
  assert.deepEqual(d.labels.propertyNames.enum, LABEL_KEYS);
  assert.deepEqual(d.recipe.required, RECIPE_REQUIRED);
  assert.deepEqual(d.cookbook.required, BOOK_REQUIRED);
  for (const k of ['title', 'subtitle', 'category', 'intro', 'yields', 'source']) assert.equal(d.recipe.properties[k].maxLength, LIMITS[k], k);
  assert.equal(d.cookbook.properties.intro.maxLength, LIMITS.bookIntro);
  for (const k of ['item', 'note', 'unit']) assert.equal(d.ingredient.properties[k].maxLength, LIMITS[k], k);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts.latin) && t.fonts.latin.length, `${id}: latin fonts`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      if (rule.startsWith('@')) continue;
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
