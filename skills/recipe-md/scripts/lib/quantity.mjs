// Quantities: parse, scale with exact fractions, convert units, format.
//
// Amounts are exact rationals { n, d }. Scaling multiplies by wanted/servings,
// so 1/3 cup for 4 people becomes exactly 2/3 cup for 8. Conversion between
// metric and US customary follows the table in references/units.md:
//   - mass converts to mass, volume to volume, length to length. Never across:
//     a cup of flour stays a volume, because its weight depends on the flour.
//   - spoons (tsp, tbsp) stay spoons in both systems.
//   - a unit the engine does not know (clove, pinch, can, "colher") is scaled,
//     never converted.
//   - when rounding to a kitchen measure would be off by more than 10 %, the
//     original amount and unit stay.

const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};

/** A reduced fraction. */
export function frac(n, d = 1) {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
export const mul = (a, b) => frac(a.n * b.n, a.d * b.d);
export const value = (f) => f.n / f.d;

export const GLYPHS = {
  '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘',
  '1/6': '⅙', '5/6': '⅚', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞',
};
const FROM_GLYPH = Object.fromEntries(Object.entries(GLYPHS).map(([k, v]) => [v, k]));
const GLYPH_RE = new RegExp(`[${Object.values(GLYPHS).join('')}]`, 'g');

/** A decimal number to a fraction. 0.33 and 0.67 read as thirds; other decimals stay exact. */
function fromDecimal(x) {
  const s = String(x);
  if (/e/i.test(s)) return null;
  const places = (s.split('.')[1] || '').length;
  if (places >= 2) {
    for (const d of [3, 6]) {
      const n = Math.round(x * d);
      if (n % d !== 0 && Math.abs(x * d - n) <= 0.03) return frac(n, d);
    }
  }
  const d = 10 ** places;
  return frac(Math.round(x * d), d);
}

/** Parse one amount: 2, 1.5, "1,5", "1 1/2", "1½", "¾". Null when it is not a number. */
function parseOne(text) {
  const s = String(text).trim().replace(GLYPH_RE, (g) => ` ${FROM_GLYPH[g]}`).replace(/\s+/g, ' ').trim();
  let m = s.match(/^(\d+)(?: (\d+)\/(\d+))?$/);
  if (m) {
    const whole = Number(m[1]);
    if (!m[2]) return frac(whole);
    const [n, d] = [Number(m[2]), Number(m[3])];
    return d ? frac(whole * d + n, d) : null;
  }
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return Number(m[2]) ? frac(Number(m[1]), Number(m[2])) : null;
  m = s.match(/^\d*[.,]\d+$/);
  if (m) return fromDecimal(Number(s.replace(',', '.')));
  return null;
}

/**
 * Parse a quantity: a number, or text such as "1 1/2", "½", "0,25" or a range "2-3".
 * Returns { lo, hi } (hi only for ranges) or null when the text is not an amount.
 */
export function parseQuantity(q) {
  if (typeof q === 'number') {
    if (!Number.isFinite(q) || q <= 0) return null;
    const f = fromDecimal(q);
    return f ? { lo: f } : null;
  }
  if (typeof q !== 'string') return null;
  const parts = q.trim().split(/\s*(?:-|–|—|to)\s*/);
  if (parts.length > 2) return null;
  const lo = parseOne(parts[0]);
  if (!lo || lo.n <= 0) return null;
  if (parts.length === 1) return { lo };
  const hi = parseOne(parts[1]);
  if (!hi || value(hi) <= value(lo)) return null;
  return { lo, hi };
}

// ---------------------------------------------------------------------------
// Units. `base` is grams for mass, millilitres for volume, millimetres for length.

export const UNITS = {
  g: { dim: 'mass', sys: 'metric', base: 1 },
  kg: { dim: 'mass', sys: 'metric', base: 1000 },
  oz: { dim: 'mass', sys: 'us', base: 28.349523125 },
  lb: { dim: 'mass', sys: 'us', base: 453.59237 },
  stick: { dim: 'mass', sys: 'us', base: 113.3980925, plural: 'sticks' },
  ml: { dim: 'volume', sys: 'metric', base: 1 },
  cl: { dim: 'volume', sys: 'metric', base: 10 },
  dl: { dim: 'volume', sys: 'metric', base: 100 },
  l: { dim: 'volume', sys: 'metric', base: 1000 },
  tsp: { dim: 'volume', sys: 'spoon', base: 4.92892159375 },
  tbsp: { dim: 'volume', sys: 'spoon', base: 14.78676478125 },
  cup: { dim: 'volume', sys: 'us', base: 236.5882365, plural: 'cups' },
  'fl oz': { dim: 'volume', sys: 'us', base: 29.5735295625 },
  pint: { dim: 'volume', sys: 'us', base: 473.176473, plural: 'pints' },
  quart: { dim: 'volume', sys: 'us', base: 946.352946, plural: 'quarts' },
  mm: { dim: 'length', sys: 'metric', base: 1 },
  cm: { dim: 'length', sys: 'metric', base: 10 },
  in: { dim: 'length', sys: 'us', base: 25.4 },
};

const ALIASES = {
  gram: 'g', grams: 'g', gr: 'g', kilogram: 'kg', kilograms: 'kg', kilo: 'kg', kilos: 'kg',
  ounce: 'oz', ounces: 'oz', pound: 'lb', pounds: 'lb', lbs: 'lb', sticks: 'stick',
  milliliter: 'ml', milliliters: 'ml', millilitre: 'ml', millilitres: 'ml',
  centiliter: 'cl', centilitre: 'cl', deciliter: 'dl', decilitre: 'dl',
  liter: 'l', liters: 'l', litre: 'l', litres: 'l', lt: 'l',
  teaspoon: 'tsp', teaspoons: 'tsp', tsps: 'tsp', tablespoon: 'tbsp', tablespoons: 'tbsp', tbsps: 'tbsp', tbs: 'tbsp', tbl: 'tbsp',
  cups: 'cup', 'fl. oz': 'fl oz', floz: 'fl oz', 'fluid ounce': 'fl oz', 'fluid ounces': 'fl oz',
  pints: 'pint', pt: 'pint', quarts: 'quart', qt: 'quart',
  millimeter: 'mm', millimetre: 'mm', centimeter: 'cm', centimeters: 'cm', centimetre: 'cm', centimetres: 'cm',
  inch: 'in', inches: 'in',
};

/** The unit key for what the cook wrote, or null when the engine does not know it. */
export function unitKey(unit) {
  if (typeof unit !== 'string') return null;
  const u = unit.trim().toLowerCase().replace(/\.$/, '').replace(/\s+/g, ' ');
  if (UNITS[u]) return u;
  return ALIASES[u] || null;
}

// Kitchen measures for US results: the fractions a measuring set holds.
const CUP_STEPS = [frac(0), frac(1, 4), frac(1, 3), frac(1, 2), frac(2, 3), frac(3, 4)];
const QUARTERS = [frac(0), frac(1, 4), frac(1, 2), frac(3, 4)];
const HALVES = [frac(0), frac(1, 2)];

/** Round x to whole + the nearest step. Returns a fraction. */
function toSteps(x, steps) {
  let best = null;
  for (let whole = Math.max(0, Math.floor(x) - 1); whole <= Math.floor(x) + 1; whole++) {
    for (const s of steps) {
      const f = frac(whole * s.d + s.n, s.d);
      if (f.n > 0 && (!best || Math.abs(value(f) - x) < Math.abs(value(best) - x))) best = f;
    }
  }
  return best;
}

/** Round a metric amount to a sensible kitchen precision. */
function roundMetric(x, dim) {
  if (dim === 'length') return Math.round(x * 2) / 2;
  if (x < 10) return Math.round(x * 2) / 2;
  if (x < 50) return Math.round(x);
  if (x < 500) return Math.round(x / 5) * 5;
  return Math.round(x / 10) * 10;
}

const TOLERANCE = 0.1;
const ok = (exact, rounded) => rounded > 0 && Math.abs(rounded - exact) / exact <= TOLERANCE;

/** One amount in base units to metric: { amount: number, unit }. */
function metricOf(base, dim) {
  if (dim === 'mass') return base >= 1000 ? { amount: Math.round(base / 50) / 20, unit: 'kg' } : { amount: roundMetric(base, dim), unit: 'g' };
  if (dim === 'volume') return base >= 1000 ? { amount: Math.round(base / 50) / 20, unit: 'l' } : { amount: roundMetric(base, dim), unit: 'ml' };
  return { amount: roundMetric(base / 10, dim), unit: 'cm' };
}

/** One amount in base units to US measures: { amount: fraction, unit }. */
function usOf(base, dim) {
  if (dim === 'mass') {
    const oz = base / UNITS.oz.base;
    if (oz >= 16) return { amount: toSteps(oz / 16, QUARTERS), unit: 'lb' };
    return { amount: toSteps(oz, oz < 4 ? QUARTERS : HALVES), unit: 'oz' };
  }
  if (dim === 'volume') {
    const cups = base / UNITS.cup.base;
    if (cups >= 0.25) return { amount: toSteps(cups, CUP_STEPS), unit: 'cup' };
    const tbsp = base / UNITS.tbsp.base;
    if (tbsp >= 1) return { amount: toSteps(tbsp, HALVES), unit: 'tbsp' };
    return { amount: toSteps(base / UNITS.tsp.base, QUARTERS), unit: 'tsp' };
  }
  return { amount: toSteps(base / UNITS.in.base, QUARTERS), unit: 'in' };
}

/**
 * Small US volumes read better one size down, exactly: 3/4 tbsp is 2 1/4 tsp,
 * 1/8 cup is 2 tbsp. Only for amounts the cook wrote in US measures.
 */
function tidyUs(q, unit) {
  const small = (f) => value(f) < 1 && !(f.n === 1 && f.d === 2);
  const all = [q.lo, q.hi].filter(Boolean);
  if (unit === 'tbsp' && all.every(small)) return { q: { lo: mul(q.lo, frac(3)), hi: q.hi && mul(q.hi, frac(3)) }, unit: 'tsp' };
  if (unit === 'cup' && all.every((f) => value(f) < 0.25)) return { q: { lo: mul(q.lo, frac(16)), hi: q.hi && mul(q.hi, frac(16)) }, unit: 'tbsp' };
  return { q, unit };
}

/**
 * Scale and convert one ingredient amount.
 *   q      parsed quantity { lo, hi }
 *   unit   the unit as the cook wrote it (may be empty or unknown)
 *   factor fraction wanted / servings
 *   units  'as-written' | 'metric' | 'us'
 * Returns { lo, hi, unit, known, converted, kept } where lo/hi are fractions
 * (or numbers for metric results) and kept means "no safe conversion".
 */
export function convertAmount(q, unit, factor, units = 'as-written') {
  const key = unitKey(unit);
  let scaled = { lo: mul(q.lo, factor), hi: q.hi ? mul(q.hi, factor) : undefined };
  const same = { ...scaled, unit: key || unit || '', known: Boolean(key), converted: false, kept: false };
  if (!key) return same;
  const def = UNITS[key];
  const target = units === 'metric' ? 'metric' : units === 'us' ? 'us' : null;
  if (!target || def.sys === 'spoon' || def.sys === target) {
    if (def.sys !== 'metric' && (units === 'us' || units === 'as-written')) {
      const t = tidyUs(scaled, key);
      return { ...same, lo: t.q.lo, hi: t.q.hi, unit: t.unit };
    }
    return same;
  }
  const convertOne = (f) => {
    const base = value(f) * def.base;
    const r = target === 'metric' ? metricOf(base, def.dim) : usOf(base, def.dim);
    const back = (typeof r.amount === 'number' ? r.amount : value(r.amount)) * UNITS[r.unit].base;
    return { ...r, ok: ok(base, back) };
  };
  const lo = convertOne(scaled.lo);
  const hi = scaled.hi ? convertOne(scaled.hi) : null;
  if (!lo.ok || (hi && (!hi.ok || hi.unit !== lo.unit))) return { ...same, kept: true };
  return { lo: lo.amount, hi: hi?.amount, unit: lo.unit, known: true, converted: true, kept: false };
}

// ---------------------------------------------------------------------------
// Formatting.

const METRIC_DECIMAL = new Set(['g', 'ml', 'cl', 'mm', 'cm']);

function decimal(x, lang) {
  return new Intl.NumberFormat(numberLocale(lang), { maximumFractionDigits: 2, useGrouping: false, numberingSystem: 'latn' }).format(x);
}

function numberLocale(lang) {
  try {
    return Intl.NumberFormat.supportedLocalesOf([lang]).length ? lang : 'en';
  } catch {
    return 'en';
  }
}

/** Snap a fraction to the nearest eighth when no glyph shows it exactly. */
function snap(f) {
  if (f.d === 1 || GLYPHS[`${f.n % f.d}/${f.d}`]) return { f, approx: false };
  const eighths = Math.max(1, Math.round(value(f) * 8));
  return { f: frac(eighths, 8), approx: true };
}

/**
 * One amount as parts: { whole, num, den, text, approx }. `text` uses
 * fraction glyphs (1½); the HTML renderer builds its own fraction from num/den.
 */
export function amountParts(amount, unit, lang = 'en') {
  if (typeof amount === 'number' || METRIC_DECIMAL.has(unit) || (['kg', 'l', 'dl'].includes(unit) && ![1, 2, 4].includes(amount.d))) {
    const x = typeof amount === 'number' ? amount : value(amount);
    const r = METRIC_DECIMAL.has(unit) ? roundMetric(x, unit === 'mm' || unit === 'cm' ? 'length' : 'mass') : Math.round(x * 100) / 100;
    const text = decimal(r, lang);
    return { whole: text, num: 0, den: 0, text, approx: false };
  }
  const { f, approx } = snap(amount);
  const whole = Math.floor(f.n / f.d);
  const num = f.n % f.d;
  const glyph = num ? GLYPHS[`${num}/${f.d}`] : '';
  const text = `${approx ? '≈' : ''}${whole || !num ? whole : ''}${glyph}`;
  return { whole: whole || !num ? String(whole) : '', num, den: num ? f.d : 0, text, approx };
}

/** Display name for a unit key and amount. Unknown units show as written. */
export function unitLabel(unit, amount) {
  const def = UNITS[unit];
  if (!def) return unit || '';
  const many = typeof amount === 'number' ? amount > 1 : value(amount) > 1;
  return many && def.plural ? def.plural : unit;
}

/** Plain-text quantity, for tests and the CLI: "1½ cups", "2–3 tbsp", "≈⅜ tsp". */
export function formatQuantity(res, lang = 'en') {
  const lo = amountParts(res.lo, res.unit, lang).text;
  const hi = res.hi !== undefined ? amountParts(res.hi, res.unit, lang).text : '';
  const amount = hi ? `${lo}–${hi}` : lo;
  const u = unitLabel(res.unit, res.hi ?? res.lo);
  return u ? `${amount} ${u}` : amount;
}

/** Oven temperature in the chosen system, rounded to 5 degrees. */
export function ovenTemp(oven, units = 'as-written') {
  const from = oven.unit === 'F' ? 'F' : 'C';
  const to = units === 'metric' ? 'C' : units === 'us' ? 'F' : from;
  let t = oven.temp;
  if (to !== from) t = to === 'F' ? (t * 9) / 5 + 32 : ((t - 32) * 5) / 9;
  if (to !== from) t = Math.round(t / 5) * 5;
  return { temp: t, unit: to, converted: to !== from };
}
