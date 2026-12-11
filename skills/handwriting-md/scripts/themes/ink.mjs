// Ink: black only, for a laser printer or a photocopier. A grotesk title under
// a heavy bar, monospace labels, hairline guides and small bold row numbers.

const INK = '#000';

export default {
  id: 'ink',
  label: 'Black ink',
  mood: 'Black only, for a laser printer or a photocopier: heavy top bar, monospace labels, hairline guides.',
  fonts: ['Space+Grotesk:wght@400..700', 'Space+Mono:wght@400;700', 'Noto+Sans:wght@400..800'],
  css: `
.theme-ink{--paper:#fff;--ink:${INK};--trace:#222;--guide:#8a8a8a;--base:${INK};--band:#efefef;--cell:#fff;
  font-family:"Space Grotesk","Noto Sans",var(--script-font),"Helvetica Neue",Arial,sans-serif;color:${INK}}
.theme-ink .head-top{border-top:1.6mm solid ${INK};padding-top:1.8mm;align-items:flex-start}
.theme-ink .sheet-title{font-weight:700;font-size:18pt;letter-spacing:-.02em;padding-block:0}
.theme-ink .sheet-kind{font-family:"Space Mono","Noto Sans",var(--script-font),ui-monospace,monospace;font-size:7pt;letter-spacing:.08em;text-transform:uppercase;border:.3mm solid ${INK};padding:.8mm 2mm .6mm;margin-top:1mm}
.theme-ink .head-fields{font-family:"Space Mono","Noto Sans",var(--script-font),ui-monospace,monospace;font-size:7pt;letter-spacing:.08em;text-transform:uppercase;padding-bottom:4.5mm}
.theme-ink .field-line{border-bottom:.2mm solid ${INK};height:6mm}
.theme-ink .field-value{letter-spacing:0;text-transform:none}
.theme-ink .g-asc{stroke:#6a6a6a;stroke-dasharray:3 1.5;stroke-width:.18}
.theme-ink .g-xh{stroke:#6a6a6a;stroke-dasharray:.6 .9;stroke-linecap:butt;stroke-width:.18}
.theme-ink .g-base{stroke-width:.45}
.theme-ink .g-desc{stroke:#9a9a9a;stroke-width:.14}
.theme-ink .g-lim{stroke:#6a6a6a;stroke-width:.18}
.theme-ink .cell{stroke-width:.4}
.theme-ink .cross{stroke:#8a8a8a;stroke-dasharray:.6 .9}
.theme-ink .no{font-family:"Space Mono",ui-monospace,monospace;font-weight:700;fill:${INK};font-size:2.9px}
.theme-ink .lbl{font-family:"Space Mono",ui-monospace,monospace;fill:${INK};font-size:1.9px}
.theme-ink .sheet-foot{font-family:"Space Mono","Noto Sans",var(--script-font),ui-monospace,monospace;font-size:6.5pt;letter-spacing:.08em;text-transform:uppercase;border-top:.2mm solid ${INK};padding-top:1.5mm;align-items:center;height:5.5mm;margin-top:3.5mm}
`,
};
