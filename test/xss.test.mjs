// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheet, renderPreview } from '../skills/handwriting-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/handwriting-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/handwriting-md/scripts/lib/papers.mjs';
import { SCRIPT_IDS } from '../skills/handwriting-md/scripts/lib/scripts.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const FIELDS = ['title', 'name', 'lines'];
const LEVELS = ['letters', 'words', 'sentences'];

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b)\b/i, `${label}: injected tag`);
  assert.equal((html.match(/<svg\b/gi) || []).length, (html.match(/<svg class="row-svg" /g) || []).length, `${label}: injected svg`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, script, level, theme and paper are escaped', () => {
  let n = 0;
  for (const attack of ATTACKS) {
    for (const field of FIELDS) {
      for (const script of SCRIPT_IDS) {
        const doc = { script, level: LEVELS[n++ % 3], lines: ['a'], [field]: field === 'lines' ? [attack, `x ${attack}`] : attack };
        for (const theme of THEME_IDS) {
          for (const paper of PAPER_IDS) assertSafe(renderSheet(doc, { theme, paper }), `${field}/${script}/${theme}/${paper}: ${attack}`);
        }
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSheet({ script: 'latin-print', lines: ['a'], lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview({ script: 'arabic', title: ATTACKS[0], name: ATTACKS[2], lines: [ATTACKS[1], ATTACKS[3]] }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261202;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const lines = Array.from({ length: 1 + Math.floor(r() * 4) }, () => text(20));
    const doc = { script: SCRIPT_IDS[i % SCRIPT_IDS.length], level: LEVELS[i % 3], title: text(12), name: text(6), lines };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderSheet(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
