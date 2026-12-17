// "Envoyer mon dossier" in the client version, against a fake middleware
// (requests are intercepted, nothing leaves the machine). The page under test is
// a temporary copy configured with a throwaway key. Every value is fictitious.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { generateRecipient, unseal } from './sealed.mjs';
import { expectedConnectSrc } from '../scripts/check-publication.mjs';

const SOURCE   = new URL('../cadrage-client.html', import.meta.url);
const ENDPOINT = 'https://middleware.test/cadrage';
const CORS     = { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'Retry-After' };
const REF      = 'R-20260101-ab12';
const FOOTER_OFF = "Vos réponses restent sur votre appareil — elles ne sont envoyées à aucun serveur";

let browser, workDir, recipient, source;

before(async () => {
  browser   = await chromium.launch();
  workDir   = await mkdtemp(join(tmpdir(), 'cadrage-envoi-'));
  recipient = await generateRecipient();
  source    = await readFile(SOURCE, 'utf8');
});

after(async () => { await browser?.close(); });

/** Writes a copy of the page with the SUBMIT settings replaced; returns its URL. */
async function configuredPage(name, settings) {
  let html = source;
  for (const [key, value] of Object.entries(settings)) {
    const line = new RegExp(`^(  ${key}:\\s+)[^,]+,`, 'm');
    assert.match(html, line, `SUBMIT.${key} not found`);
    html = html.replace(line, (_, start) => `${start}${JSON.stringify(value)},`);
  }
  // Same step as a real activation: the CSP must allow the endpoint origin.
  if (settings.endpoint) html = html.replace("connect-src 'none'", `connect-src ${expectedConnectSrc(settings.endpoint)}`);
  const path = join(workDir, `${name}.html`);
  await writeFile(path, html);
  return pathToFileURL(path).href;
}

const enabled = (extra = {}) => ({ endpoint: ENDPOINT, publicKey: recipient.publicKey, keyId: recipient.keyId, ...extra });

/**
 * Opens a page with a fake middleware. `answers.token` and `answers.submit` are
 * functions returning `{ status, body, headers }`, or 'abort' to cut the connection.
 */
async function openPage(url, { mode = 'client', consent = true, answers = {} } = {}) {
  const context = await browser.newContext({ acceptDownloads: true });
  const page    = await context.newPage();
  const server  = { requests: [], posts: [], tokens: 0 };
  const token   = answers.token  ?? (() => ({ status: 200, body: { token: `jeton-${++server.tokens}`, expiresAt: new Date(Date.now() + 3600e3).toISOString() } }));
  const submit  = answers.submit ?? (() => ({ status: 202, body: { ref: REF } }));

  await context.route('https://middleware.test/**', async route => {
    const request = route.request();
    server.requests.push(`${request.method()} ${new URL(request.url()).pathname}`);
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: { ...CORS, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST' } });
    }
    const isPost = request.method() === 'POST';
    if (isPost) server.posts.push({ body: request.postDataJSON(), contentType: request.headers()['content-type'] });
    const answer = await (isPost ? submit : token)();
    if (answer === 'abort') return route.abort('connectionfailed');
    return route.fulfill({ status: answer.status, contentType: 'application/json', headers: { ...CORS, ...answer.headers }, body: JSON.stringify(answer.body ?? {}) });
  });

  page.errors  = [];
  page.dialogs = [];
  page.on('pageerror', err => page.errors.push(err.message));
  page.on('dialog', dialog => { page.dialogs.push(dialog.message()); consent ? dialog.accept() : dialog.dismiss(); });
  await page.goto(mode === 'client' ? `${url}?mode=client` : url);
  await page.waitForTimeout(150);
  return { page, server };
}

async function fillSample(page) {
  await page.fill('#client_name', 'Atelier Fictif');
  await page.fill('#contact_value', 'contact@exemple.test');
  await page.fill('#frustrations', 'Relances à la main');
  await page.click('#btn_add_moscow');
  await page.fill('.moscow-feature', 'Demande en ligne');
}

/** Clicks the send button and waits for the status zone; returns its key and text. */
async function send(page) {
  await page.click('#btn_submit');
  const zone = page.locator('#submit_status:not([hidden])');
  await zone.waitFor();
  return { key: await zone.getAttribute('data-status'), text: await zone.locator('p').innerText(), actions: await zone.locator('button').allInnerTexts() };
}

const SAVE = '💾 Enregistrer mon dossier';

test('no send button in the internal tool', async () => {
  const { page, server } = await openPage(await configuredPage('on', enabled()), { mode: 'internal' });
  assert.equal(await page.locator('#btn_submit').count(), 0);
  assert.equal(await page.locator('#email_confirm').count(), 0);
  assert.deepEqual(server.requests, []);
  assert.deepEqual(page.errors, []);
});

test('without configuration the client version is unchanged and silent', async () => {
  const { page, server } = await openPage(pathToFileURL(SOURCE.pathname).href);
  assert.ok(await page.locator('#btn_submit').isHidden());
  assert.ok((await page.locator('.app-footer').innerText()).startsWith(FOOTER_OFF));
  assert.deepEqual(server.requests, []);
  assert.deepEqual(page.errors, []);
});

