// The writing systems. Each script names its teaching face, the guide it needs
// and the face's measures as fractions of the font size:
//   asc    top of tall letters above the baseline     xh   height of small letters
//   desc   depth of tails below the baseline          adv  average advance of a small letter
//   cap    average advance of a capital               single  a letter that stands alone
//   space  advance of a space
// The measures were read in Chromium from the fonts themselves. Licences: references/fonts.md.

const LATIN = /\p{Script=Latin}/u;
const CYRILLIC = /\p{Script=Cyrillic}/u;

export const SCRIPTS = {
  'latin-print': {
    label: 'Latin print', native: 'Latin', lang: 'en', dir: 'ltr', guide: 'lines', covers: LATIN,
    family: 'Andika', spec: 'Andika:wght@400;700', weight: 400,
    m: { asc: 0.79, xh: 0.498, desc: 0.25, adv: 0.56, cap: 0.72, single: 0.6, space: 0.27 },
  },
  'latin-cursive': {
    label: 'Latin cursive', native: 'Latin cursive', lang: 'en', dir: 'ltr', guide: 'lines', covers: LATIN,
    family: 'Playwrite US Trad', spec: 'Playwrite+US+Trad:wght@100..400', weight: 400,
    m: { asc: 1.03, xh: 0.519, desc: 0.53, adv: 0.64, cap: 1.05, single: 0.7, space: 0.3 },
  },
  'cyrillic-print': {
    label: 'Cyrillic print', native: 'Кириллица', lang: 'ru', dir: 'ltr', guide: 'lines', covers: CYRILLIC,
    family: 'Andika', spec: 'Andika:wght@400;700', weight: 400,
    m: { asc: 0.79, xh: 0.498, desc: 0.25, adv: 0.6, cap: 0.78, single: 0.66, space: 0.27 },
  },
  'cyrillic-cursive': {
    label: 'Cyrillic cursive', native: 'Пропись', lang: 'ru', dir: 'ltr', guide: 'lines', covers: CYRILLIC,
    family: 'Marck Script', spec: 'Marck+Script', weight: 400,
    m: { asc: 0.7, xh: 0.372, desc: 0.37, adv: 0.5, cap: 0.8, single: 0.56, space: 0.48 },
  },
  greek: {
    label: 'Greek', native: 'Ελληνικά', lang: 'el', dir: 'ltr', guide: 'lines', covers: /\p{Script=Greek}/u,
    family: 'Didact Gothic', spec: 'Didact+Gothic', weight: 400,
    m: { asc: 0.75, xh: 0.484, desc: 0.21, adv: 0.57, cap: 0.68, single: 0.6, space: 0.23 },
  },
  arabic: {
    label: 'Arabic', native: 'العربية', lang: 'ar', dir: 'rtl', guide: 'band', covers: /\p{Script=Arabic}/u,
    family: 'Noto Naskh Arabic', spec: 'Noto+Naskh+Arabic:wght@400..700', weight: 500,
    m: { asc: 0.78, xh: 0.42, desc: 0.36, adv: 0.5, cap: 0.5, single: 0.9, space: 0.23 },
  },
  hebrew: {
    label: 'Hebrew', native: 'עברית', lang: 'he', dir: 'rtl', guide: 'band', covers: /\p{Script=Hebrew}/u,
    family: 'Noto Sans Hebrew', spec: 'Noto+Sans+Hebrew:wght@400;700', weight: 400,
    m: { asc: 0.77, xh: 0.593, desc: 0.22, adv: 0.58, cap: 0.58, single: 0.66, space: 0.27 },
  },
  hiragana: {
    label: 'Hiragana', native: 'ひらがな', lang: 'ja', dir: 'ltr', guide: 'box', covers: /[\p{Script=Hiragana}ー]/u,
    family: 'Klee One', spec: 'Klee+One:wght@400;600', weight: 600,
    m: { asc: 0.785, xh: 0.785, desc: 0.085, adv: 1, cap: 1, single: 1, space: 0.35 },
  },
  katakana: {
    label: 'Katakana', native: 'カタカナ', lang: 'ja', dir: 'ltr', guide: 'box', covers: /[\p{Script=Katakana}ー]/u,
    family: 'Klee One', spec: 'Klee+One:wght@400;600', weight: 600,
    m: { asc: 0.785, xh: 0.785, desc: 0.085, adv: 1, cap: 1, single: 1, space: 0.35 },
  },
};
export const SCRIPT_IDS = Object.keys(SCRIPTS);

export const LEVELS = ['letters', 'words', 'sentences'];
export const DEFAULT_LEVEL = 'letters';

/** Height of the small letters in millimetres (lined scripts). */
export const SIZES = { small: 4, medium: 6, large: 9, xlarge: 13 };
/** Side of one square in millimetres (kana). */
export const BOXES = { small: 11, medium: 15, large: 20, xlarge: 26 };
export const SIZE_IDS = Object.keys(SIZES);
/** Letters start big; words and sentences start at a size a line can hold. */
export const DEFAULT_SIZE = { letters: 'large', words: 'medium', sentences: 'medium' };

/** The header words, by language. Unknown languages fall back to English. */
export const WORDS = {
  en: { sheet: 'Practice sheet', name: 'Name', date: 'Date', guides: { asc: 'ascender', xh: 'x-height', base: 'baseline' } },
  ru: { sheet: 'Пропись', name: 'Имя', date: 'Дата' },
  uk: { sheet: 'Пропис', name: 'Ім’я', date: 'Дата' },
  ar: { sheet: 'ورقة تدريب', name: 'الاسم', date: 'التاريخ' },
  he: { sheet: 'דף תרגול', name: 'שם', date: 'תאריך' },
  el: { sheet: 'Φύλλο εξάσκησης', name: 'Όνομα', date: 'Ημερομηνία' },
  ja: { sheet: 'れんしゅうシート', name: 'なまえ', date: 'ひづけ' },
  es: { sheet: 'Hoja de práctica', name: 'Nombre', date: 'Fecha' },
  fr: { sheet: 'Feuille d’écriture', name: 'Prénom', date: 'Date' },
  de: { sheet: 'Schreibblatt', name: 'Name', date: 'Datum' },
  pt: { sheet: 'Folha de caligrafia', name: 'Nome', date: 'Data' },
};

export function wordsFor(lang) {
  return WORDS[String(lang ?? 'en').toLowerCase().split('-')[0]] || WORDS.en;
}
