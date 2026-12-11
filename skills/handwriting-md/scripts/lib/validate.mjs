// Validate a practice sheet document. Zero dependencies: this mirrors
// schema/handwriting-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './papers.mjs';
import { SCRIPTS, SCRIPT_IDS, LEVELS, SIZE_IDS, SIZES, DEFAULT_LEVEL, DEFAULT_SIZE } from './scripts.mjs';
import { layout, widthEm, unitsOf, PAGE } from './layout.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { title: 60, name: 40 };
export const LINE_LIMIT = 120;
export const MAX_LINES = 40;
export const REQUIRED = ['script', 'lines'];
const FIELDS = ['$schema', 'title', 'name', 'script', 'level', 'size', 'lines', 'theme', 'paper', 'lang'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const LETTER = /\p{L}/u;
const MANY_PAGES = 4;

const oneOf = (doc, key, allowed, errors) => {
  if (typeof doc[key] === 'string' && !allowed.includes(doc[key])) {
    errors.push(`"${key}" is "${doc[key]}"; use one of: ${allowed.join(', ')}`);
  }
};

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one JSON object'], warnings };
  }
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.script !== 'string' || doc.script.trim() === '') {
    errors.push(`"script" is required; use one of: ${SCRIPT_IDS.join(', ')}`);
  } else oneOf(doc, 'script', SCRIPT_IDS, errors);
  for (const key of ['$schema', 'title', 'name', 'level', 'size', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) {
      errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
    }
  }
  oneOf(doc, 'level', LEVELS, errors);
  oneOf(doc, 'size', SIZE_IDS, errors);
  oneOf(doc, 'theme', THEME_IDS, errors);
  oneOf(doc, 'paper', PAPER_IDS, errors);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) {
    errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "ru" or "ar"`);
  }
  if (!Array.isArray(doc.lines) || doc.lines.length === 0) {
    errors.push('"lines" is required: a list with at least one line of text to practise');
  } else {
    if (doc.lines.length > MAX_LINES) errors.push(`"lines" has ${doc.lines.length} entries; the limit is ${MAX_LINES}. Split the practice into two sheets.`);
    doc.lines.forEach((line, i) => {
      if (typeof line !== 'string' || line.trim() === '') errors.push(`line ${i + 1} must be non-empty text`);
      else if (charCount(line) > LINE_LIMIT) errors.push(`line ${i + 1} has ${charCount(line)} characters; the limit is ${LINE_LIMIT}`);
    });
  }
  if (errors.length) return { errors, warnings };

  // Advice. None of this blocks the render.
  const script = SCRIPTS[doc.script];
  doc.lines.forEach((line, i) => {
    const strangers = [...new Set([...line].filter((ch) => LETTER.test(ch) && !script.covers.test(ch)))];
    if (strangers.length) {
      warnings.push(`line ${i + 1} has letters outside ${script.label} (${strangers.slice(0, 5).join(' ')}); they print in a fallback face. Check "script".`);
    }
  });
  const level = doc.level || DEFAULT_LEVEL;
  const size = doc.size || DEFAULT_SIZE[level];
  const paper = PAPERS[doc.paper || DEFAULT_PAPER];
  if (script.guide !== 'box') {
    const F = SIZES[size] / script.m.xh;
    const room = paper.w - 2 * PAGE.padX - PAGE.gutter - 2 * PAGE.inset;
    const long = unitsOf(doc.lines, level).flatMap((u) => u.split(' ')).find((w) => widthEm(w, script.m) * F > room);
    if (long) warnings.push(`"${long}" is wider than a row at size ${size}; it shrinks to fit. Use a smaller "size".`);
  }
  const pages = layout(doc, paper).pages.length;
  if (pages > MANY_PAGES) warnings.push(`the sheet runs to ${pages} pages. Use fewer lines or a smaller "size" for a shorter sheet.`);
  return { errors, warnings };
}
