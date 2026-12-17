// Data notice, legal notice and CSP (plan docs/plans/plan-mention-donnees-mentions-legales.md).
// Run with `npm test`. Every value below is fictitious: no client data in this repository.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { publicationProblems, readConstant, connectSrc, expectedConnectSrc } from '../scripts/check-publication.mjs';

const SOURCE    = new URL('../cadrage-client.html', import.meta.url);
const PAGE_URL  = pathToFileURL(SOURCE.pathname).href;
const AXE_PATH  = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const AXE_TAGS  = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const DATA_TERMS = ['Responsable', 'Pourquoi', 'Sur quelle base', 'Réponses facultatives', 'Qui les reçoit',
  'Durée', 'Sur cet appareil', 'Visite de la page', 'Vos droits', 'Réclamation'];
const FAKE_LEGAL = { name: 'Camille Exemple EI', siret: '000 000 000 00000', address: '1 rue Fictive, 00000 Nulle-Part',
  email: 'contact@example.test', phone: '00 00 00 00 00' };

let browser, html;

before(async () => {
  browser = await chromium.launch();
  html    = await readFile(SOURCE, 'utf8');
});
after(async () => { await browser?.close(); });

/** Opens the page in a fresh context; console errors (CSP reports included) are recorded. */
async function openPage(url) {
  const context = await browser.newContext({ acceptDownloads: true });
  const page    = await context.newPage();
  page.errors   = [];
  page.on('console', msg => { if (msg.type() === 'error') page.errors.push(msg.text()); });
  page.on('pageerror', err => page.errors.push(err.message));
  await page.goto(url);
  return page;
}

/** Visible terms of a notice list. */
const visibleTerms = (page, id) => page.$$eval(`#${id} dt:not([hidden])`, dts => dts.map(dt => dt.textContent));

for (const mode of ['client', 'internal']) {
  test(`${mode}: data notice lists the ten GDPR items, legal notice the publisher and host`, async () => {
    const page = await openPage(mode === 'client' ? `${PAGE_URL}?mode=client` : PAGE_URL);
    assert.deepEqual(await visibleTerms(page, 'data_notice'), DATA_TERMS);
    assert.deepEqual(await visibleTerms(page, 'legal_notice'),
      ['Éditeur', 'SIRET', 'Contact', 'Directeur de la publication', 'Hébergeur']);
    assert.ok(await page.locator('.legal-missing').count() > 0, 'empty LEGAL fields are marked');
    assert.equal(await page.textContent('.legal-missing'), '[à compléter]');
    assert.deepEqual(page.errors, []);
  });
}

test('client: the help under the contact field links to the data notice and opens it', async () => {
  const page = await openPage(`${PAGE_URL}?mode=client`);
  assert.equal(await page.locator('#vos-donnees').getAttribute('open'), null);
  await page.click('a[href="#vos-donnees"]');
  await page.waitForFunction(() => document.getElementById('vos-donnees').open);
  assert.match(await page.textContent('#data_notice'), /Recommencer/);
});

test('the #mentions-legales anchor opens the legal notice on load', async () => {
  const page = await openPage(`${PAGE_URL}#mentions-legales`);
  assert.ok(await page.evaluate(() => document.getElementById('mentions-legales').open));
});

test('client toolbar help tells that answers stay until "Recommencer"', async () => {
  const page = await openPage(`${PAGE_URL}?mode=client`);
  assert.match(await page.textContent('.toolbar-help'), /restent dans ce navigateur jusqu'à « Recommencer »/);
});

test('notices stay out of the Markdown export and of print', async () => {
  const page = await openPage(`${PAGE_URL}?mode=client`);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#btn_export')]);
  const markdown = await readFile(await download.path(), 'utf8');
  assert.doesNotMatch(markdown, /Vos données|Mentions légales|à compléter|Directeur de la publication/);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.isVisible('.legal-notices'), false);
});

test('client: axe finds no violation with both notices open', async () => {
  const page = await openPage(`${PAGE_URL}?mode=client`);
  await page.evaluate(() => document.querySelectorAll('.legal-notices details').forEach(d => { d.open = true; }));
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(tags => axe.run(document, { runOnly: { type: 'tag', values: tags } }), AXE_TAGS);
  assert.deepEqual(result.violations.map(v => v.id), []);
});

test('CSP is set and its connect-src matches SUBMIT.endpoint', () => {
  assert.equal(connectSrc(html), expectedConnectSrc(readConstant(html, 'SUBMIT').endpoint));
});

test('publication guard: refused while LEGAL is empty, accepted once filled', async () => {
  assert.ok(publicationProblems(html).some(p => p.startsWith('LEGAL.name')));
  let filled = html;
  for (const [key, value] of Object.entries({ ...FAKE_LEGAL })) {
    filled = filled.replace(new RegExp(`^(const LEGAL = \\{[\\s\\S]*?^  ${key}:\\s+)'',`, 'm'), `$1${JSON.stringify(value)},`);
  }
  filled = filled.replace(/^(const HOST = \{[\s\S]*?^  phone:\s+)'',/m, "$1'00 00 00 00 00',");
  assert.deepEqual(publicationProblems(filled), []);

  const dir  = await mkdtemp(join(tmpdir(), 'cadrage-mentions-'));
  const path = join(dir, 'filled.html');
  await writeFile(path, filled);
  const page = await openPage(`${pathToFileURL(path).href}?mode=client`);
  assert.equal(await page.locator('.legal-missing').count(), 0);
  assert.match(await page.textContent('#legal_notice'), /Camille Exemple EI/);
});
