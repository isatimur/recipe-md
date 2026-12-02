// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every recipe in every theme, and the cookbook in every theme
//   site/shots/<theme>.jpg                 each theme on A5, with the example that suits it best
//   site/shots/card-front.jpg, card-back.jpg   a 4x6 in card, both sides
//   site/shots/book-*.jpg                  the cookbook: cover, contents and a recipe page
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderDocument } from '../skills/recipe-md/scripts/lib/render.mjs';
import { loadDocument } from '../skills/recipe-md/scripts/lib/load.mjs';
import { validate } from '../skills/recipe-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/recipe-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/recipe-md/';
// The example each theme shows in the gallery.
const SHOWCASE = { farmhouse: 'maqluba', minimal: 'pierogi-ruskie', grandma: 'arroz-doce', seventies: 'skillet-cornbread', washoku: 'oyakodon' };
const CARD = { example: 'dal-tadka', theme: 'grandma' };
const BOOK = { example: 'family-cookbook', theme: 'farmhouse' };

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
const tmpDir = path.join(root, '.cache', 'site-build');
for (const d of [exDir, shotDir, tmpDir]) rmSync(d, { recursive: true, force: true });
for (const d of [exDir, shotDir, tmpDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const docs = {};
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = loadDocument(path.join(root, 'examples', file));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderDocument(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2 });

  /** Render a document to a temp file, open it, and shoot the listed pages (0-based). */
  async function shoot(doc, opts, names) {
    const file = path.join(tmpDir, `${names.join('_')}.html`);
    writeFileSync(file, renderDocument(doc, opts));
    await openCard(page, file);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${file}: the text does not fit the page`);
    const els = await page.$$('.page');
    for (const [i, name] of names.entries()) {
      if (!name) continue;
      await els[i].screenshot({ path: path.join(shotDir, `${name}.jpg`), type: 'jpeg', quality: 84 });
      console.log(`shot site/shots/${name}.jpg`);
    }
  }

  for (const theme of THEME_IDS) await shoot(docs[SHOWCASE[theme]], { theme, paper: 'a5' }, [theme]);
  await shoot(docs[CARD.example], { theme: CARD.theme, paper: '4x6' }, ['card-front', 'card-back']);
  await shoot(docs[BOOK.example], { theme: BOOK.theme, paper: 'a5' }, ['book-cover', 'book-contents', 'book-recipe']);
  await shoot(docs[BOOK.example], { theme: 'washoku', paper: 'a5' }, ['book-cover-washoku']);
  await browser.close();
}
