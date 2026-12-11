// Engine tests: validation, layout, rendering, direction, joining, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, MAX_LINES, LINE_LIMIT } from '../skills/handwriting-md/scripts/lib/validate.mjs';
import { renderSheet, renderPreview, pageCount } from '../skills/handwriting-md/scripts/lib/render.mjs';
import { layout, graphemes, unitsOf, wrap, widthEm, PAGE } from '../skills/handwriting-md/scripts/lib/layout.mjs';
import { SCRIPTS, SCRIPT_IDS, LEVELS, SIZE_IDS, SIZES, BOXES, wordsFor } from '../skills/handwriting-md/scripts/lib/scripts.mjs';
import { textDir, langDir, esc } from '../skills/handwriting-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/handwriting-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS, PREVIEW_THEMES } from '../skills/handwriting-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { script: 'latin-print', lines: ['a b c'] };
const count = (html, re) => (html.match(re) || []).length;

test('there are at least five examples, every one valid and free of warnings', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)), { errors: [], warnings: [] }, f);
});

test('the examples cover every guide kind and both directions', () => {
  const scripts = new Set(examples.map((f) => load(f).script));
  for (const id of ['latin-print', 'latin-cursive', 'cyrillic-cursive', 'greek', 'arabic', 'hebrew', 'hiragana', 'katakana']) assert.ok(scripts.has(id), id);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ lines: ['a'] }).errors.join(), /"script" is required/);
  assert.match(validate({ script: 'latin-print' }).errors.join(), /"lines" is required/);
  assert.match(validate({ ...base, lines: [] }).errors.join(), /"lines" is required/);
  assert.match(validate({ ...base, lines: ['a', '  '] }).errors.join(), /line 2 must be non-empty text/);
  assert.match(validate({ ...base, lines: ['a', 5] }).errors.join(), /line 2 must be non-empty text/);
  assert.match(validate({ ...base, lines: Array(MAX_LINES + 1).fill('a') }).errors.join(), /the limit is 40/);
  assert.match(validate({ ...base, lines: ['x'.repeat(LINE_LIMIT + 1)] }).errors.join(), /line 1 has 121 characters/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(61) }).errors.join(), /61 characters; the limit is 60/);
  assert.match(validate({ ...base, script: 'runic' }).errors.join(), /"script" is "runic"; use one of: latin-print/);
  assert.match(validate({ ...base, level: 'essay' }).errors.join(), /"level" is "essay"/);
  assert.match(validate({ ...base, size: 'huge' }).errors.join(), /"size" is "huge"/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, name: 5 }).errors.join(), /"name" must be text/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate warns about the wrong script, a word too wide, and a long sheet', () => {
  assert.match(validate({ script: 'cyrillic-print', lines: ['cat'] }).warnings.join(), /line 1 has letters outside Cyrillic print/);
  assert.match(validate({ script: 'latin-print', level: 'words', size: 'xlarge', lines: ['extraordinarily'] }).warnings.join(), /wider than a row at size xlarge/);
  assert.match(validate({ ...base, lines: Array(40).fill('a b c d') }).warnings.join(), /runs to \d+ pages/);
  assert.deepEqual(validate({ script: 'hiragana', lines: ['ラーメン'] }).warnings.length, 1);
  assert.deepEqual(validate({ script: 'katakana', lines: ['ラーメン'] }).warnings, []);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, name: '🌱'.repeat(40) }).errors, []);
  assert.equal(validate({ ...base, name: '🌱'.repeat(41) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/handwriting-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/handwriting-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/handwriting-md.schema.json to skills/handwriting-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.script.enum, SCRIPT_IDS);
  assert.deepEqual(schema.properties.level.enum, LEVELS);
  assert.deepEqual(schema.properties.size.enum, SIZE_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.equal(schema.properties.lines.maxItems, MAX_LINES);
  assert.equal(schema.properties.lines.items.maxLength, LINE_LIMIT);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
});

test('layout helpers: graphemes, units, wrapping', () => {
  assert.deepEqual(graphemes('é👩‍👧が'), ['é', '👩‍👧', 'が']);
  assert.deepEqual(graphemes('بِ'), ['بِ'], 'an Arabic mark stays with its letter');
  assert.deepEqual(unitsOf(['a b', ' Cc  d '], 'letters'), ['a', 'b', 'Cc', 'd']);
  assert.deepEqual(unitsOf(['red fox', ''], 'words'), ['red fox']);
  const m = SCRIPTS['latin-print'].m;
  assert.deepEqual(wrap('the cat sat on the mat', 6.5, m), ['the cat sat', 'on the mat']);
  assert.deepEqual(wrap('incomprehensibilities', 3, m), ['incomprehensibilities'], 'a long word stays whole');
  assert.ok(widthEm('M', m) > widthEm('a', m));
});

test('layout: letters make copy rows, sentences make model, trace and blank rows', () => {
  const a4 = PAPERS.a4;
  const letters = layout({ script: 'latin-print', lines: ['a b'] }, a4);
  assert.equal(letters.pages.length, 1);
  assert.deepEqual(letters.pages[0].map((r) => r.kind), ['copy', 'copy']);
  assert.ok(letters.pages[0][0].traces >= 2 && letters.pages[0][0].traces <= 5);
  assert.deepEqual(letters.pages[0].map((r) => r.no), [1, 2]);
  const s = layout({ script: 'latin-print', level: 'sentences', lines: ['The cat sat on the mat.'] }, a4);
  assert.deepEqual(s.pages[0].map((r) => r.kind), ['model', 'trace', 'blank']);
  const long = layout({ script: 'latin-print', level: 'sentences', size: 'large', lines: ['The quick brown fox jumps over the lazy dog today.'] }, a4);
  const kinds = long.pages.flat().map((r) => r.kind);
  assert.ok(kinds.length >= 6 && kinds.length % 3 === 0, 'a wrapped sentence keeps the three parts');
  assert.equal(kinds.filter((k) => k === 'model').length, kinds.length / 3);
});

test('layout: the model and the traces keep to their share of a copy row', () => {
  for (const id of SCRIPT_IDS.filter((s) => SCRIPTS[s].guide !== 'box')) {
    for (const size of SIZE_IDS) {
      const plan = layout({ script: id, size, lines: ['a'] }, PAPERS.a4);
      const row = plan.pages[0][0];
      if (row.kind !== 'copy') continue;
      const used = PAGE.inset + row.traces * row.slot + row.max;
      assert.ok(used <= plan.geo.inner + 0.01, `${id}/${size}: ${used} of ${plan.geo.inner}`);
      assert.ok(row.max < row.slot, 'a copy is narrower than its slot, so copies never touch');
    }
  }
});

test('layout: the row height follows the size, and rows never pass the page', () => {
  for (const paper of PAPER_IDS) {
    for (const id of SCRIPT_IDS) {
      for (const size of SIZE_IDS) {
        const plan = layout({ script: id, size, lines: Array(12).fill(id.includes('kana') ? 'あ い' : 'a b') }, PAPERS[paper]);
        if (plan.geo.kind === 'box') assert.equal(plan.geo.S, BOXES[size]);
        else assert.ok(Math.abs(plan.geo.F * SCRIPTS[id].m.xh - SIZES[size]) < 1e-9, 'x-height in mm');
        for (const page of plan.pages) {
          const used = page.reduce((sum, r) => sum + r.h, 0);
          assert.ok(used <= plan.capacity + 0.01, `${id}/${size}/${paper}: ${used} of ${plan.capacity}`);
        }
        assert.equal(plan.pages.flat().length, 24);
      }
    }
  }
});

test('layout: kana rows are squares; a short unit repeats, a long one wraps', () => {
  const plan = layout({ script: 'hiragana', size: 'large', lines: ['あ'] }, PAPERS.a4);
  const row = plan.pages[0][0];
  assert.equal(row.cells.length, plan.geo.n);
  assert.equal(plan.geo.n, Math.floor((210 - 2 * PAGE.padX - PAGE.gutter) / 20));
  assert.deepEqual(row.cells.slice(0, 3).map((c) => c.mode), ['model', 'trace', 'trace']);
  assert.equal(row.cells.at(-1).mode, 'empty');
  const s = layout({ script: 'hiragana', level: 'sentences', size: 'large', lines: ['きょうは いい てんきです'] }, PAPERS.a4);
  assert.deepEqual(s.pages[0].map((r) => r.cells[0].mode), ['model', 'model', 'trace', 'trace', 'empty', 'empty']);
});

test('render: one sheet per page, the right page size, theme CSS, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderSheet(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal(count(html, /<section class="sheet /g), 1);
      assert.match(html, new RegExp(`class="sheet theme-${theme} guide-lines"`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Latin print practice sheet<\/title>/);
    }
  }
  const two = { script: 'latin-print', lines: Array(12).fill('a') };
  assert.equal(pageCount(two, 'a4'), 2);
  const html = renderSheet(two);
  assert.equal(count(html, /<section class="sheet /g), 2);
  assert.match(html, /1 \/ 2/);
  assert.match(html, /2 \/ 2/);
});

test('render: a row fades from a solid model to dotted traces to empty space', () => {
  const html = renderSheet({ script: 'latin-print', lines: ['a'] });
  const row = html.match(/<svg class="row-svg".*?<\/svg>/s)[0];
  const classes = [...row.matchAll(/<text class="glyph ([^"]+)"/g)].map((m) => m[1]);
  assert.equal(classes[0], 'model');
  assert.deepEqual(classes.slice(1), classes.slice(1).map((_, i) => `trace fade-${i + 1}`));
  assert.ok(classes.length >= 3);
  const xs = [...row.matchAll(/<text class="glyph [^"]+" x="([\d.]+)"/g)].map((m) => +m[1]);
  assert.deepEqual(xs, [...xs].sort((a, b) => a - b), 'left to right');
  const width = +row.match(/viewBox="0 0 ([\d.]+)/)[1];
  assert.ok(xs.at(-1) < width * 0.72, 'the rest of the row stays empty');
  assert.match(row, /class="glyph trace fade-1"[^>]*stroke-dasharray=/);
  assert.doesNotMatch(row, /class="glyph model"[^>]*stroke-dasharray=/);
});

test('render: Latin, Cyrillic and Greek rows carry four guide lines', () => {
  for (const script of ['latin-print', 'latin-cursive', 'cyrillic-print', 'cyrillic-cursive', 'greek']) {
    const html = renderSheet({ script, lines: [script.startsWith('cyr') ? 'а' : script === 'greek' ? 'α' : 'a'] });
    for (const g of ['g-asc', 'g-xh', 'g-base', 'g-desc']) assert.equal(count(html, new RegExp(`class="g ${g}"`, 'g')), 1, `${script} ${g}`);
    const y = (g) => +html.match(new RegExp(`class="g ${g}"[^>]*y1="([\\d.]+)"`))[1];
    assert.ok(y('g-asc') < y('g-xh') && y('g-xh') < y('g-base') && y('g-base') < y('g-desc'));
    const { m } = SCRIPTS[script];
    assert.ok(Math.abs((y('g-base') - y('g-xh')) - 9) < 0.01, 'large letters are 9 mm high');
    assert.ok(Math.abs((y('g-desc') - y('g-base')) / (y('g-base') - y('g-xh')) - m.desc / m.xh) < 0.01);
    const base = +html.match(/class="glyph model"[^>]*y="([\d.]+)"/)[1];
    assert.equal(base, y('g-base'), 'the text sits on the baseline');
  }
});

test('render: right-to-left rows start on the right', () => {
  for (const [script, letter] of [['arabic', 'ب'], ['hebrew', 'א']]) {
    const html = renderSheet({ script, lines: [letter] });
    assert.match(html, new RegExp(`<html lang="${SCRIPTS[script].lang}" dir="rtl"`));
    assert.match(html, /<section class="sheet theme-notebook guide-band"[^>]* dir="rtl"/);
    const row = html.match(/<svg class="row-svg".*?<\/svg>/s)[0];
    const width = +row.match(/viewBox="0 0 ([\d.]+)/)[1];
    const texts = [...row.matchAll(/<text class="glyph ([^"]+)" x="([\d.]+)"[^>]*>/g)];
    assert.ok(texts.every((t) => / direction="rtl"/.test(t[0])), 'every text is right to left');
    const xs = texts.map((t) => +t[2]);
    assert.equal(texts[0][1], 'model');
    assert.ok(xs[0] > width - PAGE.gutter - PAGE.inset - 0.01, 'the model starts at the right edge');
    assert.deepEqual(xs, [...xs].sort((a, b) => b - a), 'the traces follow to the left');
    assert.ok(Math.min(...xs) > width * 0.28, 'the left of the row stays empty');
    assert.equal(count(row, /class="band"/g), 1);
    assert.equal(count(row, /class="g g-base"/g), 1);
    const no = +row.match(/<circle class="no-badge" cx="([\d.]+)"/)[1];
    assert.ok(no > width - PAGE.gutter, 'the row number sits on the right');
  }
  const ltr = renderSheet(base).match(/<svg class="row-svg".*?<\/svg>/s)[0];
  assert.doesNotMatch(ltr, /direction="rtl"/);
});

test('render: Arabic keeps its joining forms', () => {
  const word = 'كتاب';
  const html = renderSheet({ script: 'arabic', level: 'words', lines: [word, 'بيت جميل'] });
  // Each copy of a word is one text node with the whole word, so the browser shapes it.
  assert.ok(count(html, new RegExp(`<text class="glyph [^>]*>${word}</text>`, 'g')) >= 2);
  assert.match(html, />بيت جميل<\/text>/);
  assert.doesNotMatch(html, /<tspan/);
  assert.doesNotMatch(html, /letter-spacing[^;}]*;[^}]*\.glyph|\.glyph\{[^}]*letter-spacing/, 'letter-spacing would break the joins');
  assert.doesNotMatch(html, /‌|‍/, 'no joiner characters are added');
  // Letter rows show the isolated form: one letter per text node.
  const letters = renderSheet({ script: 'arabic', lines: ['ب ت'] });
  assert.match(letters, /<text class="glyph model"[^>]*>ب<\/text>/);
});

test('render: kana rows are squares with a cross guide', () => {
  const html = renderSheet({ script: 'hiragana', size: 'large', lines: ['あ'] });
  const row = html.match(/<svg class="row-svg".*?<\/svg>/s)[0];
  const n = Math.floor((210 - 2 * PAGE.padX - PAGE.gutter) / 20);
  assert.equal(count(row, /<rect class="cell"/g), n);
  assert.equal(count(row, /<path class="cross"/g), n);
  assert.match(row, /<rect class="cell" x="[\d.]+" y="[\d.]+" width="20" height="20"\/>/);
  assert.match(html, /class="sheet theme-notebook guide-box"/);
  assert.match(row, /<text class="glyph model"[^>]*text-anchor="middle"[^>]*>あ<\/text>/);
  assert.ok(count(row, /class="glyph trace/g) >= 1);
});

test('render: the header takes the title, the name and the words of the language', () => {
  const html = renderSheet({ ...base, title: 'Letters a to c', name: 'Mira' });
  assert.match(html, /<h1 class="sheet-title" dir="auto"><span>Letters a to c<\/span><\/h1>/);
  assert.match(html, /<span class="field-value" dir="auto">Mira<\/span>/);
  assert.match(html, /<p class="sheet-kind">Practice sheet<\/p>/);
  assert.match(html, />ascender<\/text>/);
  const ru = renderSheet({ script: 'cyrillic-print', lines: ['а'] });
  assert.match(ru, /<html lang="ru" dir="ltr"/);
  assert.match(ru, /<span>Кириллица<\/span>/);
  assert.match(ru, /<span class="field-label">Имя<\/span>/);
  assert.doesNotMatch(ru, /ascender/);
  assert.doesNotMatch(renderSheet(base), /class="field-value"/);
  assert.equal(wordsFor('pt-BR').name, 'Nome');
  assert.equal(wordsFor('xx').name, 'Name');
  assert.match(renderSheet({ ...base, lang: 'de' }), /Schreibblatt/);
});

test('render: options override the document; unknown theme throws', () => {
  assert.match(renderSheet({ ...base, theme: 'ink' }), /theme-ink/);
  assert.match(renderSheet({ ...base, theme: 'ink' }, { theme: 'primer' }), /class="sheet theme-primer /);
  assert.throws(() => renderSheet(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheet(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderSheet(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheet(base), /fonts\.googleapis\.com\/css2\?family=Andika/);
});

test('every script links its own teaching face', () => {
  for (const id of SCRIPT_IDS) {
    const s = SCRIPTS[id];
    const html = renderSheet({ script: id, lines: ['a'] });
    assert.ok(html.includes(`family=${s.spec}`), id);
    assert.ok(html.includes(`--script-font:'${s.family}'`), id);
    assert.ok(s.m.asc > s.m.xh || s.guide === 'box');
  }
});

test('the font licence list names every face the engine links', () => {
  const doc = fs.readFileSync(path.join(root, 'skills/handwriting-md/references/fonts.md'), 'utf8');
  const families = new Set(Object.values(SCRIPTS).map((s) => s.family));
  for (const t of Object.values(THEMES)) for (const f of t.fonts) families.add(f.split(':')[0].replace(/\+/g, ' '));
  for (const f of families) assert.ok(doc.includes(`| ${f} |`), `references/fonts.md has no row for ${f}`);
});

test('preview: three themes by default, the first sheet of each, with labels', () => {
  const html = renderPreview(base);
  assert.equal(PREVIEW_THEMES.length, 3);
  assert.equal(count(html, /<figure class="preview">/g), 3);
  for (const id of PREVIEW_THEMES) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal(count(renderPreview(base, { themes: ['ink'] }), /<figure/g), 1);
  assert.equal(count(renderPreview({ ...base, lines: Array(12).fill('a') }, { themes: THEME_IDS }), /<section class="sheet /g), THEME_IDS.length);
});

test('direction helpers', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('he'), 'rtl');
  assert.equal(langDir('ja'), 'ltr');
});

test('there are five themes; each has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length > 0);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  const first = (t) => t.fonts[0].split(':')[0];
  assert.equal(new Set(Object.values(THEMES).map(first)).size, 5, 'each theme leads with its own face');
});