test('a key that does not match its id keeps sending disabled', async () => {
  const { page, server } = await openPage(await configuredPage('badkey', enabled({ keyId: 'autre' })));
  assert.ok(await page.locator('#btn_submit').isHidden());
  assert.deepEqual(server.requests, []);
});

test('the case file is sent sealed and opens to the saved file', async () => {
  const { page, server } = await openPage(await configuredPage('on', enabled()));
  assert.ok(await page.locator('#btn_submit').isVisible());
  assert.ok((await page.locator('.app-footer').innerText()).includes("L'envoi est chiffré"));
  assert.deepEqual(server.requests, ['GET /cadrage/token']);

  await fillSample(page);
  const result = await send(page);
  assert.equal(result.key, 'sent');
  assert.ok(result.text.includes(REF), result.text);
  assert.deepEqual(result.actions, []);
  assert.equal(page.dialogs.length, 1);
  assert.ok(page.dialogs[0].includes('3 ans'), page.dialogs[0]);

  assert.equal(server.posts.length, 1);
  const { body, contentType } = server.posts[0];
  assert.equal(contentType, 'application/json');
  assert.deepEqual(Object.keys(body), ['format', 'schemaVersion', 'token', 'email_confirm', 'sealed']);
  assert.deepEqual([body.format, body.schemaVersion, body.token, body.email_confirm], ['cadrage-client-sealed', 1, 'jeton-1', '']);
  assert.equal(body.sealed.keyId, recipient.keyId);
  const raw = JSON.stringify(body);
  for (const clear of ['Atelier', 'exemple.test', 'Relances', 'Demande en ligne']) assert.ok(!raw.includes(clear), clear);

  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#btn_save_file')]);
  const saved  = JSON.parse(await readFile(await download.path(), 'utf8'));
  const opened = await unseal(body.sealed, recipient.privateKey);
  assert.deepEqual({ ...opened, exportedAt: '' }, { ...saved, exportedAt: '' });
  assert.equal(opened.mode, 'client');
  assert.deepEqual(page.errors, []);
});

test('a second submission recalls the first one, and "Recommencer" forgets it', async () => {
  const { page, server } = await openPage(await configuredPage('on', enabled()));
  await fillSample(page);
  await send(page);
  await page.reload();
  await page.waitForTimeout(150);
  await send(page);
  assert.equal(server.posts.length, 2);
  assert.ok(page.dialogs[1].includes(REF), page.dialogs[1]);
  assert.ok(page.dialogs[1].includes('3 ans'));

  await page.click('#btn_reset');
  assert.equal(await page.evaluate(() => localStorage.getItem('cadrage_client_last_submit')), null);
});

test('refused consent sends nothing', async () => {
  const { page, server } = await openPage(await configuredPage('on', enabled()), { consent: false });
  await fillSample(page);
  await page.click('#btn_submit');
  await page.waitForTimeout(300);
  assert.equal(page.dialogs.length, 1);
  assert.deepEqual(server.posts, []);
  assert.ok(await page.locator('#submit_status').isHidden());
});

test('an empty case file is not sent', async () => {
  const { page, server } = await openPage(await configuredPage('on', enabled()));
  const result = await send(page);
  assert.equal(result.key, 'empty');
  assert.deepEqual(page.dialogs, []);
  assert.deepEqual(server.posts, []);
});

test('a case file over the size limit is not posted', async () => {
  const { page, server } = await openPage(await configuredPage('small', enabled({ maxBytes: 2000 })));
  await fillSample(page);
  await page.fill('#frustrations', 'Texte fictif. '.repeat(300));
  const result = await send(page);
  assert.equal(result.key, 'tooLarge');
  assert.deepEqual(result.actions, [SAVE]);
  assert.deepEqual(server.posts, []);
});

test('a double click sends once, and the button is busy meanwhile', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const { page, server } = await openPage(await configuredPage('on', enabled()), {
    answers: { submit: async () => { await gate; return { status: 202, body: { ref: REF } }; } },
  });
  await fillSample(page);
  await page.click('#btn_submit');
  await page.locator('#btn_submit:disabled').waitFor();
  assert.equal(await page.locator('#btn_submit').innerText(), 'Envoi en cours…');
  await page.evaluate(() => submitCaseFile());
  release();
  await page.locator('#submit_status:not([hidden])').waitFor();
  assert.equal(server.posts.length, 1);
  assert.equal(page.dialogs.length, 1);
  assert.equal(await page.locator('#btn_submit').innerText(), '📨 Envoyer mon dossier');
  assert.ok(await page.locator('#btn_submit').isEnabled());
});

test('an expired token is renewed before sending', async () => {
  let issued = 0;
  const { page, server } = await openPage(await configuredPage('on', enabled()), {
    answers: { token: () => ({ status: 200, body: { token: `jeton-${++issued}`, expiresAt: new Date(Date.now() + (issued === 1 ? 1000 : 3600e3)).toISOString() } }) },
  });
  await fillSample(page);
  assert.equal((await send(page)).key, 'sent');
  assert.deepEqual(server.requests.filter(r => r.startsWith('GET')), ['GET /cadrage/token', 'GET /cadrage/token']);
  assert.equal(server.posts[0].body.token, 'jeton-2');
});

