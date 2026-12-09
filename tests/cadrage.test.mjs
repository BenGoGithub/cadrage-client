// End-to-end checks of cadrage-client.html in a headless browser.
// Run with `npm test` (needs a Chromium installed by `npx playwright install chromium`).
// Every value below is fictitious: no client data in this repository.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const PAGE_URL = pathToFileURL(new URL('../cadrage-client.html', import.meta.url).pathname).href;
const TODAY    = new Date().toISOString().slice(0, 10);

let browser, workDir;

before(async () => {
  browser = await chromium.launch();
  workDir = await mkdtemp(join(tmpdir(), 'cadrage-test-'));
});

after(async () => { await browser?.close(); });

/** Opens the page in a fresh context (empty localStorage); dialogs are accepted and recorded. */
async function openPage(mode = 'internal', { storage } = {}) {
  const context = await browser.newContext({ acceptDownloads: true });
  const page    = await context.newPage();
  const errors  = [];
  page.dialogs  = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('dialog', dialog => { page.dialogs.push(dialog.message()); dialog.accept(); });
  page.errors = errors;
  if (storage) {
    await page.goto(PAGE_URL);
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), storage);
  }
  await page.goto(mode === 'client' ? `${PAGE_URL}?mode=client` : PAGE_URL);
  return page;
}

/** Clicks a button that triggers a download; returns its file name and text. */
async function download(page, buttonId) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.click(`#${buttonId}`)]);
  return { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') };
}

/** Opens a case file through the hidden file input, then lets the page settle. */
async function openCaseFile(page, content, name = 'dossier.json') {
  const path = join(workDir, name);
  await writeFile(path, typeof content === 'string' ? content : JSON.stringify(content));
  await page.setInputFiles('#open_file_input', path);
  await page.waitForTimeout(200);
}

const envelope = data => ({ format: 'cadrage-client', schemaVersion: 1, mode: 'client', exportedAt: '2026-01-01T00:00:00.000Z', data });

async function fillSample(page) {
  await page.fill('#client_name', 'Atelier Fictif');
  await page.selectOption('#contact_type', 'E-mail');
  await page.fill('#contact_value', 'contact@exemple.test');
  await page.fill('#frustrations', 'Relances à la main');
  await page.click('#btn_add_moscow');
  await page.fill('.moscow-feature', 'Demande en ligne');
  await page.selectOption('.moscow-priority', 'Must');
  await page.check('[data-q="payment"] .q-unknown');
  await page.fill('[data-q="payment"] .q-note', 'à vérifier');
  await page.check('tr[data-task="updates"] input[data-party="provider"]');
}

async function readSample(page) {
  return {
    name:     await page.inputValue('#client_name'),
    type:     await page.inputValue('#contact_type'),
    contact:  await page.inputValue('#contact_value'),
    frust:    await page.inputValue('#frustrations'),
    feature:  await page.inputValue('.moscow-feature'),
    priority: await page.inputValue('.moscow-priority'),
    unknown:  await page.isChecked('[data-q="payment"] .q-unknown'),
    note:     await page.inputValue('[data-q="payment"] .q-note'),
    after:    await page.isChecked('tr[data-task="updates"] input[data-party="provider"]'),
  };
}

const SAMPLE = {
  name: 'Atelier Fictif', type: 'E-mail', contact: 'contact@exemple.test', frust: 'Relances à la main',
  feature: 'Demande en ligne', priority: 'Must', unknown: true, note: 'à vérifier', after: true,
};

test('internal case file opens again in the internal tool', async () => {
  const source = await openPage();
  await fillSample(source);
  await source.fill('#recueil_date', '2026-01-15');
  const file = await download(source, 'btn_save_file');
  assert.equal(file.name, `cadrage-atelier-fictif-${TODAY}.json`);

  const target = await openPage();
  await openCaseFile(target, file.text);
  assert.deepEqual(await readSample(target), SAMPLE);
  assert.equal(await target.inputValue('#recueil_date'), '2026-01-15');
  assert.deepEqual(target.errors, []);
});

