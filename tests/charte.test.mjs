// Checks of the brand guidelines page (plan: docs/plans/plan-code-charte-graphique-html.md).
// Run with `npm test`. Every value below is fictitious: no client data in this repository.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const PAGE_URL = pathToFileURL(new URL('../charte-graphique.html', import.meta.url).pathname).href;
const AXE_PATH = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

let browser;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

/** Opens the page in a fresh context (empty localStorage). */
async function openPage(viewport = { width: 1280, height: 900 }) {
  const context = await browser.newContext({ viewport, acceptDownloads: true });
  const page = await context.newPage();
  await page.goto(PAGE_URL);
  return page;
}

/** Fills the first contrast pair. */
async function fillPair(page, texte, fond) {
  const row = page.locator('#tb_contrastes tr').first();
  await row.locator('input[data-col="texte"]').fill(texte);
  await row.locator('input[data-col="fond"]').fill(fond);
}

test('colour maths follow WCAG 2.x', async () => {
  const page = await openPage();
  const r = await page.evaluate(() => ({
    dark: contrastRatio('#1A1A1A', '#FFFFFF'),
    grey: contrastRatio('777', '#fff'),
    same: contrastRatio('#123456', '#123456'),
    max: contrastRatio('#000', '#FFF'),
    bad: contrastRatio('#12345', '#FFF'),
    short: normalizeHex('abc'),
    rgb: hexToRgb('#1F3A5F'),
  }));
  assert.equal(r.dark.toFixed(1), '17.4');
  assert.ok(r.grey < 4.5 && r.grey > 4.4);
  assert.equal(r.same, 1);
  assert.equal(r.max, 21);
  assert.equal(r.bad, null);
  assert.equal(r.short, '#AABBCC');
  assert.deepEqual(r.rgb, [31, 58, 95]);
  await page.context().close();
});

test('contrast row shows ratio and AA verdict by pair type', async () => {
  const page = await openPage();
  const row = page.locator('#tb_contrastes tr').first();
  await fillPair(page, '#777777', '#FFFFFF');
  assert.equal(await row.locator('[data-auto="aa"]').textContent(), 'Non');
  await row.locator('select[data-col="type"]').selectOption({ index: 1 });
  assert.equal(await row.locator('[data-auto="aa"]').textContent(), 'Oui');
  assert.equal(await page.locator('#c_contrast').isChecked(), true);
  await page.context().close();
});

test('palette computes RGB and feeds the contrast suggestions', async () => {
  const page = await openPage();
  const row = page.locator('#tb_palette tr').first();
  await row.locator('input[data-col="nom"]').fill('Bleu nuit');
  await row.locator('input[data-col="hex"]').fill('1f3a5f');
  assert.equal(await row.locator('[data-auto="rgb"]').textContent(), '31, 58, 95');
  assert.equal(await page.locator('#palette_hex option').getAttribute('value'), '#1F3A5F');
  await page.context().close();
});

test('answers survive a reload', async () => {
  const page = await openPage();
  await page.fill('#f_mission', 'Mission fictive');
  await page.selectOption('#s_mission', 'Proposé');
  await page.click('[data-example="valeurs"]');
  await page.waitForTimeout(400);
  await page.reload();
  assert.equal(await page.inputValue('#f_mission'), 'Mission fictive');
  assert.equal(await page.inputValue('#s_mission'), 'Proposé');
  assert.equal(await page.inputValue('#f_valeurs'), 'Authenticité, simplicité, accueil');
  assert.match(await page.textContent('#counter'), /^2\/\d+ champs remplis · À recueillir : 0 · Proposé : 1/);
  await page.context().close();
});

test('case file round-trips and foreign JSON is refused', async () => {
  const page = await openPage();
  await page.fill('#f_code_client', 'CLI-00');
  await page.fill('#f_version', 'v1.0');
  await page.fill('#f_cibles', 'Public fictif');
  await page.click('[data-add="journal"]');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#btn_save_file')]);
  assert.equal(download.suggestedFilename(), 'charte-graphique-CLI-00-v1.0.json');
  const text = await readFile(await download.path(), 'utf8');

  const fresh = await openPage();
  const result = await fresh.evaluate(t => {
    applyData(parseCaseFile(t));
    return { cibles: document.getElementById('f_cibles').value, journal: document.querySelectorAll('#tb_journal tr').length };
  }, text);
  assert.deepEqual(result, { cibles: 'Public fictif', journal: 2 });
  const refused = await fresh.evaluate(() => {
    try { parseCaseFile(JSON.stringify({ format: 'cadrage', version: 1, data: {} })); return null; } catch (e) { return e.message; }
  });
  assert.match(refused, /pas un dossier de charte graphique/);
  await page.context().close();
  await fresh.context().close();
});

test('Markdown export carries the 8 sections and the answers', async () => {
  const page = await openPage();
  await page.fill('#f_ton', 'Ligne 1 | avec barre\nLigne 2');
  const md = await page.evaluate(() => buildMarkdown());
  for (const title of ['1. Fondations', '2. Logo', '3. Couleurs', '4. Typographie', '5. Images et iconographie',
    '6. Mise en page et composants web', '7. Déclinaisons', '8. Livrables et gouvernance', 'Contrôle avant validation']) {
    assert.ok(md.includes(`## ${title}`), title);
  }
  assert.ok(md.includes('| Ton rédactionnel | Ligne 1 \\| avec barre<br>Ligne 2 |  |'));
  await page.context().close();
});

test('deleting a row renumbers the remaining labels', async () => {
  const page = await openPage();
  await page.click('[aria-label="Supprimer la ligne 1 : Échelle typographique (écran)"]');
  const first = page.locator('#tb_echelle tr').first().locator('input[data-col="niveau"]');
  assert.equal(await first.inputValue(), 'H2');
  assert.equal(await first.getAttribute('aria-label'), 'Niveau, ligne 1');
  await page.context().close();
});

for (const viewport of [{ width: 390, height: 664 }, { width: 320, height: 640 }]) {
  test(`axe finds no WCAG 2.2 A/AA violation at ${viewport.width} px`, async () => {
    const page = await openPage(viewport);
    await fillPair(page, '#1A1A1A', '#FFFFFF');
    await page.addScriptTag({ path: AXE_PATH });
    const result = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), AXE_TAGS);
    assert.deepEqual(result.violations.map(v => `${v.id}: ${v.nodes.length}`), []);
    await page.context().close();
  });
}
