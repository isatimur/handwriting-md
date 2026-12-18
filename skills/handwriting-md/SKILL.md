---
name: handwriting-md
description: Make printable handwriting practice sheets from letters, words or a sentence, with guide lines that fit the script and rows that fade from a solid model to dotted traces to empty space. Use when the user wants a handwriting or tracing worksheet, letter or alphabet practice, cursive practice, name-writing practice for a child, or practice sheets for Cyrillic, Greek, Arabic, Hebrew, hiragana or katakana.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/handwriting-md/
  repository: https://github.com/isatimur/handwriting-md
---

# handwriting-md

Turn the letters, words or sentences the user gives you into practice sheets. Each row shows a solid model, then dotted copies to trace, then empty space to write. The output is one HTML file, sized for A4 or US Letter. The user opens it and prints it.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/handwriting-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/handwriting-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/handwriting-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/handwriting-md.mjs`.

## Rules

- **The user's text only.** Practise the letters, words and sentences the user gave. When the user asks for "the alphabet" or "the first five letters", write those letters and no more.
- **Correct spelling in the target language.** A child copies what is on the sheet. Check every word. When you are unsure of a word in Arabic, Hebrew, Greek, Russian or Japanese, ask the user.
- **The right script.** Latin text goes with a Latin script, kana with `hiragana` or `katakana`. `validate` warns when they do not match.
- **New files beside theirs.** Write the JSON and HTML as new files; the user's own files stay as they are.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- the text to practise;
- the script: Latin print, Latin cursive, Cyrillic print, Cyrillic cursive, Greek, Arabic, Hebrew, hiragana or katakana;
- the level: single letters, words or sentences;
- the child's name for the header (optional).

Ask for the size only when the user mentions age or line height. The sizes are in [references/schema.md](references/schema.md).

If the user says "no questions", take the defaults: level `letters` for single letters and `words` or `sentences` for longer text, the default size, theme `notebook`, paper `a4`, no name. Say which defaults you took.

Done when: you have the text and the script, or the user chose the defaults.

### 2. Write the JSON

Write `sheet.json` in the user's working folder. Every field is in [references/schema.md](references/schema.md).

```json
{
  "title": "Letters a to e",
  "name": "Mira",
  "script": "latin-print",
  "level": "letters",
  "size": "large",
  "lines": ["a b c d e"]
}
```

For `letters`, put a space between the letters: each one gets its own row. `"Aa Bb"` puts the capital and the small letter in one row. For `words` and `sentences`, write one entry in `lines` per row.

Done when: `sheet.json` holds the user's text, and each letter, word or sentence the user asked for appears once.

### 3. Validate

```bash
node "ENGINE" validate sheet.json
```

Fix every error and run it again. Read the warnings: a letter from another script means the wrong `script` or a typing slip; a word wider than the row needs a smaller `size`.

Done when: validate reports no errors, and you have fixed or noted each warning.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview sheet.json --out sheet-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows. `--themes all` shows all five.

Done when: the user has picked a theme.

### 5. Render and open

```bash
node "ENGINE" render sheet.json --theme notebook --paper a4 --out sheet.html
```

The command prints the page count. Open `sheet.html`. To print: margins "None", "Background graphics" on, scale 100%.

`node "ENGINE" pdf sheet.html --out sheet.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Done when: `sheet.html` exists and is open for the user.

## Report back

Tell the user the output path, the script, the theme, the paper and the page count, and any warnings. Keep it short.

## Troubleshooting

- **The letters look like a plain system font.** The sheet loads its teaching face from Google Fonts. Open it with a network connection. The faces and their licences are in [references/fonts.md](references/fonts.md).
- **A word looks smaller than the guide lines.** It was wider than the row, so it shrank. Use a smaller `size` or split the line.
- **The sheet has too many pages.** Use fewer lines, a smaller `size`, or split the practice into two sheets.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **Arabic letters do not join.** Use level `words`; level `letters` shows each letter alone on purpose.

## Related skills

When the job grows past handwriting-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/handwriting-md.

- `paper-md`, when students need plain ruled or calligraphy paper: `/plugin install paper-md@artifacts`
- `worksheet-md`, when the lesson needs other worksheets: `/plugin install worksheet-md@artifacts`
- `flashcard-md`, when the letters need flash cards: `/plugin install flashcard-md@artifacts`
