// Read a recipe or cookbook file. A cookbook may list recipe files by path;
// paths are read relative to the cookbook file.

import fs from 'node:fs';
import path from 'node:path';

export class LoadError extends Error {}

function readJSON(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new LoadError(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new LoadError(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Load a document. Cookbook entries that are paths become the recipe objects they name. */
export function loadDocument(file) {
  const doc = readJSON(file);
  if (doc && typeof doc === 'object' && Array.isArray(doc.recipes)) {
    const dir = path.dirname(file);
    doc.recipes = doc.recipes.map((r, i) => {
      if (typeof r !== 'string') return r;
      if (!/\.json$/i.test(r)) throw new LoadError(`recipes[${i}]: "${r}" is not a .json file`);
      const loaded = readJSON(path.resolve(dir, r));
      if (loaded && typeof loaded === 'object' && 'recipes' in loaded) throw new LoadError(`recipes[${i}]: ${r} is a cookbook; list recipe files only`);
      return loaded;
    });
  }
  return doc;
}
