// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/recipe-md/scripts/recipe-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'recipe-md.mjs');
const ENGINE = path.join(root, 'skills', 'recipe-md', 'scripts', 'recipe-md.mjs');
const example = path.join(root, 'examples', 'dal-tadka.json');
const book = path.join(root, 'examples', 'family-cookbook.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'recipe-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const toast = { title: 'Toast', servings: 2, ingredients: [{ quantity: 2, item: 'slices of bread' }], method: ['Toast the bread.'] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is a valid recipe/);
  assert.match(run(['validate', book]).stdout, /valid cookbook with 6 recipes/);
  const bad = run(['validate', write('bad.json', { ...toast, title: '', theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(toast))]);
  assert.equal(bom.status, 0, bom.stderr);
  const missingRecipe = run(['validate', write('book.json', { title: 'B', recipes: ['nope.json'] })]);
  assert.equal(missingRecipe.status, 1);
  assert.match(missingRecipe.stderr, /no such file/);
});

test('render writes the HTML file; theme, paper, servings and units flags apply', () => {
  const out = path.join(tmp, 'out', 'card.html');
  const r = run(['render', example, '--theme', 'washoku', '--paper', '4x6', '--servings', '8', '--units', 'metric', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme washoku, paper 4×6 in card, 2 pages/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /theme-washoku paper-4x6/);
  assert.match(html, /@page\{size:152.4mm 101.6mm/);
  assert.match(html, /scaled from 4/);
  assert.match(html, /<span class="q">475<\/span> <span class="u" dir="auto">ml<\/span>/, '2 cups of dal for 8 is 475 ml');
});

test('render a cookbook: page count in the message; the 4x6 card and --servings are refused', () => {
  const out = path.join(tmp, 'book.html');
  const r = run(['render', book, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /8 pages/);
  assert.equal(run(['render', book, '--paper', '4x6']).status, 2);
  assert.equal(run(['render', book, '--servings', '4']).status, 2);
});

test('render defaults the output next to the input file and keeps the input', () => {
  const input = write('toast.json', toast);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'toast.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'grandma,seventies', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  const all = run(['preview', example, '--themes', 'all', '--out', out]);
  assert.match(all.stdout, /5 theme previews/);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--servings', 'two']).status, 2);
  assert.equal(run(['render', example, '--units', 'imperial']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