test('no token available: nothing is posted, the file can be saved', async () => {
  const { page, server } = await openPage(await configuredPage('on', enabled()), { answers: { token: () => 'abort' } });
  assert.ok(await page.locator('#btn_submit').isVisible());
  await fillSample(page);
  const result = await send(page);
  assert.equal(result.key, 'network');
  assert.deepEqual(result.actions, [SAVE]);
  assert.deepEqual(server.posts, []);
});

test('the honeypot value is sent as typed', async () => {
  const { page, server } = await openPage(await configuredPage('on', enabled()));
  await fillSample(page);
  await page.evaluate(() => { document.getElementById('email_confirm').value = 'robot@exemple.test'; });
  await send(page);
  assert.equal(server.posts[0].body.email_confirm, 'robot@exemple.test');
  assert.ok(!(await page.locator('#email_confirm').isVisible()) || (await page.locator('#email_confirm').boundingBox()).x < 0);
});

const RELOAD = '↻ Recharger la page';
const FAILURES = {
  '400 invalid_envelope':     [{ status: 400, body: { error: 'invalid_envelope' } },       'outdated',    [RELOAD, SAVE]],
  '403 invalid_token':        [{ status: 403, body: { error: 'invalid_token' } },          'token',       []],
  '409 unknown_key':          [{ status: 409, body: { error: 'unknown_key' } },            'outdated',    [RELOAD, SAVE]],
  '413 too_large':            [{ status: 413, body: { error: 'too_large' } },              'tooLarge',    [SAVE]],
  '415 unsupported media':    [{ status: 415, body: { error: 'unsupported_media_type' } }, 'failed',      [SAVE]],
  '422 unsupported_version':  [{ status: 422, body: { error: 'unsupported_version' } },    'outdated',    [RELOAD, SAVE]],
  '503 unavailable':          [{ status: 503, body: { error: 'unavailable' } },            'unavailable', [SAVE]],
  '500 unknown':              [{ status: 500, body: {} },                                  'unavailable', [SAVE]],
  '202 without reference':    [{ status: 202, body: {} },                                  'unavailable', [SAVE]],
  'connection cut':           ['abort',                                                    'network',     [SAVE]],
};

for (const [label, [answer, key, actions]] of Object.entries(FAILURES)) {
  test(`failed submission: ${label}`, async () => {
    const { page, server } = await openPage(await configuredPage('on', enabled()), { answers: { submit: () => answer } });
    await fillSample(page);
    const result = await send(page);
    assert.equal(result.key, key);
    assert.deepEqual(result.actions, actions);
    assert.equal(server.posts.length, 1, 'no automatic retry');
    assert.equal(await page.inputValue('#client_name'), 'Atelier Fictif');
    assert.equal(await page.evaluate(() => localStorage.getItem('cadrage_client_last_submit')), null);
    assert.ok(await page.locator('#btn_submit').isEnabled());
    assert.ok(!result.text.includes('Atelier'));
    assert.deepEqual(page.errors, []);
  });
}

test('after a refused token a new one is requested', async () => {
  const { page, server } = await openPage(await configuredPage('on', enabled()), { answers: { submit: () => ({ status: 403, body: { error: 'invalid_token' } }) } });
  await fillSample(page);
  await send(page);
  await page.waitForTimeout(200);
  assert.equal(server.requests.filter(r => r.startsWith('GET')).length, 2);
});

test('the fallback button saves the case file', async () => {
  const { page } = await openPage(await configuredPage('on', enabled()), { answers: { submit: () => ({ status: 503, body: {} }) } });
  await fillSample(page);
  await send(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#submit_status button')]);
  assert.equal(JSON.parse(await readFile(await download.path(), 'utf8')).data.client_name, 'Atelier Fictif');
});

test('a request without answer is given up after the time limit', async () => {
  const { page, server } = await openPage(await configuredPage('fast', enabled({ timeoutMs: 400 })), {
    answers: { submit: () => new Promise(resolve => setTimeout(() => resolve({ status: 202, body: { ref: REF } }), 1500)) },
  });
  await fillSample(page);
  assert.equal((await send(page)).key, 'network');
  assert.equal(server.posts.length, 1);
});

test('rate limit: the button waits for Retry-After', async () => {
  const { page } = await openPage(await configuredPage('on', enabled()), {
    answers: { submit: () => ({ status: 429, body: { error: 'rate_limited' }, headers: { 'Retry-After': '2' } }) },
  });
  await fillSample(page);
  const result = await send(page);
  assert.equal(result.key, 'rateLimited');
  assert.ok(result.text.includes('1 minute,'), result.text);
  assert.deepEqual(result.actions, [SAVE]);
  assert.ok(await page.locator('#btn_submit').isDisabled());
  await page.locator('#btn_submit:enabled').waitFor({ timeout: 4000 });
});
