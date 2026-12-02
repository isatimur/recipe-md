#!/usr/bin/env node
// recipe-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, isCookbook, UNIT_MODES } from './lib/validate.mjs';
import { renderDocument, renderPreview, expectedPages, DEFAULT_PREVIEW } from './lib/render.mjs';
import { loadDocument, LoadError } from './lib/load.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER, BOOK_PAPER_IDS } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `recipe-md ${VERSION}: a recipe in JSON to a print-ready card or a family cookbook

Usage:
  recipe-md validate <recipe.json | cookbook.json>
  recipe-md render   <recipe.json | cookbook.json> [options] [--out recipe.html]
  recipe-md preview  <recipe.json | cookbook.json> [--themes a,b,c|all] [options] [--out previews.html]
  recipe-md pdf      <recipe.html> [--out recipe.pdf]      (needs Playwright)
  recipe-md themes   [--json]
  recipe-md help | --version

Options:
  --theme <id>        ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
  --paper <id>        ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER}; a cookbook: ${BOOK_PAPER_IDS.join(', ')})
  --servings <n>      scale one recipe to n servings, with exact fractions
  --units <mode>      ${UNIT_MODES.join(', ')} (default as-written)
  --no-webfonts       do not link Google Fonts; use local fonts only

A cookbook is a JSON file with "title" and "recipes": recipe objects or paths
to recipe files. It prints as a booklet: cover, contents, numbered pages.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

/** Load, validate and print warnings; throw with every error listed. */
function checked(file) {
  if (!file) throw new UsageError('Missing the recipe or cookbook JSON file.');
  let doc;
  try {
    doc = loadDocument(file);
  } catch (e) {
    if (e instanceof LoadError) throw new Error(e.message);
    throw e;
  }
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: pie.json -> pie.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function servingsOption(value) {
  if (value === undefined) return undefined;
  const n = Number(value);
  if (value === true || !Number.isInteger(n) || n < 1 || n > 500) throw new UsageError('--servings needs a whole number from 1 to 500');
  return n;
}

function renderOptions(args, doc) {
  const book = isCookbook(doc);
  const paper = option(args.paper, PAPER_IDS, 'paper');
  if (book && paper && !BOOK_PAPER_IDS.includes(paper)) throw new UsageError(`--paper ${paper} is for single recipes; a cookbook prints on ${BOOK_PAPER_IDS.join(', ')}`);
  const servings = servingsOption(args.servings);
  if (book && servings) throw new UsageError('--servings scales one recipe; in a cookbook, set "scaleTo" in each recipe');
  return {
    theme: option(args.theme, THEME_IDS, 'theme'),
    paper,
    units: option(args.units, UNIT_MODES, 'units'),
    servings,
    webfonts: !args['no-webfonts'],
  };
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  switch (cmd) {
    case 'validate': {
      const doc = checked(file);
      const what = isCookbook(doc) ? `cookbook with ${doc.recipes.length} recipe${doc.recipes.length === 1 ? '' : 's'}` : 'recipe';
      process.stdout.write(`ok: ${file} is a valid ${what}\n`);
      return;
    }
    case 'render': {
      const doc = checked(file);
      const opts = renderOptions(args, doc);
      const theme = opts.theme || doc.theme || DEFAULT_THEME;
      const paper = opts.paper || doc.paper || DEFAULT_PAPER;
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, renderDocument(doc, { ...opts, theme, paper }));
      const pages = expectedPages(doc, paper);
      process.stdout.write(`wrote ${out}: theme ${theme}, paper ${PAPERS[paper].label}, ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const opts = renderOptions(args, doc);
      const themes = args.themes === 'all' ? THEME_IDS : typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : DEFAULT_PREVIEW;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { ...opts, themes }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
