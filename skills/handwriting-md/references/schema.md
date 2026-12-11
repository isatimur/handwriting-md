# Sheet JSON

One sheet is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `script` | yes | one of the scripts below | | The writing system. It sets the face, the guides and the direction. |
| `lines` | yes | list of text | 1 to 40 entries, 120 characters each | The text to practise. |
| `level` | no | `letters`, `words` or `sentences` | | Default `letters`. See "Levels". |
| `size` | no | `small`, `medium`, `large` or `xlarge` | | See "Sizes". Default: `large` for letters, `medium` otherwise. |
| `title` | no | text | 60 characters | The heading. Default: the name of the script. |
| `name` | no | text | 40 characters | The child's name on the Name line. Without it the line stays empty. |
| `theme` | no | `notebook`, `primer`, `meadow`, `crayon` or `ink` | | Default `notebook`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. Portrait. |
| `lang` | no | language tag | | Language of the words "Name" and "Date". Default: the usual language of the script. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error. All text is escaped: HTML in a line shows as text.

## Scripts

| `script` | Guide | Direction | Face |
| --- | --- | --- | --- |
| `latin-print` | ascender, x-height, baseline, descender | left to right | Andika |
| `latin-cursive` | the same four lines | left to right | Playwrite US Trad |
| `cyrillic-print` | the same four lines | left to right | Andika |
| `cyrillic-cursive` | the same four lines | left to right | Marck Script |
| `greek` | the same four lines | left to right | Didact Gothic |
| `arabic` | a baseline band | right to left | Noto Naskh Arabic |
| `hebrew` | a baseline band | right to left | Noto Sans Hebrew |
| `hiragana` | squares with a cross | left to right | Klee One |
| `katakana` | squares with a cross | left to right | Klee One |

Licences are in [fonts.md](fonts.md).

## Levels

- `letters`: each line splits at spaces. `"a b c"` gives three rows; `"Aa Bb"` gives two rows with the pair. A row holds the solid model, then dotted traces that fade, then empty space.
- `words`: one row per line, built the same way. A line too long for copies becomes a model row, a trace row and an empty row.
- `sentences`: each line gives a model row, a dotted trace row and an empty row. A long sentence wraps.

Arabic letters join inside a word. Use `letters` for the isolated forms and `words` for the joined forms.

## Sizes

| `size` | Small-letter height (lined scripts) | Square (kana) | Good for |
| --- | --- | --- | --- |
| `small` | 4 mm | 11 mm | Older children, long sentences |
| `medium` | 6 mm | 15 mm | Words and sentences |
| `large` | 9 mm | 20 mm | First letters |
| `xlarge` | 13 mm | 26 mm | Pre-school, finger tracing |

The sheet adds pages when the rows need them. `render` prints the page count.

## Warnings

`validate` warns, and still renders, when:

- a line has letters from another script (for example Latin text with `cyrillic-print`);
- a word is wider than a row at the chosen size, so it shrinks to fit;
- the sheet runs to more than four pages.

## Example

```json
{
  "title": "Letters a to i",
  "name": "Mira",
  "script": "latin-print",
  "level": "letters",
  "size": "large",
  "lines": ["a b c d e f g h i"],
  "theme": "notebook",
  "paper": "a4"
}
```
