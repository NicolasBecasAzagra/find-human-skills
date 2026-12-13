// Turns the summary into a self-contained HTML file that works from file://.

import { readFileSync } from 'node:fs';

export const PLACEHOLDER = '__FHS_DATA__';
export const FONT_PLACEHOLDER = '/*__FHS_FONTS__*/';
const TEMPLATE = new URL('../../assets/dashboard.html', import.meta.url);
const FONTS = [
  ['FHS Display', 400, 'dela-gothic-one-400'],
  ['FHS Text', 500, 'figtree-500'],
  ['FHS Text', 800, 'figtree-800'],
];

// Fonts are inlined so the dashboard stays one offline file with no network requests.
export function fontFaces() {
  return FONTS.map(([family, weight, file]) => {
    const data = readFileSync(new URL(`../../assets/fonts/${file}.woff2`, import.meta.url)).toString('base64');
    return `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format('woff2')}`;
  }).join('\n');
}

// Escaping "<" keeps stored text from closing the JSON <script> element.
export const serialize = (summary) => JSON.stringify(summary).replace(/</g, '\\u003c');

export function renderDashboard(summary, template = readFileSync(TEMPLATE, 'utf8')) {
  if (!template.includes(PLACEHOLDER)) throw new Error('dashboard template has no data placeholder');
  // A replacer function avoids "$&"-style expansion of user text.
  return template
    .replace(FONT_PLACEHOLDER, () => fontFaces())
    .replace(PLACEHOLDER, () => serialize(summary));
}
