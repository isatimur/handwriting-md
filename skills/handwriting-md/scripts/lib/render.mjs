// Render a practice sheet document to one self-contained HTML file.
// Each row is one SVG drawn in millimetres: the guide lines, the solid model,
// the dotted traces and the empty space. @page matches the paper, one sheet per page.
// A small inline script shrinks any text that is wider than its slot and
// reports the result (data-fit and data-min-scale on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { wordsFor } from './scripts.mjs';
import { layout, PAGE } from './layout.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME, PREVIEW_THEMES } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#e6e9ee;min-height:100vh;display:flex;flex-wrap:wrap;gap:32px;justify-content:center;align-items:flex-start;padding:32px 16px}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  padding:${PAGE.top}mm ${PAGE.padX}mm ${PAGE.bottom}mm;background:var(--paper,#fff);color:var(--ink,#1a1a1a);
  box-shadow:0 1px 2px rgba(0,0,0,.08),0 14px 36px rgba(0,0,0,.14);break-after:page;break-inside:avoid}
.sheet:last-of-type{break-after:auto}
.sheet-head{flex:none;height:${PAGE.head}mm;display:flex;flex-direction:column;position:relative}
.head-top{display:flex;align-items:baseline;justify-content:space-between;gap:6mm}
.sheet-title{font-size:17pt;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;padding-block:.5mm}
.sheet-kind{flex:none;font-size:9pt;white-space:nowrap}
.head-fields{display:flex;gap:8mm;margin-top:auto;padding-bottom:5mm;font-size:9pt}
.field{display:flex;align-items:baseline;gap:2mm;flex:3 1 0;min-width:0}
.field-date{flex:2 1 0}
.field-label{flex:none}
.field-line{flex:1 1 auto;min-width:0;height:6.5mm;border-bottom:.25mm solid currentColor;display:flex;align-items:flex-end;overflow:hidden}
.field-value{font-family:var(--script-font),sans-serif;font-weight:var(--script-weight);font-size:13pt;line-height:1.1;padding-inline:1.5mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rows{flex:1 1 auto;min-height:0;position:relative}
.row{display:block;position:relative}
.row-svg{display:block;overflow:hidden}
.sheet-foot{flex:none;height:${PAGE.foot}mm;display:flex;align-items:flex-end;justify-content:space-between;gap:6mm;font-size:7.5pt;white-space:nowrap}
.glyph{font-family:var(--script-font),sans-serif;font-weight:var(--script-weight)}
.model{fill:var(--ink,#1a1a1a)}
.trace{fill:var(--trace-fill,var(--paper,#fff));stroke:var(--trace,#4a4f57);stroke-linecap:round;stroke-linejoin:round;paint-order:stroke fill}
.fade-2{opacity:.8}.fade-3{opacity:.62}.fade-4{opacity:.48}.fade-5{opacity:.38}
.g{fill:none;stroke:var(--guide,#8fa3b8);stroke-width:.25}
.g-asc{stroke-dasharray:1.8 1.3}
.g-xh{stroke-dasharray:.01 1.1;stroke-linecap:round;stroke-width:.4}
.g-base{stroke:var(--base,#4a5d73);stroke-width:.4}
.g-desc{stroke-width:.18}
.g-lim{stroke-dasharray:1.8 1.3;stroke-width:.2}
.z{fill:none}
.band{fill:var(--band,#eef3f8)}
.cell{fill:var(--cell,#fff);stroke:var(--base,#4a5d73);stroke-width:.35}
.cross{fill:none;stroke:var(--guide,#8fa3b8);stroke-width:.2;stroke-dasharray:1 1}
.no{font-size:3.1px;fill:var(--base,#4a5d73);text-anchor:middle}
.no-badge{fill:none}
.lbl{font-size:2.15px;fill:var(--base,#4a5d73)}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .sheet{zoom:.5}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none}
  .preview .sheet{zoom:1}
  .preview figcaption{display:none}
}`;

// Shrink a text that is wider than its slot, so it never leaves its row.
// Runs again after web fonts load and before printing.
const FIT_SCRIPT = `(function(){function fit(){var min=1;document.querySelectorAll('text[data-max]').forEach(function(t){var fs=t.getAttribute('data-fs');if(!fs){fs=t.getAttribute('font-size');t.setAttribute('data-fs',fs);}t.setAttribute('font-size',fs);var w=t.getComputedTextLength(),max=+t.getAttribute('data-max');if(w>max){var s=Math.floor(max/w*1000)/1000;t.setAttribute('font-size',(fs*s).toFixed(3));if(s<min)min=s;}});var r=document.documentElement;r.setAttribute('data-min-scale',String(min));r.setAttribute('data-fit',min<0.5?'overflow':'ok');}
function go(){if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);else fit();}
go();addEventListener('load',go);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes, script) {
  const families = [...new Set([script.spec, ...themes.flatMap((t) => t.fonts || [])])];
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const n = (v) => String(Math.round(v * 1000) / 1000);

/** The row number, or on the first row the names of the guide lines. */
function gutter({ row, labels, rtl, W, ys }) {
  const g = PAGE.gutter;
  if (labels && !rtl) {
    return labels
      .map(([text, y]) => `<text class="lbl" x="${n(g - 2.6)}" y="${n(y + 0.7)}" text-anchor="end">${esc(text)}</text>`)
      .join('');
  }
  if (!row.no) return '';
  const cx = rtl ? W - g / 2 + 1.5 : g / 2 - 1.5;
  return `<circle class="no-badge" cx="${n(cx)}" cy="${n(ys.mid)}" r="3.1"/><text class="no" x="${n(cx)}" y="${n(ys.mid + 1.1)}">${row.no}</text>`;
}

/** One lined row: guides, then the model, the traces, or nothing. */
function lineRow(row, ctx) {
  const { geo, script, W, rtl, words, firstRow } = ctx;
  const { F, top, h } = geo;
  const { m } = script;
  const g = PAGE.gutter;
  const cw = W - g;
  const left = rtl ? 0 : g;
  const X = (x) => (rtl ? W - g - x : g + x);
  const yb = top + m.asc * F;
  const ys = { asc: top, xh: yb - m.xh * F, base: yb, desc: yb + m.desc * F };
  ys.mid = (ys.xh + ys.base) / 2;
  const hline = (cls, y) => `<line class="g ${cls}" x1="${n(left)}" x2="${n(left + cw)}" y1="${n(y)}" y2="${n(y)}"/>`;
  const zone = (cls, y1, y2) => `<rect class="${cls}" x="${n(left)}" y="${n(y1)}" width="${n(cw)}" height="${n(y2 - y1)}"/>`;
  let guides;
  let labels = null;
  if (geo.kind === 'band') {
    guides = zone('band', ys.xh, ys.base) + hline('g-lim', ys.asc) + hline('g-base', ys.base) + hline('g-lim', ys.desc);
    if (firstRow && words.guides) labels = [[words.guides.base, ys.base]];
  } else {
    guides = zone('z z-asc', ys.asc, ys.xh) + zone('z z-xh', ys.xh, ys.base) + zone('z z-desc', ys.base, ys.desc)
      + hline('g-asc', ys.asc) + hline('g-xh', ys.xh) + hline('g-base', ys.base) + hline('g-desc', ys.desc);
    if (firstRow && words.guides) labels = [[words.guides.asc, ys.asc], [words.guides.xh, ys.xh], [words.guides.base, ys.base]];
  }
  const sw = Math.max(0.5, F * 0.06);
  const dir = rtl ? ' direction="rtl"' : '';
  const glyph = (cls, x, extra = '') =>
    `<text class="glyph ${cls}" x="${n(X(x))}" y="${n(yb)}" font-size="${n(F)}" data-max="${n(row.max)}"${dir}${extra}>${esc(row.text)}</text>`;
  const dotted = ` stroke-width="${n(sw)}" stroke-dasharray="0.01 ${n(sw * 1.45)}"`;
  let text = '';
  if (row.kind === 'model') text = glyph('model', PAGE.inset);
  else if (row.kind === 'trace') text = glyph('trace fade-1', PAGE.inset, dotted);
  else if (row.kind === 'copy') {
    text = glyph('model', PAGE.inset);
    for (let t = 1; t <= row.traces; t++) text += glyph(`trace fade-${t}`, PAGE.inset + t * row.slot, dotted);
  }
  return `<svg class="row-svg" width="${n(W)}mm" height="${n(h)}mm" viewBox="0 0 ${n(W)} ${n(h)}">${guides}${gutter({ row, labels, rtl, W, ys })}${text}</svg>`;
}

/** One row of squares with a cross guide (kana). */
function boxRow(row, ctx) {
  const { geo, W } = ctx;
  const { S, h } = geo;
  const g = PAGE.gutter;
  const x0 = g + (W - g - geo.n * S) / 2;
  const y0 = 0.6;
  const fs = S * 0.74;
  const sw = Math.max(0.5, fs * 0.06);
  let out = '';
  row.cells.forEach((cell, i) => {
    const x = x0 + i * S;
    out += `<rect class="cell" x="${n(x)}" y="${n(y0)}" width="${n(S)}" height="${n(S)}"/>`
      + `<path class="cross" d="M${n(x + S / 2)} ${n(y0)}v${n(S)}M${n(x)} ${n(y0 + S / 2)}h${n(S)}"/>`;
    if (cell.mode === 'empty') return;
    const cls = cell.mode === 'model' ? 'model' : `trace fade-${cell.fade}`;
    const dotted = cell.mode === 'model' ? '' : ` stroke-width="${n(sw)}" stroke-dasharray="0.01 ${n(sw * 1.45)}"`;
    out += `<text class="glyph ${cls}" x="${n(x + S / 2)}" y="${n(y0 + S / 2 + 0.355 * fs)}" font-size="${n(fs)}" text-anchor="middle"${dotted}>${esc(cell.ch)}</text>`;
  });
  const ys = { mid: y0 + S / 2 };
  return `<svg class="row-svg" width="${n(W)}mm" height="${n(h)}mm" viewBox="0 0 ${n(W)} ${n(h)}">${out}${gutter({ row, labels: null, rtl: false, W, ys })}</svg>`;
}

/** Every sheet of one document in one theme. Every user string is escaped here. */
function sheets(doc, theme, paper, { only } = {}) {
  const plan = layout(doc, paper);
  const { script } = plan;
  const lang = doc.lang || script.lang;
  const words = wordsFor(lang);
  const rtl = script.dir === 'rtl';
  const title = doc.title || script.native;
  const total = plan.pages.length;
  const pages = only === undefined ? plan.pages : plan.pages.slice(only, only + 1);
  return pages
    .map((rows, i) => {
      const ctx = { geo: plan.geo, script, W: plan.rowWidth, rtl, words };
      const body = rows
        .map((row, r) => {
          const svg = row.type === 'box' ? boxRow(row, ctx) : lineRow(row, { ...ctx, firstRow: i === 0 && r === 0 });
          return `<div class="row row-${row.type === 'box' ? 'box' : row.kind}" style="height:${n(row.h)}mm">${svg}</div>`;
        })
        .join('\n');
      return `<section class="sheet theme-${theme.id} guide-${plan.geo.kind}" lang="${esc(lang)}" dir="${script.dir}" data-script="${esc(doc.script)}" style="--w:${paper.w}mm;--h:${paper.h}mm;--script-font:'${script.family}';--script-weight:${script.weight}">
<header class="sheet-head">
<div class="head-top"><h1 class="sheet-title" dir="auto"><span>${esc(title)}</span></h1><p class="sheet-kind">${esc(words.sheet)}</p></div>
<div class="head-fields"><p class="field field-name"><span class="field-label">${esc(words.name)}</span><span class="field-line">${doc.name ? `<span class="field-value" dir="auto">${esc(doc.name)}</span>` : ''}</span></p><p class="field field-date"><span class="field-label">${esc(words.date)}</span><span class="field-line"></span></p></div>
</header>
<div class="rows">
${body}
</div>
<footer class="sheet-foot"><span class="foot-left">${esc(script.native)}</span><span class="foot-right">${total > 1 ? `${i + 1} / ${total}` : ''}</span></footer>
</section>`;
    })
    .join('\n');
}

function page({ doc, themes, paper, body, webfonts }) {
  const plan = layout(doc, paper);
  const lang = doc.lang || plan.script.lang;
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title || `${plan.script.label} practice sheet`)}</title>
${webfonts ? fontLink(themes, plan.script) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render the print-ready sheets. Options override the document's theme and paper. */
export function renderSheet(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return page({ doc, themes: [t], paper: p, body: sheets(doc, t, p), webfonts });
}

/** Render the first sheet in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = PREVIEW_THEMES, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const body = list
    .map((t) => `<figure class="preview">${sheets(doc, t, p, { only: 0 })}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts });
}

/** The number of pages a valid document prints on. */
export function pageCount(doc, paper) {
  return layout(doc, pickPaper(paper || doc.paper || DEFAULT_PAPER)).pages.length;
}
