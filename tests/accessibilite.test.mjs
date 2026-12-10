// Accessibility checks of the client version (audit of 2026-12-09, fix plan of 2026-12-10).
// axe-core covers part of WCAG only: the targeted checks below cover what it does not see.
// Run with `npm test`. Every value below is fictitious: no client data in this repository.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const PAGE_URL  = `${pathToFileURL(new URL('../cadrage-client.html', import.meta.url).pathname).href}?mode=client`;
const AXE_PATH  = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const AXE_TAGS  = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PHONE     = { width: 390, height: 664 };
const SMALL     = { width: 320, height: 640 };

let browser;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

/** Opens the client version with a given viewport (fresh context, empty localStorage). */
async function openClient(viewport = PHONE) {
  const context = await browser.newContext({ viewport });
  const page    = await context.newPage();
  await page.goto(PAGE_URL);
  return page;
}

/** Adds one need to §5, with its text and priority. */
async function addNeed(page, text = 'Prendre une demande en ligne', priority = 'Should') {
  await page.click('section[data-section="5"] button:has-text("Ajouter")');
  const row = page.locator('#moscow_tbody tr').last();
  await row.locator('.moscow-feature').fill(text);
  await row.locator('.moscow-priority').selectOption(priority);
  return row;
}

/** Runs axe on the page; returns "rule: targets" for each violation. */
async function axeViolations(page) {
  await page.addScriptTag({ path: AXE_PATH });
  return page.evaluate(async tags => {
    const result = await axe.run(document, { runOnly: tags });
    return result.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`);
  }, AXE_TAGS);
}

// ── axe scan ───────────────────────────────────────────────────────────────

for (const [label, viewport] of [['phone', PHONE], ['320 px', SMALL]]) {
  test(`axe finds no WCAG A/AA violation, empty page (${label})`, async () => {
    const page = await openClient(viewport);
    assert.deepEqual(await axeViolations(page), []);
  });

  test(`axe finds no WCAG A/AA violation, with a need and a folded header (${label})`, async () => {
    const page = await openClient(viewport);
    await addNeed(page);
    await page.click('#btn_toggle_header');
    assert.deepEqual(await axeViolations(page), []);
  });
}

// ── Names that axe does not judge ──────────────────────────────────────────

test('each §7 checkbox is named after its task and its column', async () => {
  const page  = await openClient();
  const names = await page.$$eval('#after_tbody input[type="checkbox"]', boxes => boxes.map(b => b.getAttribute('aria-label')));
  assert.equal(names.length, 24);
  for (const name of ['Répondre aux utilisateurs (questions, demandes) : Vous',
                      'Mettre à jour le contenu (textes, photos, tarifs) : Votre prestataire',
                      'Formation et accompagnement au démarrage : Je ne sais pas encore']) {
    assert.equal(await page.getByRole('checkbox', { name, exact: true }).count(), 1, name);
  }
});

test('need controls are named, and follow the text of the need', async () => {
  const page = await openClient();
  await page.click('section[data-section="5"] button:has-text("Ajouter")');
  const row  = page.locator('#moscow_tbody tr').last();
  const name = cls => row.locator(cls).getAttribute('aria-label');
  assert.equal(await name('.moscow-feature'), 'Besoin');
  assert.equal(await name('.moscow-type'), 'Type du besoin');
  assert.equal(await name('.moscow-priority'), 'Importance du besoin');
  assert.equal(await name('.btn-del'), 'Supprimer ce besoin');

  await row.locator('.moscow-feature').fill('Prendre une demande en ligne');
  assert.equal(await name('.moscow-type'), 'Type du besoin : Prendre une demande en ligne');
  assert.equal(await name('.moscow-priority'), 'Importance du besoin : Prendre une demande en ligne');
  assert.equal(await name('.btn-del'), 'Supprimer le besoin : Prendre une demande en ligne');
});

test('budget fields are grouped under the question and keep their name once typed in', async () => {
  const page = await openClient();
  assert.equal((await page.textContent('fieldset[data-q="budget"] > legend')).trim(), 'Quel budget envisagez-vous ?');
  const expected = {
    budget_setup_min:        'Mise en place, minimum',
    budget_setup_max:        'Mise en place, maximum',
    budget_setup_tax:        'Mise en place : HT ou TTC',
    budget_recurring_period: 'Récurrent : période',
    budget_recurring_min:    'Récurrent, minimum',
    budget_recurring_max:    'Récurrent, maximum',
    budget_recurring_tax:    'Récurrent : HT ou TTC',
  };
  for (const [id, name] of Object.entries(expected)) {
    assert.equal(await page.getAttribute(`#${id}`, 'aria-label'), name, id);
  }
});

test('the note of an unknown answer names its question', async () => {
  const page = await openClient();
  const box  = page.locator('[data-q="client_name"]');
  const name = (await page.textContent('label[for="client_name"]')).trim();
  assert.equal(await box.locator('.q-note').getAttribute('aria-label'), `Précision sur : ${name}`);
});

