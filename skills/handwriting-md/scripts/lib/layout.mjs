// Turn the practice lines into rows and pages. Every height here is fixed in
// millimetres, so the page count is known before a browser opens the file.
// Only the width of the text is an estimate; the fit script in render.mjs
// shrinks a text that is wider than its slot.

import { SCRIPTS, SIZES, BOXES, DEFAULT_SIZE, DEFAULT_LEVEL } from './scripts.mjs';

/** Page furniture in millimetres. The themes draw inside these boxes. */
export const PAGE = { padX: 15, top: 13, head: 27, foot: 9, bottom: 10, gutter: 13, inset: 2 };
/** A copy row keeps this share of its width for the model and the traces; the rest stays empty. */
export const COPY_SHARE = 0.72;

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Split text into user-perceived characters, so marks stay with their letters. */
export function graphemes(text) {
  return [...segmenter.segment(String(text ?? ''))].map((s) => s.segment);
}

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const isCapital = (g) => g !== g.toLowerCase() && g === g.toUpperCase();

/** The practice units: single tokens for letter rows, whole lines otherwise. */
export function unitsOf(lines, level) {
  const list = (Array.isArray(lines) ? lines : []).map(clean).filter(Boolean);
  return level === 'letters' ? list.flatMap((l) => l.split(' ')) : list;
}

/** Estimated width in ems, from the face's measured advances. */
export function widthEm(text, m) {
  const gs = graphemes(text);
  if (gs.length === 1) return Math.max(m.single, isCapital(gs[0]) ? m.cap : 0);
  return gs.reduce((w, g) => w + (g === ' ' ? m.space : isCapital(g) ? m.cap : m.adv), 0);
}

/** Break a sentence into lines that hold at most `max` ems. A long word stays whole. */
export function wrap(text, max, m) {
  const out = [];
  let line = '';
  for (const word of clean(text).split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && widthEm(next, m) > max) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

function lineBlocks(units, { script, level, size, rowWidth }) {
  const { m } = script;
  const F = SIZES[size] / m.xh;
  const gap = Math.min(5, Math.max(2.5, 0.22 * F));
  const top = 1.2;
  const h = top + (m.asc + m.desc) * F + gap;
  const inner = rowWidth - PAGE.gutter - 2 * PAGE.inset;
  const geo = { kind: script.guide, F, top, h, inner };
  const blocks = units.map((text) => {
    const row = (kind, t, extra = {}) => ({ type: 'line', kind, text: t, h, max: inner, ...extra });
    const u = widthEm(text, m) * F;
    if (level !== 'sentences') {
      const most = level === 'letters' ? 6 : 4;
      const slot = u + (level === 'letters' ? 0.8 : 0.9) * F;
      const copies = Math.min(most, Math.floor((COPY_SHARE * inner + 0.4 * F) / slot));
      if (copies >= 2) return [row('copy', text, { traces: copies - 1, slot, max: slot - 0.25 * F })];
    }
    // Wrap a little short of the row, so a wide run of letters still fits.
    const lines = wrap(text, (inner / F) * 0.94, m);
    return [...lines.map((l) => row('model', l)), ...lines.map((l) => row('trace', l)), ...lines.map(() => row('blank', ''))];
  });
  return { blocks, geo };
}

function boxBlocks(units, { level, size, rowWidth }) {
  const S = BOXES[size];
  const n = Math.floor((rowWidth - PAGE.gutter) / S);
  const h = S + 2.5;
  const geo = { kind: 'box', S, n, h };
  const pad = (cells) => cells.concat(Array.from({ length: n - cells.length }, () => ({ ch: '', mode: 'empty' })));
  const blocks = units.map((text) => {
    const chars = graphemes(text).filter((g) => g.trim());
    const k = chars.length;
    const row = (cells) => ({ type: 'box', cells: pad(cells), h });
    if (level !== 'sentences' && k * 2 <= n) {
      const copies = Math.floor(n / k);
      const traces = Math.min(4, copies - 1, Math.max(1, Math.round(copies * 0.4)));
      const cells = chars.map((ch) => ({ ch, mode: 'model' }));
      for (let t = 1; t <= traces; t++) for (const ch of chars) cells.push({ ch, mode: 'trace', fade: t });
      return [row(cells)];
    }
    const chunks = [];
    for (let i = 0; i < k; i += n) chunks.push(chars.slice(i, i + n));
    return [
      ...chunks.map((c) => row(c.map((ch) => ({ ch, mode: 'model' })))),
      ...chunks.map((c) => row(c.map((ch) => ({ ch, mode: 'trace', fade: 1 })))),
      ...chunks.map(() => row([])),
    ];
  });
  return { blocks, geo };
}

/** Fill pages block by block. A block moves to the next page whole when it fits there. */
function paginate(blocks, capacity) {
  const pages = [[]];
  let used = 0;
  const add = (row) => {
    if (used + row.h > capacity + 0.01 && pages.at(-1).length) {
      pages.push([]);
      used = 0;
    }
    pages.at(-1).push(row);
    used += row.h;
  };
  for (const block of blocks) {
    const total = block.reduce((s, r) => s + r.h, 0);
    if (used + total > capacity + 0.01 && total <= capacity && pages.at(-1).length) {
      pages.push([]);
      used = 0;
    }
    block.forEach(add);
  }
  return pages;
}

/** Lay a valid document out on a paper. Returns the pages and the row geometry. */
export function layout(doc, paper) {
  const script = SCRIPTS[doc.script];
  const level = doc.level || DEFAULT_LEVEL;
  const size = doc.size || DEFAULT_SIZE[level];
  const rowWidth = paper.w - 2 * PAGE.padX;
  const capacity = paper.h - PAGE.top - PAGE.head - PAGE.foot - PAGE.bottom;
  const units = unitsOf(doc.lines, level);
  const { blocks, geo } = (script.guide === 'box' ? boxBlocks : lineBlocks)(units, { script, level, size, rowWidth });
  const gapAfter = 1.5;
  blocks.forEach((block, i) => {
    block[0].no = i + 1;
    block[block.length - 1].h += gapAfter;
  });
  return { script, level, size, rowWidth, capacity, geo, units, pages: paginate(blocks, capacity) };
}
