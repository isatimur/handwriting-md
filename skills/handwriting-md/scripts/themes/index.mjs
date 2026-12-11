// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import notebook from './notebook.mjs';
import primer from './primer.mjs';
import meadow from './meadow.mjs';
import crayon from './crayon.mjs';
import ink from './ink.mjs';

export const THEMES = Object.fromEntries([notebook, primer, meadow, crayon, ink].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'notebook';
/** `preview` shows these three side by side unless the user names others. */
export const PREVIEW_THEMES = ['notebook', 'primer', 'meadow'];
