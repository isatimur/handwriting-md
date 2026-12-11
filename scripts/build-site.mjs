// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<example>.jpg               the first sheet of each example in its own theme
//   site/shots/hero-<example>.jpg          the hero sheets, in the default theme
//   site/shots/row-<example>.jpg           one real row per kind of guide
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheet } from '../skills/handwriting-md/scripts/lib/render.mjs';
import { validate } from '../skills/handwriting-md/scripts/lib/validate.mjs';
import { THEME_IDS, DEFAULT_THEME } from '../skills/handwriting-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/handwriting-md/';
/** The sheets in the hero, in the default theme. */
const HERO = ['first-letters', 'arabic-letters', 'hiragana-rows'];
/** One row per kind of guide: the second row of each, so it shows its number. */
const ROWS = ['first-letters', 'arabic-letters', 'hiragana-rows'];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderSheet(doc, { theme }));
    pages.push({ out, name, theme, own: theme === (doc.theme || DEFAULT_THEME) });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  await withBrowser(async ({ page, open }) => {
    const shoot = async (p, selector, file) => {
      await open(p.out);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit its rows`);
      await (await page.$(selector)).screenshot({ path: path.join(shotDir, file), type: 'jpeg', quality: 84 });
      console.log(`shot site/shots/${file}`);
    };
    for (const p of pages.filter((x) => x.own)) await shoot(p, '.sheet', `${p.name}.jpg`);
    const inDefault = (name) => pages.find((x) => x.name === name && x.theme === DEFAULT_THEME);
    for (const name of HERO) await shoot(inDefault(name), '.sheet', `hero-${name}.jpg`);
    for (const name of ROWS) await shoot(inDefault(name), '.row:nth-child(2) .row-svg', `row-${name}.jpg`);
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
}
