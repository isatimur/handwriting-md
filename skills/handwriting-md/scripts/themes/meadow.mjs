// Meadow: sky, grass and soil. Tall letters reach into the blue, small letters
// sit in the green, tails dig into the brown. Friendly casual type, a sun in the corner.

const LEAF = '#22633a';
const INK = '#1f2a24';

export default {
  id: 'meadow',
  label: 'Sky, grass, soil',
  mood: 'Three colour zones: tall letters touch the sky, small ones sit in the grass, tails dig into the soil.',
  fonts: ['Grandstander:wght@400..800', 'Noto+Sans:wght@400..800'],
  css: `
.theme-meadow{--paper:#fff;--ink:${INK};--trace:#34443b;--guide:#9cc3a4;--base:${LEAF};--band:#dff1d6;--cell:#f6fbf2;
  font-family:"Grandstander","Noto Sans",var(--script-font),"Trebuchet MS",sans-serif;color:${INK}}
.theme-meadow .sheet-head::after{content:"";position:absolute;inset-inline-end:0;top:-1mm;width:11mm;height:11mm;border-radius:50%;background:#ffcf3f;box-shadow:0 0 0 1.4mm #fff,0 0 0 1.9mm #ffcf3f}
.theme-meadow .head-top{flex-direction:column;align-items:flex-start;gap:0;padding-inline-end:17mm}
.theme-meadow .sheet-title{font-weight:800;font-size:19pt;color:${LEAF};max-width:100%;padding-block:0}
.theme-meadow .sheet-kind{font-size:9pt;font-weight:500;color:#4c6b57;margin-top:-.3mm}
.theme-meadow .head-fields{font-weight:600;color:${LEAF};padding-bottom:4.5mm}
.theme-meadow .field-line{border-bottom:.5mm solid #bfe0b4;border-radius:.3mm}
.theme-meadow .field-value{color:${INK}}
.theme-meadow .z-asc{fill:#e3f1fc}
.theme-meadow .z-xh{fill:#dff1d6}
.theme-meadow .z-desc{fill:#f3e7d6}
.theme-meadow .g-asc{stroke:#7fb2de;stroke-dasharray:none;stroke-width:.3}
.theme-meadow .g-xh{stroke:#5fa671;stroke-dasharray:1.4 1;stroke-linecap:butt;stroke-width:.3}
.theme-meadow .g-base{stroke:${LEAF};stroke-width:.5}
.theme-meadow .g-desc{stroke:#b89466;stroke-width:.3}
.theme-meadow .g-lim{stroke:#7fb2de}
.theme-meadow .cell{stroke:#5fa671;stroke-width:.4}
.theme-meadow .cross{stroke:#8cc49a}
.theme-meadow .trace{fill:#fff}
.theme-meadow .no-badge{fill:#dff1d6;stroke:${LEAF};stroke-width:.3}
.theme-meadow .no{font-family:"Grandstander",sans-serif;font-weight:700;fill:${LEAF}}
.theme-meadow .lbl{font-family:"Grandstander",sans-serif;font-weight:600;fill:${LEAF}}
.theme-meadow .sheet-foot{color:#4c6b57;font-weight:600}
`,
};
