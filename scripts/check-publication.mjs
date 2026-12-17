// Publication guard: run before publishing actualisation to main.
// Fails while a field of LEGAL or HOST is empty, or when the CSP connect-src
// does not match the origin of SUBMIT.endpoint. Usage: `npm run check:publication`.

import { readFile } from 'node:fs/promises';

const PAGE = new URL('../cadrage-client.html', import.meta.url);

/** Reads the object literal assigned to `const <name> = { ... };` in the page script. */
export function readConstant(html, name) {
  const match = html.match(new RegExp(`^const ${name} = (\\{[\\s\\S]*?^\\});`, 'm'));
  if (!match) throw new Error(`const ${name} not found`);
  return Function(`"use strict"; return (${match[1]});`)();
}

/** connect-src value of the page CSP. */
export function connectSrc(html) {
  const match = html.match(/Content-Security-Policy" content="[^"]*connect-src ([^;"]+)/);
  if (!match) throw new Error('CSP connect-src not found');
  return match[1].trim();
}

/** connect-src expected for a given SUBMIT.endpoint. */
export const expectedConnectSrc = endpoint => (endpoint ? new URL(endpoint).origin : "'none'");

/** Problems blocking publication, empty when the page can be published. */
export function publicationProblems(html) {
  const problems = [];
  for (const name of ['LEGAL', 'HOST']) {
    for (const [key, value] of Object.entries(readConstant(html, name))) {
      if (value === '') problems.push(`${name}.${key} est vide`);
    }
  }
  const expected = expectedConnectSrc(readConstant(html, 'SUBMIT').endpoint);
  if (connectSrc(html) !== expected) problems.push(`CSP connect-src = ${connectSrc(html)}, attendu ${expected}`);
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const problems = publicationProblems(await readFile(PAGE, 'utf8'));
  if (problems.length) {
    console.error(`Publication refusée :\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  console.log('Publication possible : identité, hébergeur et CSP renseignés.');
}
