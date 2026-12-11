# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `handwriting-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the page.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Nine scripts: Latin print and cursive, Cyrillic print and cursive, Greek, Arabic, Hebrew, hiragana and katakana. Guide lines fit each script.
- Three levels (letters, words, sentences) and four sizes. Each row fades from a solid model to dotted traces to empty space.
- Print-ready HTML for A4 and US Letter. Long input flows onto more pages.
- Five themes: `notebook`, `primer`, `meadow`, `crayon` and `ink`.
- Right-to-left rows for Arabic and Hebrew. Arabic keeps its joined forms. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/handwriting-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/handwriting-md/releases/tag/v0.1.0
