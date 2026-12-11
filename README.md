# handwriting-md

[![CI](https://github.com/isatimur/handwriting-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/handwriting-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/handwriting-md)](https://github.com/isatimur/handwriting-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/handwriting-md/)

Give your agent letters, words or a sentence, get practice sheets to trace and write.

![A practice sheet for the letters a to i: a solid letter, three dotted copies to trace, then empty space to write](site/shots/first-letters.jpg)

handwriting-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/handwriting-md/

## What it does

- Turns your letters, words or sentences into a small JSON file, and the JSON into print-ready HTML.
- Draws guide lines that fit the script: four lines for Latin, Cyrillic and Greek, a baseline band for Arabic and Hebrew, square boxes with a cross guide for kana.
- Fades each row from a solid model to dotted traces to empty space.
- Covers nine scripts: Latin print and cursive, Cyrillic print and cursive, Greek, Arabic, Hebrew, hiragana and katakana.
- Starts right-to-left rows on the right. Arabic keeps its joined forms.
- Puts an optional child's name in the header.
- Ships five themes, A4 and US Letter paper, and open-licensed teaching fonts only.
- Escapes all user text. Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/handwriting-md
/plugin install handwriting-md@handwriting-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/handwriting-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/handwriting-md render sheet.json --out sheet.html
```

## Ask your agent

> Make a tracing sheet for Mira: the letters a to i, big, in print.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your text in three themes, so you can pick one.
5. Render the sheet and open it for you to print.

The skill practises only the text you give it, and it asks when it is unsure of a word.

## Themes

| Theme | Look |
| --- | --- |
| `notebook` | Sky-blue school notebook, rounded type, a stroke of yellow marker. The default. |
| `primer` | An old exercise book on cream paper, with a red midline. |
| `meadow` | Sky, grass and soil bands show where each letter sits. |
| `crayon` | Loud colours for first letters and kana. |
| `ink` | Black only, for a laser printer or a photocopier. |

More in [skills/handwriting-md/references/themes.md](skills/handwriting-md/references/themes.md). Font licences are in [skills/handwriting-md/references/fonts.md](skills/handwriting-md/references/fonts.md).

## Use the CLI

From a clone, run `node cli/handwriting-md.mjs <command>`.

```text
handwriting-md validate <sheet.json>
handwriting-md render   <sheet.json> [--theme <id>] [--paper a4|letter] [--out sheet.html]
handwriting-md preview  <sheet.json> [--themes a,b,c|all] [--paper a4|letter] [--out previews.html]
handwriting-md pdf      <sheet.html> [--out sheet.pdf]    # only when Playwright is installed
handwriting-md themes
handwriting-md scripts
```

The input format is in [skills/handwriting-md/references/schema.md](skills/handwriting-md/references/schema.md) and [schema/handwriting-md.schema.json](schema/handwriting-md.schema.json). The eight examples in [examples/](examples/) use invented names.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on its planned pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