test('identity and contact fields can be filled automatically', async () => {
  const page = await openClient();
  assert.equal(await page.getAttribute('#client_name', 'autocomplete'), 'organization');
  assert.equal(await page.getAttribute('#contact_name', 'autocomplete'), 'name');
  for (const [type, token] of [['E-mail', 'email'], ['Téléphone', 'tel'], ['Autre', 'off'], ['', 'off']]) {
    await page.selectOption('#contact_type', type);
    assert.equal(await page.getAttribute('#contact_value', 'autocomplete'), token, type || 'no type');
  }
});

// ── Focus ──────────────────────────────────────────────────────────────────

test('keyboard focus shows a 2 px outline on checkboxes, fields and buttons', async () => {
  const page = await openClient();
  await page.keyboard.press('Tab');           // keyboard modality, as for a real user
  for (const selector of ['#after_tbody input[type="checkbox"]', '.q-unknown', '#client_name', '#contact_type', '.btn-example']) {
    const outline = await page.$eval(selector, el => {
      el.focus();
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    assert.notEqual(outline.style, 'none', selector);
    assert.ok(outline.width >= 2, `${selector}: ${outline.width} px`);
  }
});

for (const [label, viewport] of [['phone', PHONE], ['320 px', SMALL]]) {
  test(`going back up with the keyboard, no field hides under the expanded header (${label})`, async () => {
    const page = await openClient(viewport);
    await page.$eval('#after_tbody tr:last-child input:last-child', el => el.focus());
    const hidden = [];
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Shift+Tab');
      const state = await page.evaluate(() => {
        const el = document.activeElement;
        if (el.closest('header')) return null;
        const headerBottom = document.querySelector('header').getBoundingClientRect().bottom;
        return { id: el.id || el.className, top: el.getBoundingClientRect().top, headerBottom };
      });
      if (state && state.top < state.headerBottom) hidden.push(state.id);
    }
    assert.deepEqual(hidden, []);
  });
}

// ── Phone ──────────────────────────────────────────────────────────────────

test('form fields use 16 px text on a phone (no zoom in Safari iOS)', async () => {
  const page  = await openClient();
  await addNeed(page);
  const small = await page.$$eval('main input:not([type="checkbox"]):not([tabindex="-1"]), main textarea, main select',
    els => els.filter(el => el.offsetParent && parseFloat(getComputedStyle(el).fontSize) < 16)
              .map(el => el.id || el.className));
  assert.deepEqual(small, []);
});

// ── Lot 2: minor defects ───────────────────────────────────────────────────

test('every column header has a text, also in the internal tool', async () => {
  for (const mode of ['client', 'internal']) {
    const context = await browser.newContext({ viewport: PHONE });
    const page    = await context.newPage();
    await page.goto(mode === 'client' ? PAGE_URL : PAGE_URL.replace('?mode=client', ''));
    await page.addScriptTag({ path: AXE_PATH });
    const violations = await page.evaluate(async () =>
      (await axe.run(document, { runOnly: ['empty-table-header'] })).violations.flatMap(v => v.nodes.map(n => n.target.join(' '))));
    assert.deepEqual(violations, [], mode);
  }
});

test('"Reprendre l\'exemple" buttons name their question', async () => {
  const page  = await openClient();
  const names = await page.$$eval('.btn-example', buttons => buttons.map(b => b.getAttribute('aria-label')));
  assert.equal(names.length, 21);
  assert.equal(new Set(names).size, names.length, 'names are unique');
  const question = (await page.textContent('label[for="client_name"]')).trim();
  assert.ok(names.includes(`Reprendre l'exemple : ${question}`), names[0]);
});

test('the autosave time is announced, once per change of its text', async () => {
  const page = await openClient();
  assert.equal(await page.getAttribute('#last_saved', 'aria-live'), 'polite');
  // Saves in the same minute leave the text untouched: nothing new to announce.
  const changes = await page.evaluate(async () => {
    let count = 0;
    new MutationObserver(records => { count += records.length; })
      .observe(document.getElementById('last_saved'), { childList: true, characterData: true, subtree: true });
    const counts = [];
    for (const iso of ['2026-01-01T10:00:05', '2026-01-01T10:00:40', '2026-01-01T10:01:10']) {
      showLastSaved(iso);
      await new Promise(resolve => setTimeout(resolve, 0));   // let the observer report
      counts.push(count);
    }
    return counts;
  });
  assert.equal(changes[1] - changes[0], 0, 'same minute: no change');
  assert.ok(changes[2] > changes[1], 'next minute: announced');
});

test('"Reprendre l\'exemple" buttons are 24 px high at least, 44 px on a phone', async () => {
  for (const [viewport, min] of [[{ width: 1280, height: 800 }, 24], [PHONE, 44]]) {
    const page    = await openClient(viewport);
    const heights = await page.$$eval('.btn-example', buttons => buttons.map(b => b.getBoundingClientRect().height));
    assert.ok(Math.min(...heights) >= min, `${viewport.width} px: ${Math.min(...heights)} px`);
  }
});
