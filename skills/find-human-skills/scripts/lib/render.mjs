// Turns the summary into a self-contained HTML file that works from file://.

import { readFileSync } from 'node:fs';

export const PLACEHOLDER = '__FHS_DATA__';
const TEMPLATE = new URL('../../assets/dashboard.html', import.meta.url);

// Escaping "<" keeps stored text from closing the JSON <script> element.
export const serialize = (summary) => JSON.stringify(summary).replace(/</g, '\\u003c');

export function renderDashboard(summary, template = readFileSync(TEMPLATE, 'utf8')) {
  if (!template.includes(PLACEHOLDER)) throw new Error('dashboard template has no data placeholder');
  // A replacer function avoids "$&"-style expansion of user text.
  return template.replace(PLACEHOLDER, () => serialize(summary));
}
