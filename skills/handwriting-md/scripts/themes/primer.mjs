// Primer: an old exercise book. A centred slab-serif masthead between double
// rules, blue lines with a red dashed midline, numbers set as "1." in italic.

const INK = '#231f20';
const BLUE = '#27509b';
const RED = '#c8323c';

export default {
  id: 'primer',
  label: 'Classic primer',
  mood: 'An old exercise book: slab-serif masthead, blue rules and a red dashed midline.',
  fonts: ['Besley:ital,wght@0,400..700;1,400..700', 'Noto+Serif:wght@400..700'],
  css: `
.theme-primer{--paper:#fffefb;--ink:${INK};--trace:#3d3839;--guide:${BLUE};--base:${BLUE};--band:#eef1f9;--cell:#fffefb;
  font-family:"Besley","Noto Serif",var(--script-font),Georgia,serif;color:${INK}}
.theme-primer .head-top{flex-direction:column;align-items:center;gap:.6mm;border-top:.9mm double ${INK};border-bottom:.9mm double ${INK};padding:1.6mm 0 1.8mm}
.theme-primer .sheet-title{font-weight:700;font-size:15pt;letter-spacing:.01em;max-width:100%;order:2;padding-block:0}
.theme-primer .sheet-kind{font-size:6.8pt;letter-spacing:.24em;text-transform:uppercase;color:${RED};font-weight:600;order:1}
.theme-primer .head-fields{font-style:italic;padding-bottom:4.2mm}
.theme-primer .field-line{border-bottom:.25mm solid ${INK};height:5.5mm}
.theme-primer .field-value{font-style:normal;font-size:12pt}
.theme-primer .g-asc{stroke-dasharray:none;stroke-width:.3}
.theme-primer .g-xh{stroke:${RED};stroke-dasharray:1.6 1.1;stroke-linecap:butt;stroke-width:.28}
.theme-primer .g-base{stroke-width:.45}
.theme-primer .g-desc{stroke-width:.2;stroke-dasharray:.5 .8}
.theme-primer .g-lim{stroke:${RED}}
.theme-primer .cross{stroke:${RED}}
.theme-primer .no{font-family:"Besley",serif;font-style:italic;font-weight:600;fill:${INK};font-size:3.3px}
.theme-primer .lbl{font-family:"Besley",serif;font-style:italic;fill:${INK}}
.theme-primer .sheet-foot{font-size:7pt;letter-spacing:.14em;text-transform:uppercase;border-top:.25mm solid ${INK};padding-top:1.5mm;align-items:center;height:5.5mm;margin-top:3.5mm}
`,
};
