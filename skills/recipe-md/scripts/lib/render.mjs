// Render a recipe or a cookbook to one self-contained HTML file.
// The output is print-ready: @page matches the paper, and a small inline
// script shrinks the type on each page until it fits (data-fit="ok" on <html>).

import { esc, langDir, paragraphs, scriptsIn, firstChar } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, BOOK_PAPER_IDS } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { parseQuantity, convertAmount, amountParts, unitLabel, ovenTemp, frac } from './quantity.mjs';
import { labelsFor, fill, duration } from './labels.mjs';
import { isCookbook } from './validate.mjs';

export const DEFAULT_PREVIEW = ['farmhouse', 'minimal', 'washoku'];

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d6d3cc;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:36px;padding:40px 16px}
body.is-preview{flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:40px}
.preview{display:flex;flex-direction:column;align-items:center;gap:20px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c;order:-1}
.preview figcaption span{color:#5f6368;font-weight:400}
.page{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;font-size:calc(var(--k) * var(--scale, 1) * 9.4pt);
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.16);overflow-wrap:break-word;font-kerning:normal;text-rendering:optimizeLegibility}
.sheet{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden}
.sheet>*{flex:none}
.r-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.75fr);align-items:start}
.r-ing ul,.r-method ol,.r-tips ul,.toc{list-style:none}
.r-ing li,.r-method li,.toc li{break-inside:avoid}
.r-meta{display:flex;flex-wrap:wrap}
.r-meta div{display:flex;flex-direction:column}
.r-nutri dl{display:flex;flex-wrap:wrap}
.r-foot,.folio-row{margin-top:auto}
.q,.r-meta dd,.folio,.toc-n{font-variant-numeric:lining-nums tabular-nums}
.q{white-space:nowrap;direction:ltr;unicode-bidi:isolate}
.fr{white-space:nowrap;font-variant-numeric:lining-nums}
.fr sup,.fr sub{font-size:.62em;line-height:0;position:relative}
.fr sup{vertical-align:baseline;top:-.52em}
.fr sub{vertical-align:baseline;top:0}
.fr .fs{display:inline-block;margin:0 .02em;font-size:.86em}
.r-seal,.deco{display:none}
.r-scaled{display:block;font-size:.72em;opacity:.8;white-space:nowrap}
.cover .sheet{align-items:center;justify-content:center;text-align:center}
.toc li{display:flex;align-items:baseline;gap:.5em}
.toc-dots{flex:1 1 auto;min-width:1.5em;border-bottom:.12em dotted currentColor;opacity:.45;transform:translateY(-.25em)}
.toc-n{flex:none}
.notes-lines{flex:1 1 auto !important}
.paper-4x6 .r-ing ul{columns:2}
.paper-4x6 .r-method ol{columns:2}
.paper-4x6 .r-body{display:block}
@media print{
  html,body{width:var(--page-w)}
  body,body.is-preview{background:none;padding:0;display:block;min-height:0}
  .page{box-shadow:none;break-after:page}
  .page:last-child{break-after:auto}
  .preview figcaption{display:none}
  .preview{display:block}
}`;

// Shrink the type on each page in small steps until it fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0,min=1;document.querySelectorAll('.page').forEach(function(p){var b=p.querySelector('.sheet');var s=1;p.style.setProperty('--scale','1');while(b&&b.scrollHeight>b.clientHeight+1&&s>0.5){s=Math.round((s-0.02)*100)/100;p.style.setProperty('--scale',String(s));}p.setAttribute('data-scale',String(s));if(s<min)min=s;if(b&&b.scrollHeight>b.clientHeight+1)bad++;});var r=document.documentElement;r.setAttribute('data-fit',bad?'overflow':'ok');r.setAttribute('data-min-scale',String(min));}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id, book) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  if (book && !BOOK_PAPER_IDS.includes(id)) throw new Error(`a cookbook prints on ${BOOK_PAPER_IDS.join(', ')}; "${id}" is for single recipe cards`);
  return { id, ...paper };
}

function fontLink(themes, doc) {
  const scripts = scriptsIn(JSON.stringify(doc));
  const families = [...new Set(themes.flatMap((t) => [
    ...(t.fonts.latin || []),
    ...(scripts.arabic ? t.fonts.arabic || [] : []),
    ...(scripts.cjk ? t.fonts.cjk || [] : []),
  ]))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

// ---------------------------------------------------------------------------
// The recipe model: scaled, converted and labelled, ready for any theme.

function amountHtml(a, unit, lang) {
  const p = amountParts(a, unit, lang);
  const fr = p.num ? `<span class="fr"><sup>${p.num}</sup><span class="fs">/</span><sub>${p.den}</sub></span>` : '';
  return { html: `${p.approx ? '≈' : ''}${esc(p.whole)}${fr}`, approx: p.approx };
}

/** Scale, convert and label one recipe. Options override the recipe's own settings. */
export function recipeModel(doc, { units, servings } = {}) {
  const lang = doc.lang || 'en';
  const L = labelsFor(lang, doc.labels);
  const mode = units || doc.units || 'as-written';
  const wanted = servings || doc.scaleTo || doc.servings;
  const factor = frac(wanted, doc.servings);
  const flags = { converted: false, kept: false, approx: false };

  const line = (x) => {
    const q = x.quantity === undefined ? null : parseQuantity(x.quantity);
    let qty = '';
    let unit = '';
    if (q) {
      const r = convertAmount(q, x.unit, factor, mode);
      const lo = amountHtml(r.lo, r.unit, lang);
      const hi = r.hi !== undefined ? amountHtml(r.hi, r.unit, lang) : null;
      qty = hi ? `${lo.html}–${hi.html}` : lo.html;
      unit = r.known ? unitLabel(r.unit, r.hi ?? r.lo) : String(x.unit || '');
      flags.converted ||= r.converted;
      flags.kept ||= r.kept;
      flags.approx ||= lo.approx || Boolean(hi?.approx);
    }
    return { qty, unit, item: x.item, note: x.note };
  };
  const groups = [];
  for (const x of doc.ingredients) {
    if (x.items) groups.push({ section: x.section, items: x.items.map(line) });
    else {
      if (!groups.length || groups[groups.length - 1].section !== undefined) groups.push({ section: undefined, items: [] });
      groups[groups.length - 1].items.push(line(x));
    }
  }
  const steps = [];
  let n = 0;
  for (const x of doc.method) {
    if (typeof x === 'string') {
      if (!steps.length || steps[steps.length - 1].section !== undefined) steps.push({ section: undefined, steps: [] });
      steps[steps.length - 1].steps.push({ n: ++n, text: x });
    } else steps.push({ section: x.section, steps: x.steps.map((s) => ({ n: ++n, text: s })) });
  }

  const meta = [];
  const count = doc.yields ? `${wanted} ${doc.yields}` : String(wanted);
  meta.push({ key: 'serves', label: doc.yields ? L.makes : L.serves, value: esc(count), scaled: wanted !== doc.servings ? fill(L.scaledFrom, { n: doc.servings }) : '' });
  const t = doc.times || {};
  const timed = ['prep', 'cook', 'rest'].filter((k) => Number.isInteger(t[k]) && t[k] > 0);
  for (const k of timed) meta.push({ key: k, label: L[k], value: esc(duration(t[k], L)) });
  if (timed.length > 1) meta.push({ key: 'total', label: L.total, value: esc(duration(timed.reduce((s, k) => s + t[k], 0), L)) });
  if (doc.oven) {
    const o = ovenTemp(doc.oven, mode);
    meta.push({ key: 'oven', label: L.oven, value: `${o.temp}&#8239;°${o.unit}${doc.oven.fan ? ` <span class="fan">${esc(L.fan)}</span>` : ''}` });
    flags.converted ||= o.converted;
  }
  const notes = [];
  if (flags.converted) notes.push(mode === 'us' ? L.toUs : L.toMetric);
  if (flags.kept) notes.push(L.kept);
  if (flags.approx) notes.push(L.approx);
  return { doc, lang, dir: langDir(lang), L, groups, steps, meta, notes, wanted };
}

