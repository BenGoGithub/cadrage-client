// Sealing of the case file in the browser, checked against an independent
// unsealing in Node. Every value below is fictitious: no client data in this repository.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { generateRecipient, thumbprint, unseal } from './sealed.mjs';

const PAGE_URL = pathToFileURL(new URL('../cadrage-client.html', import.meta.url).pathname).href;
const FIXTURE  = new URL('./fixtures/sealed-v1.json', import.meta.url);

const CASE_FILE = {
  format: 'cadrage-client', schemaVersion: 1, mode: 'client', exportedAt: '2026-01-01T00:00:00.000Z',
  data: { client_name: 'Atelier Fictif', frustrations: 'Relances à la main — « trop long »', moscow: [] },
};

let browser, page, recipient;

before(async () => {
  browser   = await chromium.launch();
  page      = await browser.newPage();
  recipient = await generateRecipient();
  await page.goto(`${PAGE_URL}?mode=client`);
});

after(async () => { await browser?.close(); });

const seal = (caseFile = CASE_FILE) =>
  page.evaluate(([file, key, id]) => sealCaseFile(file, key, id), [caseFile, recipient.publicKey, recipient.keyId]);

test('a sealed case file opens with the private key and is unchanged', async () => {
  const sealed = await seal();
  assert.deepEqual(Object.keys(sealed), ['alg', 'keyId', 'epk', 'salt', 'iv', 'ciphertext']);
  assert.equal(sealed.alg, 'ECDH-P256+HKDF-SHA256+AES-256-GCM');
  assert.deepEqual(Object.keys(sealed.epk), ['crv', 'kty', 'x', 'y']);
  assert.deepEqual(await unseal(sealed, recipient.privateKey), CASE_FILE);
});

test('nothing readable in the sealed object, and every sealing is unique', async () => {
  const [first, second] = [await seal(), await seal()];
  const text = JSON.stringify(first);
  for (const clear of ['Atelier', 'Fictif', 'Relances', 'client_name']) assert.ok(!text.includes(clear), clear);
  assert.ok(!text.includes(Buffer.from('Atelier Fictif').toString('base64url')));
  for (const key of ['salt', 'iv', 'ciphertext']) assert.notEqual(first[key], second[key], key);
  assert.notEqual(first.epk.x, second.epk.x);
  assert.equal(Buffer.from(first.salt, 'base64url').length, 32);
  assert.equal(Buffer.from(first.iv, 'base64url').length, 12);
});

test('a sealed object does not open once its bound fields are changed', async () => {
  const sealed = await seal();
  await assert.rejects(unseal({ ...sealed, keyId: 'autre' }, recipient.privateKey));
  await assert.rejects(unseal({ ...sealed, alg: 'autre' }, recipient.privateKey));
  await assert.rejects(unseal(sealed, recipient.privateKey, 2));
  await assert.rejects(unseal(sealed, (await generateRecipient()).privateKey));
});

test('a large case file is sealed whole', async () => {
  const large  = { ...CASE_FILE, data: { ...CASE_FILE.data, budget_notes: 'é'.repeat(120000) } };
  const sealed = await seal(large);
  assert.deepEqual(await unseal(sealed, recipient.privateKey), large);
});

test('the page computes the same key thumbprint as Node (RFC 7638)', async () => {
  assert.equal(await page.evaluate(key => jwkThumbprint(key), recipient.publicKey), recipient.keyId);
  // Example of RFC 7638 uses RSA; this checks the canonical member order on an EC key instead.
  assert.equal(await thumbprint({ y: recipient.publicKey.y, x: recipient.publicKey.x, kty: 'EC', crv: 'P-256', ext: true }), recipient.keyId);
});

test('the frozen example still opens (reference for the pick-up script)', async () => {
  const fixture = JSON.parse(await readFile(FIXTURE, 'utf8'));
  assert.equal(await thumbprint(fixture.testPrivateKey), fixture.envelope.sealed.keyId);
  assert.deepEqual(await unseal(fixture.envelope.sealed, fixture.testPrivateKey, fixture.envelope.schemaVersion), fixture.caseFile);
});
