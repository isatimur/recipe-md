// Prove the print layout: render every example in every theme on every paper,
// print each to PDF in Chromium, and require:
//   - the expected page count (a recipe: 1 page, 2 on the 4x6 card; a cookbook: its page plan),
//   - text that fits at a readable size (the fit script's scale stays >= MIN_SCALE),
//   - every decoration (seal, coffee ring, tape, frame) inside the page edge.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderDocument, expectedPages } from '../skills/recipe-md/scripts/lib/render.mjs';
import { loadDocument } from '../skills/recipe-md/scripts/lib/load.mjs';
import { validate, isCookbook } from '../skills/recipe-md/scripts/lib/validate.mjs';
import { PAPER_IDS, BOOK_PAPER_IDS } from '../skills/recipe-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/recipe-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the text too far to read.
const MIN_SCALE = 0.7;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = loadDocument(path.join(root, 'examples', file));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const papers = isCookbook(doc) ? BOOK_PAPER_IDS : PAPER_IDS;
  for (const theme of THEME_IDS) {
    for (const paper of papers) {
      const name = `${path.basename(file, '.json')}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderDocument(doc, { theme, paper }));
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
      const fit = await page.evaluate(() => {
        const out = [];
        for (const p of document.querySelectorAll('.page')) {
          const pr = p.getBoundingClientRect();
          for (const d of p.querySelectorAll('.deco, .r-seal')) {
            if (getComputedStyle(d).display === 'none') continue;
            const r = d.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            if (r.left < pr.left - 0.5 || r.top < pr.top - 0.5 || r.right > pr.right + 0.5 || r.bottom > pr.bottom + 0.5) out.push(d.className);
          }
        }
        return {
          fit: document.documentElement.dataset.fit,
          scale: Number(document.documentElement.dataset.minScale || 0),
          outside: [...new Set(out)],
        };
      });
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const want = expectedPages(doc, paper);
      const ok = pages === want && fit.fit === 'ok' && fit.scale >= MIN_SCALE && !fit.outside.length;
      total++;
      if (!ok) failures++;
      console.log(
        `${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${want} page${want === 1 ? '' : 's'}, fit=${fit.fit}, min scale=${fit.scale}` +
          (fit.outside.length ? `, outside the page: ${fit.outside.join(' | ')}` : ''),
      );
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print to the expected pages at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
