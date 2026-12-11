// Crayon: loud and cheerful. A chunky rounded title in a coral block, a
// highlighter-yellow band for the small letters, numbers in coloured discs.

const INK = '#22223b';
const CORAL = '#ff5a4f';
const TEAL = '#0e9aa7';
const SUN = '#ffe26a';
const PLUM = '#7a4fd6';

export default {
  id: 'crayon',
  label: 'Crayon box',
  mood: 'Chunky rounded title in a coral block, a yellow highlighter band, numbers in coloured discs.',
  fonts: ['Baloo+2:wght@500..800', 'Noto+Sans:wght@400..800'],
  css: `
.theme-crayon{--paper:#fff;--ink:${INK};--trace:#3c3c58;--guide:#b9bdd0;--base:${TEAL};--band:#fff3b8;--cell:#fff;
  font-family:"Baloo 2","Noto Sans",var(--script-font),"Arial Rounded MT Bold",sans-serif;color:${INK}}
.theme-crayon .head-top{align-items:center}
.theme-crayon .sheet-title{background:${CORAL};color:#fff;font-weight:800;font-size:17pt;line-height:1.2;padding:1.2mm 5mm .6mm;border-radius:3.5mm 3.5mm 3.5mm .8mm;box-shadow:1.2mm 1.2mm 0 ${INK}}
.theme-crayon .sheet-kind{font-weight:700;font-size:9.5pt;color:${INK};background:${SUN};padding:.6mm 3.2mm .1mm;border-radius:5mm;border:.35mm solid ${INK}}
.theme-crayon .head-fields{font-weight:700;color:${TEAL};padding-bottom:4.5mm}
.theme-crayon .field-line{border-bottom:.6mm dashed ${TEAL};height:6mm}
.theme-crayon .field-date .field-line{border-bottom-color:${PLUM}}
.theme-crayon .field-date .field-label{color:${PLUM}}
.theme-crayon .field-value{color:${INK}}
.theme-crayon .z-xh{fill:#fff3b8}
.theme-crayon .g{stroke-width:.4}
.theme-crayon .g-asc{stroke:${PLUM};stroke-dasharray:2.4 1.6;stroke-width:.35}
.theme-crayon .g-xh{stroke:#e2b100;stroke-dasharray:none;stroke-width:.3}
.theme-crayon .g-base{stroke:${TEAL};stroke-width:.7}
.theme-crayon .g-desc{stroke:#b9bdd0;stroke-width:.3;stroke-dasharray:.01 1.2;stroke-linecap:round}
.theme-crayon .g-lim{stroke:${PLUM};stroke-width:.3}
.theme-crayon .cell{stroke:${TEAL};stroke-width:.6}
.theme-crayon .cross{stroke:#e2b100;stroke-width:.3}
.theme-crayon .no-badge{fill:${TEAL};r:3.3px}
.theme-crayon .row:nth-child(3n+2) .no-badge{fill:${CORAL}}
.theme-crayon .row:nth-child(3n) .no-badge{fill:${PLUM}}
.theme-crayon .no{font-family:"Baloo 2",sans-serif;font-weight:800;fill:#fff;font-size:3.6px}
.theme-crayon .lbl{font-family:"Baloo 2",sans-serif;font-weight:700;fill:${TEAL};font-size:2.3px}
.theme-crayon .sheet-foot{font-weight:700;color:${TEAL}}
`,
};
