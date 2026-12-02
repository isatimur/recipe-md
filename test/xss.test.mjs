// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, in every theme and paper, and in a cookbook;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDocument, renderPreview } from '../skills/recipe-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/recipe-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/recipe-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A recipe with the attack in one place. Every text field the engine prints is listed. */
const PLACES = {
  title: (a) => ({ title: a }),
  subtitle: (a) => ({ subtitle: a }),
  category: (a) => ({ category: a }),
  intro: (a) => ({ intro: a }),
  yields: (a) => ({ yields: a }),
  source: (a) => ({ source: a }),
  tips: (a) => ({ tips: [a] }),
  'ingredient.item': (a) => ({ ingredients: [{ item: a }] }),
  'ingredient.note': (a) => ({ ingredients: [{ item: 'x', note: a }] }),
  'ingredient.unit': (a) => ({ ingredients: [{ quantity: 1, unit: a, item: 'x' }] }),
  'ingredient.section': (a) => ({ ingredients: [{ section: a, items: [{ item: 'x' }] }] }),
  'method.step': (a) => ({ method: [a] }),
  'method.section': (a) => ({ method: [{ section: a, steps: ['x'] }] }),
  'nutrition.per': (a) => ({ nutrition: { per: a, values: [{ label: 'x', value: 'y' }] } }),
  'nutrition.label': (a) => ({ nutrition: { per: 'x', values: [{ label: a, value: 'y' }] } }),
  'nutrition.value': (a) => ({ nutrition: { per: 'x', values: [{ label: 'x', value: a }] } }),
  'labels.method': (a) => ({ labels: { method: a } }),
};
const base = { title: 'T', servings: 2, ingredients: [{ quantity: 1, item: 'egg' }], method: ['Cook.'] };

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe|b)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const [place, make] of Object.entries(PLACES)) {
      const doc = { ...base, ...make(attack) };
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderDocument(doc, { theme, paper }), `${place}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('cookbook fields are escaped on the cover, contents, folios and notes pages', () => {
  for (const attack of ATTACKS) {
    const book = { title: attack, subtitle: attack, by: attack, intro: attack, labels: { contents: attack, notes: attack }, recipes: [{ ...base, title: attack, category: attack }] };
    for (const theme of THEME_IDS) assertSafe(renderDocument(book, { theme }), `book/${theme}: ${attack}`);
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderDocument({ ...base, lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview({ ...base, title: ATTACKS[0], intro: ATTACKS[1], category: ATTACKS[2], source: ATTACKS[3] }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', 'مرحبا', 'שלום', '親子丼', '🌶', 'ã', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261202;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      ...base,
      title: text(12),
      intro: text(40),
      category: text(6),
      source: text(8),
      ingredients: [{ quantity: 2, unit: text(3), item: text(10), note: text(6) }],
      method: [text(30), { section: text(5), steps: [text(20)] }],
      tips: [text(10)],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderDocument(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
