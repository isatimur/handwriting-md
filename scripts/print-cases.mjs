// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// Every example x theme x paper must print on the pages the layout planned,
// and `measure` proves that no letter leaves its row.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheet, pageCount } from '../skills/handwriting-md/scripts/lib/render.mjs';
import { validate } from '../skills/handwriting-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/handwriting-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/handwriting-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The page count each example must print on, on A4. A new example needs a line here. */
const A4_PAGES = {
  'arabic-letters': 1,
  'cursive-words': 1,
  'first-letters': 1,
  'greek-alphabet': 2,
  'hebrew-words': 1,
  'hiragana-rows': 1,
  'katakana-words': 1,
  'russian-sentences': 1,
};

/** Stress cases: the widest and longest input each kind of row must hold. */
const STRESS = {
  'stress-wide-capitals': { script: 'latin-cursive', level: 'letters', size: 'xlarge', lines: ['Mm Ww'] },
  'stress-long-word': { script: 'latin-print', level: 'words', size: 'xlarge', lines: ['extraordinarily', 'Wm'] },
  'stress-arabic-sentence': { script: 'arabic', level: 'sentences', size: 'large', lines: ['القطة الصغيرة تجلس على السجادة الحمراء في الغرفة'] },
  'stress-hebrew-sentence': { script: 'hebrew', level: 'sentences', size: 'medium', lines: ['החתול הקטן יושב על השטיח האדום בחדר'] },
  'stress-kana-sentence': { script: 'hiragana', level: 'sentences', size: 'xlarge', lines: ['きょうは とても いい てんきです'] },
  'stress-cyrillic-capitals': { script: 'cyrillic-cursive', level: 'sentences', size: 'large', lines: ['ЩЁДРАЯ ЖИЗНЬ ШИРОКА'] },
};

export function* cases() {
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const name = path.basename(file, '.json');
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    if (!(name in A4_PAGES)) throw new Error(`${file}: add its page count to A4_PAGES in scripts/print-cases.mjs`);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        const pages = paper === 'a4' ? A4_PAGES[name] : pageCount(doc, paper);
        yield { name: `${name}-${theme}-${paper}`, html: renderSheet(doc, { theme, paper }), pages };
      }
    }
  }
  for (const [name, doc] of Object.entries(STRESS)) {
    for (const paper of PAPER_IDS) {
      yield { name: `${name}-${paper}`, html: renderSheet(doc, { paper }), pages: pageCount(doc, paper) };
    }
  }
}

/** No letter leaves its row, no row leaves its sheet, and right-to-left rows start on the right. */
export async function measure(page) {
  const r = await page.evaluate(() => {
    const out = { texts: 0, wide: 0, tall: 0, rows: 0, rtlWrong: 0, sheets: 0, fonts: 0 };
    for (const sheet of document.querySelectorAll('.sheet')) {
      out.sheets++;
      const rows = sheet.querySelector('.rows');
      if (rows.scrollHeight > rows.clientHeight + 1) out.tall++;
      const box = sheet.getBoundingClientRect();
      const rtl = sheet.dir === 'rtl';
      for (const svg of sheet.querySelectorAll('.row-svg')) {
        out.rows++;
        const s = svg.getBoundingClientRect();
        if (s.bottom > box.bottom + 0.5 || s.right > box.right + 0.5) out.tall++;
        const glyphs = [...svg.querySelectorAll('text.glyph')];
        for (const t of glyphs) {
          out.texts++;
          const b = t.getBoundingClientRect();
          if (b.left < s.left - 0.5 || b.right > s.right + 0.5) out.wide++;
          const max = +t.dataset.max;
          if (max && t.getComputedTextLength() > max + 0.05) out.wide++;
        }
        if (rtl && glyphs.length) {
          const first = glyphs[0].getBoundingClientRect();
          // The model must touch the right end of the writing area, not the left.
          if ((first.left + first.right) / 2 < (s.left + s.right) / 2) out.rtlWrong++;
        }
      }
      const family = getComputedStyle(sheet).getPropertyValue('--script-font').replace(/['"]/g, '').trim();
      const weight = getComputedStyle(sheet).getPropertyValue('--script-weight').trim();
      // A sheet of empty rows has no letter to check.
      const sample = [...(sheet.querySelector('text.glyph')?.textContent || '')].find((ch) => ch.trim());
      if (sample && !document.fonts.check(`${weight} 20px "${family}"`, sample)) out.fonts++;
    }
    return out;
  });
  const ok = r.texts > 0 && r.wide === 0 && r.tall === 0 && r.rtlWrong === 0 && r.fonts === 0;
  const problems = [r.wide && `${r.wide} text(s) leave the row`, r.tall && `${r.tall} row(s) leave the sheet`, r.rtlWrong && `${r.rtlWrong} right-to-left row(s) start on the left`, r.fonts && 'the teaching face did not load']
    .filter(Boolean).join(', ');
  return { ok, note: ok ? `${r.texts} texts inside ${r.rows} rows` : problems || 'no text found' };
}

// A word wider than its row shrinks to fit. Below this the letters are too far from the guides.
export const minScale = 0.5;
