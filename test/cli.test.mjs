// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/handwriting-md/scripts/handwriting-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'handwriting-md.mjs');
const ENGINE = path.join(root, 'skills', 'handwriting-md', 'scripts', 'handwriting-md.mjs');
const example = path.join(root, 'examples', 'first-letters.json');
const good = { script: 'latin-print', lines: ['a b'] };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'handwriting-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
  const scripts = JSON.parse(run(['scripts', '--json']).stdout);
  assert.equal(scripts.length, 9);
  assert.deepEqual(scripts.filter((s) => s.direction === 'rtl').map((s) => s.id), ['arabic', 'hebrew']);
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { script: 'runic', lines: [], theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  const broken = run(['validate', write('broken.json', '{ "script": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(good))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme and paper flags apply', () => {
  const out = path.join(tmp, 'out', 'sheet.html');
  const r = run(['render', example, '--theme', 'ink', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Latin print, theme ink, paper US Letter, 2 pages/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-ink /);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', good);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'crayon,ink', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  assert.match(run(['preview', example, '--out', out]).stdout, /3 theme previews \(notebook, primer, meadow\)/);
  assert.match(run(['preview', example, '--themes', 'all', '--out', out]).stdout, /5 theme previews/);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon']).status, 2);
  assert.match(run(['render']).stderr, /Missing the sheet JSON file/);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});

test('warnings go to stderr and do not fail the command', () => {
  const r = run(['validate', write('warn.json', { script: 'cyrillic-print', lines: ['cat'] })]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: line 1 has letters outside Cyrillic print/);
});
