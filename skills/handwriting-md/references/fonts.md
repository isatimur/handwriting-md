# Fonts and licences

Every face is open-licensed and comes from Google Fonts. The HTML file links them; nothing is bundled. `--no-webfonts` drops the link, and the browser falls back to local fonts.

## Teaching faces

One per script. These draw the model letters and the dotted traces.

| Face | Used for | Why this face | Licence |
| --- | --- | --- | --- |
| Andika | `latin-print`, `cyrillic-print` | Made by SIL for new readers: single-storey a and g, clear b, d, p, q. | SIL Open Font License 1.1 |
| Playwrite US Trad | `latin-cursive` | A school cursive model with joined letters. | SIL Open Font License 1.1 |
| Marck Script | `cyrillic-cursive` | A joined Cyrillic hand close to school copybooks. | SIL Open Font License 1.1 |
| Didact Gothic | `greek` | Drawn in the letter forms used in primary school books. | SIL Open Font License 1.1 |
| Noto Naskh Arabic | `arabic` | A clear Naskh, the style used to teach reading and writing. | SIL Open Font License 1.1 |
| Noto Sans Hebrew | `hebrew` | Plain square letters without serifs. | SIL Open Font License 1.1 |
| Klee One | `hiragana`, `katakana` | A textbook (kyokasho) style with pen-like strokes. | SIL Open Font License 1.1 |

## Theme faces

These set the header, the row numbers and the footer.

| Face | Theme | Licence |
| --- | --- | --- |
| Fredoka | `notebook` | SIL Open Font License 1.1 |
| Nunito | `notebook` | SIL Open Font License 1.1 |
| Besley | `primer` | SIL Open Font License 1.1 |
| Grandstander | `meadow` | SIL Open Font License 1.1 |
| Baloo 2 | `crayon` | SIL Open Font License 1.1 |
| Space Grotesk | `ink` | SIL Open Font License 1.1 |
| Space Mono | `ink` | SIL Open Font License 1.1 |
| Noto Sans | fallback for Cyrillic and Greek headers | SIL Open Font License 1.1 |
| Noto Serif | fallback for Cyrillic and Greek headers in `primer` | SIL Open Font License 1.1 |

The SIL Open Font License lets anyone use, share and print the fonts, also for paid work. Read it at https://openfontlicense.org.

## Limits

- Marck Script is a handwriting face, not an official school copybook hand. For Russian school cursive, tell the user to compare the letters with the child's copybook.
- The faces show the shape of each letter. They do not show the stroke order.