// ---------------------------------------------------------------------------
// HTML pieces. Every user string is escaped here.

const attrs = (m) => `lang="${esc(m.lang)}" dir="${m.dir}"`;

function headHtml(m, { small = false } = {}) {
  const d = m.doc;
  return `<header class="r-head${small ? ' r-head-small' : ''}">
${d.category && !small ? `<p class="r-cat" dir="auto">${esc(d.category)}</p>` : ''}<h1 class="r-title" dir="auto">${esc(d.title)}</h1>
${d.subtitle && !small ? `<p class="r-sub" dir="auto">${esc(d.subtitle)}</p>` : ''}</header>`;
}

const storyHtml = (m) => (m.doc.intro ? `<div class="r-story">${paragraphs(m.doc.intro)}</div>` : '');

function metaHtml(m) {
  return `<dl class="r-meta">${m.meta
    .map((x) => `<div class="m-${x.key}"><dt>${esc(x.label)}</dt><dd>${x.value}${x.scaled ? `<span class="r-scaled">${esc(x.scaled)}</span>` : ''}</dd></div>`)
    .join('')}</dl>`;
}

function ingredientsHtml(m) {
  const sep = esc(m.L.noteSep);
  const li = (x) => `<li><span class="qu">${x.qty ? `<span class="q">${x.qty}</span>` : ''}${x.unit ? `${x.qty ? ' ' : ''}<span class="u" dir="auto">${esc(x.unit)}</span>` : ''}</span> <span class="it" dir="auto"><span class="i">${esc(x.item)}</span>${x.note ? `<span class="nt">${sep}${esc(x.note)}</span>` : ''}</span></li>`;
  return `<section class="r-ing"><h2 class="r-h">${esc(m.L.ingredients)}</h2>
${m.groups.map((g) => `${g.section ? `<h3 class="r-sec" dir="auto">${esc(g.section)}</h3>` : ''}<ul>${g.items.map(li).join('')}</ul>`).join('\n')}</section>`;
}