test('client case file opens in the internal tool with default milestones', async () => {
  const client = await openPage('client');
  await fillSample(client);
  const file = await download(client, 'btn_save_file');
  assert.equal(JSON.parse(file.text).mode, 'client');

  const internal = await openPage();
  await openCaseFile(internal, file.text);
  assert.deepEqual(await readSample(internal), SAMPLE);
  assert.equal(await internal.locator('#jalons_tbody tr').count(), 5);
  assert.deepEqual(internal.errors, []);
});

const REFUSED = {
  'not JSON':               ['{ pas du json', 'unreadable'],
  'wrong format':           [{ ...envelope({}), format: 'autre' }, 'unreadable'],
  'newer schema':           [{ ...envelope({}), schemaVersion: 2 }, 'tooRecent'],
  'text field as object':   [envelope({ client_name: { a: 1 } }), 'unreadable'],
  'checkbox as text':       [envelope({ validation_mode_signature: 'false' }), 'unreadable'],
  'list not an array':      [envelope({ moscow: 'oops' }), 'unreadable'],
  'priority out of list':   [envelope({ moscow: [{ feature: 'x', priority: 'Urgent' }] }), 'unreadable'],
  'contact type unknown':   [envelope({ contact_type: 'Fax' }), 'unreadable'],
  'milestone date as num':  [envelope({ jalons: [{ name: 'x', deadline: 20260101 }] }), 'unreadable'],
};
const MESSAGES = {
  unreadable: "Ce fichier n'est pas un dossier de cadrage lisible.",
  tooRecent:  "Ce dossier vient d'une version plus récente de l'outil : mettez la page à jour puis réessayez.",
};

for (const [label, [content, error]] of Object.entries(REFUSED)) {
  test(`refuses a case file: ${label}`, async () => {
    const page = await openPage();
    await fillSample(page);
    await openCaseFile(page, content);
    assert.deepEqual(page.dialogs, [MESSAGES[error]]);
    assert.deepEqual(await readSample(page), SAMPLE);
  });
}

test('a refused file keeps the text typed just before', async () => {
  const page = await openPage();
  await page.fill('#client_name', 'Saisie en cours');
  await openCaseFile(page, envelope({ moscow: 'oops' }));
  assert.equal(await page.inputValue('#client_name'), 'Saisie en cours');
  await page.reload();
  assert.equal(await page.inputValue('#client_name'), 'Saisie en cours');
});

test('a case file with unknown extra keys still opens', async () => {
  const page = await openPage();
  await openCaseFile(page, envelope({ client_name: 'Atelier Fictif', future_key: 42 }));
  assert.deepEqual(page.dialogs, []);
  assert.equal(await page.inputValue('#client_name'), 'Atelier Fictif');
});

test('multi-line answers stay inside their Markdown list item', async () => {
  const page = await openPage();
  await page.fill('#budget_notes', 'ligne 1\n- ligne 2\n\nligne 4');
  const { text } = await download(page, 'btn_export_full');
  assert.ok(text.includes('- **Précisions sur le budget :** ligne 1\n  - ligne 2\n  \n  ligne 4\n- **Ce que le budget couvre :**'), text);
});

test('file name falls back to "client" when the name has no latin letter', async () => {
  const page = await openPage();
  await page.fill('#client_name', '———');
  const { name } = await download(page, 'btn_save_file');
  assert.equal(name, `cadrage-client-${TODAY}.json`);
});

test('a save from before template version 2 is migrated', async () => {
  const legacy = JSON.stringify({ client_name: 'Ancien', budget: '500 €', maintenance: 'Mises à jour', internal_notes: 'Note' });
  const page = await openPage('internal', { storage: ['cadrage_client_v1', legacy] });
  assert.equal(await page.inputValue('#client_name'), 'Ancien');
  assert.equal(await page.inputValue('#budget_notes'), '500 €');
  assert.equal(await page.inputValue('#after_other'), 'Mises à jour');
  assert.equal(await page.inputValue('#decisions_tbody input[data-key="decision"]'), 'Note');
});
