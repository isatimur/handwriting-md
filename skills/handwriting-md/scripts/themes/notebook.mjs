// Notebook: a sky-blue school notebook. Rounded navy type, blue guide lines,
// a pink margin line and one stroke of yellow marker under the title.

const NAVY = '#14294d';
const BLUE = '#3f86c9';
const SKY = '#8fbde6';
const PINK = '#f29bb0';
const SUN = '#ffd24a';

export default {
  id: 'notebook',
  label: 'School notebook',
  mood: 'Sky-blue rules, rounded navy type, a pink margin line and a stroke of yellow marker.',
  fonts: ['Fredoka:wght@400..600', 'Nunito:wght@400..700', 'Noto+Sans:wght@400..800'],
  css: `
.theme-notebook{--paper:#fff;--ink:${NAVY};--trace:#14294d;--trace-fill:#f3f8fd;--guide:${SKY};--base:${BLUE};--band:#e8f2fc;--cell:#fff;
  font-family:"Nunito","Noto Sans",var(--script-font),"Segoe UI",sans-serif;color:${NAVY}}
.theme-notebook .sheet-title{font-family:"Fredoka","Noto Sans",var(--script-font),"Nunito",sans-serif;font-weight:600;font-size:19pt;letter-spacing:-.005em}
.theme-notebook .sheet-title span{background:linear-gradient(transparent 0,transparent 78%,${SUN} 78%,${SUN} 96%,transparent 96%);border-radius:1mm;padding:0 1.5mm 0 .5mm;margin-inline-start:-.5mm}
.theme-notebook .sheet-kind{font-weight:600;font-size:9.5pt;color:#51688c}
.theme-notebook .head-top{padding-bottom:2.2mm;border-bottom:.35mm solid ${NAVY}}
.theme-notebook .head-fields{color:#51688c;font-weight:600}
.theme-notebook .field-line{border-bottom:.3mm dotted ${BLUE}}
.theme-notebook .field-value{color:${NAVY}}
.theme-notebook .rows::before{content:"";position:absolute;top:0;bottom:0;inset-inline-start:11.6mm;border-inline-start:.35mm solid ${PINK}}
.theme-notebook .no{font-family:"Fredoka",sans-serif;font-weight:500;fill:${BLUE};font-size:3.4px}
.theme-notebook .lbl{font-family:"Nunito",sans-serif;font-weight:600;fill:#51688c}
.theme-notebook .g-asc{stroke:${BLUE};stroke-width:.22}
.theme-notebook .g-xh{stroke:${BLUE}}
.theme-notebook .sheet-foot{color:#6f84a6;font-weight:600}
`,
};