function methodHtml(m) {
  return `<section class="r-method"><h2 class="r-h">${esc(m.L.method)}</h2>
${m.steps.map((g) => `${g.section ? `<h3 class="r-sec" dir="auto">${esc(g.section)}</h3>` : ''}<ol>${g.steps.map((s) => `<li><span class="n">${s.n}</span><p dir="auto">${esc(s.text)}</p></li>`).join('')}</ol>`).join('\n')}</section>`;
}

function extrasHtml(m) {
  const d = m.doc;
  let out = '';
  if (d.tips?.length) out += `<aside class="r-tips"><h2 class="r-h">${esc(m.L.tips)}</h2><ul>${d.tips.map((t) => `<li dir="auto">${esc(t)}</li>`).join('')}</ul></aside>`;
  if (d.nutrition) {
    out += `<section class="r-nutri"><h2 class="r-h">${esc(fill(m.L.nutrition, { per: d.nutrition.per }))}</h2><dl>${d.nutrition.values
      .map((v) => `<div><dt dir="auto">${esc(v.label)}</dt><dd dir="auto">${esc(v.value)}</dd></div>`)
      .join('')}</dl></section>`;
  }
  return out;
}

function footHtml(m, folio) {
  const d = m.doc;
  const notes = m.notes.map((n) => `<p class="r-note">${esc(n)}</p>`).join('');
  if (!d.source && !notes && !folio) return '';
  return `<footer class="r-foot">${d.source ? `<p class="r-source" dir="auto">${esc(d.source)}</p>` : ''}${notes}${folio || ''}</footer>`;
}

