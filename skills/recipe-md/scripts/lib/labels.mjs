// Printed labels in the recipe's language. A recipe can override any label
// with its own "labels" object. Languages not listed here fall back to English.

export const LABELS = {
  en: {
    ingredients: 'Ingredients', method: 'Method', tips: 'Tips', serves: 'Serves', makes: 'Makes',
    prep: 'Prep', cook: 'Cook', rest: 'Rest', total: 'Total', oven: 'Oven', fan: 'fan',
    nutrition: 'Nutrition per {per}', scaledFrom: 'scaled from {n}', contents: 'Contents', notes: 'Notes',
    toMetric: 'Amounts converted to metric and rounded.', toUs: 'Amounts converted to US measures and rounded.',
    kept: 'Some amounts stay as written: no safe conversion.', approx: '≈ rounded to the nearest eighth.',
    hours: '{h} h', minutes: '{m} min', front: 'Front', back: 'Back', noteSep: ', ',
  },
  pt: {
    ingredients: 'Ingredientes', method: 'Modo de fazer', tips: 'Dicas', serves: 'Doses', makes: 'Rende',
    prep: 'Preparação', cook: 'Cozedura', rest: 'Repouso', total: 'Total', oven: 'Forno', fan: 'ventilado',
    nutrition: 'Valores nutricionais por {per}', scaledFrom: 'ajustado de {n}', contents: 'Índice', notes: 'Notas',
    toMetric: 'Quantidades convertidas para o sistema métrico e arredondadas.', toUs: 'Quantidades convertidas para medidas americanas e arredondadas.',
    kept: 'Algumas quantidades ficam como escritas: não há conversão segura.', approx: '≈ arredondado ao oitavo mais próximo.',
    hours: '{h} h', minutes: '{m} min', front: 'Frente', back: 'Verso',
  },
  es: {
    ingredients: 'Ingredientes', method: 'Preparación', tips: 'Consejos', serves: 'Raciones', makes: 'Rinde',
    prep: 'Preparación', cook: 'Cocción', rest: 'Reposo', total: 'Total', oven: 'Horno', fan: 'con ventilador',
    nutrition: 'Información nutricional por {per}', scaledFrom: 'ajustado de {n}', contents: 'Índice', notes: 'Notas',
    toMetric: 'Cantidades convertidas al sistema métrico y redondeadas.', toUs: 'Cantidades convertidas a medidas de EE. UU. y redondeadas.',
    kept: 'Algunas cantidades quedan como están: no hay conversión segura.', approx: '≈ redondeado al octavo más cercano.',
    hours: '{h} h', minutes: '{m} min', front: 'Anverso', back: 'Reverso',
  },
  fr: {
    ingredients: 'Ingrédients', method: 'Préparation', tips: 'Astuces', serves: 'Portions', makes: 'Donne',
    prep: 'Préparation', cook: 'Cuisson', rest: 'Repos', total: 'Total', oven: 'Four', fan: 'chaleur tournante',
    nutrition: 'Valeurs nutritionnelles par {per}', scaledFrom: 'adapté de {n}', contents: 'Sommaire', notes: 'Notes',
    toMetric: 'Quantités converties en unités métriques et arrondies.', toUs: 'Quantités converties en mesures américaines et arrondies.',
    kept: 'Certaines quantités restent telles quelles : pas de conversion sûre.', approx: '≈ arrondi au huitième le plus proche.',
    hours: '{h} h', minutes: '{m} min', front: 'Recto', back: 'Verso',
  },
  it: {
    ingredients: 'Ingredienti', method: 'Procedimento', tips: 'Consigli', serves: 'Porzioni', makes: 'Dosi per',
    prep: 'Preparazione', cook: 'Cottura', rest: 'Riposo', total: 'Totale', oven: 'Forno', fan: 'ventilato',
    nutrition: 'Valori nutrizionali per {per}', scaledFrom: 'adattato da {n}', contents: 'Indice', notes: 'Note',
    toMetric: 'Quantità convertite nel sistema metrico e arrotondate.', toUs: 'Quantità convertite in misure americane e arrotondate.',
    kept: 'Alcune quantità restano come scritte: nessuna conversione sicura.', approx: '≈ arrotondato all’ottavo più vicino.',
    hours: '{h} h', minutes: '{m} min', front: 'Fronte', back: 'Retro',
  },
  de: {
    ingredients: 'Zutaten', method: 'Zubereitung', tips: 'Tipps', serves: 'Portionen', makes: 'Ergibt',
    prep: 'Vorbereitung', cook: 'Garzeit', rest: 'Ruhezeit', total: 'Gesamt', oven: 'Ofen', fan: 'Umluft',
    nutrition: 'Nährwerte pro {per}', scaledFrom: 'umgerechnet von {n}', contents: 'Inhalt', notes: 'Notizen',
    toMetric: 'Mengen ins metrische System umgerechnet und gerundet.', toUs: 'Mengen in US-Maße umgerechnet und gerundet.',
    kept: 'Einige Mengen bleiben wie geschrieben: keine sichere Umrechnung.', approx: '≈ auf das nächste Achtel gerundet.',
    hours: '{h} Std.', minutes: '{m} Min.', front: 'Vorderseite', back: 'Rückseite',
  },
  ar: {
    ingredients: 'المكوّنات', method: 'طريقة التحضير', tips: 'نصائح', serves: 'تكفي', makes: 'الكمية',
    prep: 'التحضير', cook: 'الطهي', rest: 'الراحة', total: 'المجموع', oven: 'الفرن', fan: 'بالمروحة',
    nutrition: 'القيم الغذائية لكل {per}', scaledFrom: 'معدّلة من {n}', contents: 'المحتويات', notes: 'ملاحظات',
    toMetric: 'حُوّلت الكميات إلى النظام المتري وقُرّبت.', toUs: 'حُوّلت الكميات إلى المقاييس الأمريكية وقُرّبت.',
    kept: 'بقيت بعض الكميات كما كُتبت: لا يوجد تحويل آمن.', approx: '≈ مقرّبة إلى أقرب ثُمن.',
    hours: '{h} س', minutes: '{m} د', front: 'الوجه', back: 'الظهر', noteSep: '، ',
  },
  ja: {
    ingredients: '材料', method: '作り方', tips: 'コツ', serves: '人数', makes: '分量',
    prep: '下準備', cook: '加熱', rest: '休ませる', total: '合計', oven: 'オーブン', fan: 'ファン',
    nutrition: '{per}あたりの栄養', scaledFrom: '元は{n}', contents: '目次', notes: 'メモ',
    toMetric: '分量はメートル法に換算し、丸めています。', toUs: '分量は米国式に換算し、丸めています。',
    kept: '安全に換算できない分量は元のままです。', approx: '≈ は8分の1単位に丸めた値です。',
    hours: '{h}時間', minutes: '{m}分', front: '表', back: '裏', noteSep: '、',
  },
};

export const LABEL_KEYS = Object.keys(LABELS.en);

/** Labels for a language tag, with the recipe's own overrides on top. */
export function labelsFor(lang, overrides = {}) {
  const base = LABELS[String(lang || 'en').toLowerCase().split('-')[0]] || LABELS.en;
  return { ...LABELS.en, ...base, ...overrides };
}

/** Fill {name} slots in a label. */
export function fill(label, values) {
  return String(label).replace(/\{(\w+)\}/g, (m, k) => (values[k] !== undefined ? String(values[k]) : m));
}

/** Minutes to "1 h 15 min" in the recipe's language. */
export function duration(minutes, L) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const parts = [];
  if (h) parts.push(fill(L.hours, { h }));
  if (m || !h) parts.push(fill(L.minutes, { m }));
  return parts.join(' ');
}