const deco = (m) => `<span class="r-seal" aria-hidden="true">${esc(firstChar(m.doc.title))}</span><span class="deco deco-a" aria-hidden="true"></span><span class="deco deco-b" aria-hidden="true"></span>`;

function pageOpen(theme, paper, m, kind) {
  const tk = kind.includes('side-back') ? paper.tk * 0.62 : paper.tk;
  return `<section class="page ${kind} theme-${theme.id} paper-${paper.id}" ${attrs(m)} style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${paper.k};--tk:${tk};--pk:${paper.pk}">`;
}

/** The pages of one recipe: one page, or front and back on the 4x6 card. */
function recipePages(m, theme, paper, folio = '') {
  if (paper.sides === 2) {
    return [
      `${pageOpen(theme, paper, m, 'recipe side-front')}<div class="sheet">${deco(m)}
${headHtml(m)}
${storyHtml(m)}
${metaHtml(m)}
${ingredientsHtml(m)}
</div></section>`,
      `${pageOpen(theme, paper, m, 'recipe side-back')}<div class="sheet">${deco(m)}
${headHtml(m, { small: true })}
${methodHtml(m)}
${extrasHtml(m)}
${footHtml(m, folio)}
</div></section>`,
    ];
  }
  return [
    `${pageOpen(theme, paper, m, 'recipe')}<div class="sheet">${deco(m)}
${headHtml(m)}
${storyHtml(m)}
${metaHtml(m)}
<div class="r-body">${ingredientsHtml(m)}
${methodHtml(m)}</div>
${extrasHtml(m)}
${footHtml(m, folio)}
</div></section>`,
  ];
}

function htmlPage({ title, lang, themes, paper, body, webfonts, doc, preview = false }) {
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes, doc) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${preview ? ' class="is-preview"' : ''}>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Cookbook: cover, contents, one page per recipe, notes pages to a multiple of 4.

const TOC_PER_PAGE = 18;
const TOC_FIRST_WITH_INTRO = 9;

/** Page plan for a cookbook: how many contents pages, where each recipe starts, how many notes pages. */
export function bookPlan(book) {
  const n = book.recipes.length;
  const first = book.intro ? TOC_FIRST_WITH_INTRO : TOC_PER_PAGE;
  const contents = n <= first ? 1 : 1 + Math.ceil((n - first) / TOC_PER_PAGE);
  const start = 1 + contents + 1;
  const pages = 1 + contents + n;
  const notes = book.pad === false ? 0 : (4 - (pages % 4)) % 4;
  return { contents, start, notes, total: pages + notes, first };
}

function bookModel(book, opts) {
  const lang = book.lang || 'en';
  const L = labelsFor(lang, book.labels);
  return { doc: book, lang, dir: langDir(lang), L };
}

function folioHtml(n, bookTitle) {
  return `<p class="folio"><span class="folio-t" dir="auto">${esc(bookTitle)}</span><span class="folio-n">${n}</span></p>`;
}

function coverPage(b, theme, paper) {
  const d = b.doc;
  return `${pageOpen(theme, paper, b, 'cover')}<div class="sheet"><span class="r-seal" aria-hidden="true">${esc(firstChar(d.title))}</span><span class="deco deco-a" aria-hidden="true"></span><span class="deco deco-b" aria-hidden="true"></span>
<div class="c-block"><h1 class="c-title" dir="auto">${esc(d.title)}</h1>
${d.subtitle ? `<p class="c-sub" dir="auto">${esc(d.subtitle)}</p>` : ''}
<span class="c-rule" aria-hidden="true"></span>
${d.by ? `<p class="c-by" dir="auto">${esc(d.by)}</p>` : ''}</div>
</div></section>`;
}

function contentsPages(b, theme, paper, recipes, plan) {
  const d = b.doc;
  const out = [];
  let i = 0;
  for (let p = 0; p < plan.contents; p++) {
    const cap = p === 0 ? plan.first : TOC_PER_PAGE;
    const slice = recipes.slice(i, i + cap);
    const items = slice.map((r, j) => {
      const page = plan.start + i + j;
      return `<li ${attrs(r)}><span class="toc-t"><span class="toc-title" dir="auto">${esc(r.doc.title)}</span>${r.doc.category ? `<span class="toc-cat" dir="auto">${esc(r.doc.category)}</span>` : ''}</span><span class="toc-dots" aria-hidden="true"></span><span class="toc-n">${page}</span></li>`;
    });
    i += slice.length;
    out.push(`${pageOpen(theme, paper, b, 'contents')}<div class="sheet"><span class="deco deco-a" aria-hidden="true"></span><span class="deco deco-b" aria-hidden="true"></span>
<h2 class="k-title">${esc(b.L.contents)}</h2>
${p === 0 && d.intro ? `<div class="k-intro">${paragraphs(d.intro)}</div>` : ''}
<ol class="toc">${items.join('')}</ol>
<div class="folio-row">${folioHtml(2 + p, d.title)}</div>
</div></section>`);
  }
  return out;
}

function notesPage(b, theme, paper, n) {
  return `${pageOpen(theme, paper, b, 'notes')}<div class="sheet"><span class="deco deco-a" aria-hidden="true"></span><span class="deco deco-b" aria-hidden="true"></span>
<h2 class="k-title">${esc(b.L.notes)}</h2>
<div class="notes-lines" aria-hidden="true"></div>
<div class="folio-row">${folioHtml(n, b.doc.title)}</div>
</div></section>`;
}

function bookPages(book, theme, paper, opts) {
  const b = bookModel(book, opts);
  const recipes = book.recipes.map((r) => recipeModel(r, { units: opts.units || book.units }));
  const plan = bookPlan(book);
  const pages = [coverPage(b, theme, paper), ...contentsPages(b, theme, paper, recipes, plan)];
  recipes.forEach((m, i) => pages.push(...recipePages(m, theme, paper, folioHtml(plan.start + i, book.title))));
  for (let k = 0; k < plan.notes; k++) pages.push(notesPage(b, theme, paper, plan.start + recipes.length + k));
  return pages;
}

// ---------------------------------------------------------------------------
// Public API.

/** Render one recipe or a cookbook. Options override the document's theme, paper, units and servings. */
export function renderDocument(doc, { theme, paper, units, servings, webfonts = true } = {}) {
  const book = isCookbook(doc);
  if (book && servings) throw new Error('--servings scales one recipe; for a cookbook set "scaleTo" in each recipe');
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER, book);
  const pages = book ? bookPages(doc, t, p, { units }) : recipePages(recipeModel(doc, { units, servings }), t, p);
  return htmlPage({ title: doc.title, lang: doc.lang || 'en', themes: [t], paper: p, body: pages.join('\n'), webfonts, doc });
}

/** Kept for the template's name: render one recipe. */
export const renderRecipe = renderDocument;

/** Render the same recipe in several themes side by side, for the user to pick one. A cookbook shows its cover and first recipe. */
export function renderPreview(doc, { themes = DEFAULT_PREVIEW, paper, units, servings, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const book = isCookbook(doc);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER, book);
  const body = list
    .map((t) => {
      let pages;
      if (book) {
        const b = bookModel(doc, {});
        pages = [coverPage(b, t, p), ...recipePages(recipeModel(doc.recipes[0], { units: units || doc.units }), t, p)];
      } else pages = recipePages(recipeModel(doc, { units, servings }), t, p);
      return `<figure class="preview">${pages.join('\n')}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`;
    })
    .join('\n');
  return htmlPage({ title: doc.title, lang: doc.lang || 'en', themes: list, paper: p, body, webfonts, doc, preview: true });
}

/** How many printed pages a document makes on a paper. */
export function expectedPages(doc, paperId) {
  const p = PAPERS[paperId || doc.paper || DEFAULT_PAPER];
  if (isCookbook(doc)) return bookPlan(doc).total;
  return p.sides;
}
