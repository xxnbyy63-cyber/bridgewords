// Entry-flow regression evidence. Local synthetic cards; never plays audible media.
// Run: node tests/ux-entry.cjs chromium
const assert = require('node:assert/strict');
const { mkdirSync, writeFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const engines = require('playwright-core');
const { server, hold, fullRequests, failFiles } = require('./voice-download.cjs');
const manifest = require('../audio/manifest.json');
const root = resolve(__dirname, '..'), proof = join(root, 'proof','v72','recheck','entry');
const records = [], failures = [];
mkdirSync(proof, { recursive: true });
function check(name, callback) {
  try { callback(); } catch (error) { failures.push({ name, message: error.message }); }
}
async function setup(browser, url, viewport, restricted = false) {
  const context = await browser.newContext({ viewport, screen: viewport, hasTouch: true, isMobile: true, locale: 'en-US', reducedMotion: 'reduce' });
  await context.addInitScript(({ restricted }) => {
    HTMLElement.prototype.requestFullscreen = () => Promise.reject(Error('Test uses the CSS fullscreen fallback'));
    window.__uxUnexpectedAudio = 0;
    HTMLMediaElement.prototype.play = () => { window.__uxUnexpectedAudio++; throw Error('Unexpected audio in text-only UX entry test'); };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined });
    if (restricted) {
      Storage.prototype.setItem = () => { throw new DOMException('Synthetic storage denial', 'QuotaExceededError'); };
    }
  }, { restricted });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.goto(url);
  await page.locator('#patient-lang-buttons button').first().waitFor();
  if (!restricted) await page.waitForFunction(() => navigator.serviceWorker.controller && voiceReadinessKnown.en);
  return { context, page };
}
async function metrics(page, name, screenshot = false) {
  const data = await page.evaluate(() => {
    function rect(el) { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; }
    const get = id => { const el = document.getElementById(id); return { text: el.innerText, rect: rect(el), display: getComputedStyle(el).display }; };
    const bar = document.getElementById('sticky-bar').getBoundingClientRect();
    return {
      viewport: [innerWidth, innerHeight], scrollY, dir: document.documentElement.dir,
      brand:rect(document.querySelector('.brand h1')), settings:rect(document.querySelector('#settings-menu>summary')),
      documentWidth: document.documentElement.scrollWidth,
      languages: [...document.querySelectorAll('#patient-lang-buttons button')].map(el => ({ language: el.dataset.lang, text: el.innerText, rect: rect(el), hit: el.contains(document.elementFromPoint(el.getBoundingClientRect().x + el.getBoundingClientRect().width / 2, el.getBoundingClientRect().y + el.getBoundingClientRect().height / 2)) })),
      nav: [...document.querySelectorAll('.quick-nav a')].map(el => ({ href: el.getAttribute('href'), text: el.innerText, rect: rect(el) })),
      bar: { top: bar.top, bottom: bar.bottom },
      buttons: ['sticky-undo', 'sticky-speak', 'sticky-show'].map(id => {
        const el = document.getElementById(id), r = el.getBoundingClientRect();
        return { id, rect: rect(el), hit: el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)), disabled: el.disabled };
      }),
      summary: get('sticky-summary'), readiness: get('readiness-summary'),
      symptom: get('symptom-grid'), languagePanel: get('lang-panel'),
      notice: { tag: document.getElementById('voice-notice').tagName, open: document.getElementById('voice-notice').open, hidden: document.getElementById('voice-notice').hidden, summary: document.getElementById('voice-notice-summary').innerText },
      unexpectedAudio: window.__uxUnexpectedAudio
    };
  });
  records.push({ name, ...data });
  if (screenshot) await page.screenshot({ path: join(proof, `ux-v62-${name}.png`) });
  return data;
}
function layoutChecks(data, name, firstScreen = false) {
  check(name + ': settings clear of brand', () => assert.ok(data.brand.right <= data.settings.x || data.brand.x >= data.settings.right));
  check(name + ': no page horizontal overflow', () => assert.ok(data.documentWidth <= data.viewport[0] + 1, JSON.stringify({ pageWidth: data.documentWidth, viewport: data.viewport })));
  check(name + ': summary and readiness visible', () => {
    for (const item of [data.summary, data.readiness]) {
      assert.notEqual(item.display, 'none'); assert.ok(item.text.trim());
      assert.ok(item.rect.y >= -1 && item.rect.bottom <= data.viewport[1] + 1);
      assert.ok(item.rect.x >= -1 && item.rect.right <= data.viewport[0] + 1);
    }
  });
  check(name + ': bottom actions fit and hit', () => {
    for (const button of data.buttons) {
      assert.ok(button.rect.width >= 44 && button.rect.height >= 44, JSON.stringify(button));
      assert.ok(button.rect.x >= -1 && button.rect.right <= data.viewport[0] + 1 && button.rect.y >= -1 && button.rect.bottom <= data.viewport[1] + 1, JSON.stringify(button));
      assert.ok(button.hit, JSON.stringify(button));
    }
  });
  if (firstScreen) check(name + ': all six patient language choices visible and hittable', () => {
    assert.equal(data.languages.length, 6);
    for (const language of data.languages) assert.ok(language.rect.y >= 0 && language.rect.bottom <= data.bar.top + 1 && language.hit, JSON.stringify(language));
  });
  check(name + ': language buttons reflow horizontally', () => {
    for (const language of data.languages) assert.ok(language.rect.x >= -1 && language.rect.right <= data.viewport[0] + 1, JSON.stringify(language));
  });
  check(name + ': no media playback attempted', () => assert.equal(data.unexpectedAudio, 0));
}
async function firstEntry(browser, url, viewport) {
  const { context, page } = await setup(browser, url, viewport);
  const prefix = `${viewport.width}x${viewport.height}`;
  try {
    const first = await metrics(page, `${prefix}-first`, true);
    layoutChecks(first, prefix, true);
    check(prefix + ': optional voices closed and text usable', () => {
      assert.equal(first.notice.tag, 'DETAILS'); assert.equal(first.notice.open, false);
      assert.match(first.notice.summary, /Text.*optional/i);
      assert.match(first.summary.text, /general help card/i);
      assert.match(first.readiness.text, /Text available|Text saved/i);
      assert.match(first.readiness.text, /English needs internet/i);
    });
    check(prefix + ': three-step navigation only', () => assert.deepEqual(first.nav.map(x => x.href), ['#lang-panel', '#symptom-heading', '#card-panel']));
    const order = await page.evaluate(() => {
      const lang = document.getElementById('lang-panel'), builder = document.getElementById('builder'), notice = document.getElementById('voice-notice');
      return { firstContent: [...document.querySelector('main').children].find(el => el.getBoundingClientRect().height > 0)?.id,
        next: lang.nextElementSibling?.id, noticeAfterBuilder: !!(builder.compareDocumentPosition(notice) & Node.DOCUMENT_POSITION_FOLLOWING),
        soundInsideCard: !!document.querySelector('#card-panel #sound-guide'), tutorials: document.querySelectorAll('#welcome-panel .welcome-steps').length };
    });
    check(prefix + ': primary path is language then symptoms', () => { assert.equal(order.firstContent, 'lang-panel'); assert.equal(order.next, 'builder'); assert.equal(order.noticeAfterBuilder, true); assert.equal(order.soundInsideCard, true); assert.equal(order.tutorials, 0); });
    await page.locator('#sticky-show').tap();
    await page.locator('#staff-overlay').waitFor({ state: 'visible' });
    assert.match(await page.locator('#staff-main').innerText(), /Please help me.*medical care/);
    await page.waitForFunction(() => !document.getElementById('staff-overlay').classList.contains('guarding'));
    await page.locator('#staff-exit').tap();
    await page.locator('#staff-overlay').waitFor({ state: 'hidden' });
    await page.locator('#patient-lang-buttons [data-lang="zh"]').tap();
    await page.locator('[data-focus-key="symptom-headache"]').tap();
    const selected = await metrics(page, `${prefix}-headache`, true);
    layoutChecks(selected, prefix + ' selected');
    check(prefix + ': selected content is in patient language', () => assert.match(selected.summary.text, /头痛/));
    check(prefix + ': no voice download needed for expression', () => assert.equal(fullRequests['audio/' + manifest.en.file] || 0, 0));
    await page.locator('#sticky-show').tap();
    await page.locator('#staff-overlay').waitFor({ state: 'visible' });
    assert.match(await page.locator('#staff-main').innerText(), /headache/);
    await page.waitForFunction(() => !document.getElementById('staff-overlay').classList.contains('guarding'));
    await page.locator('#staff-exit').tap();
    await page.locator('#staff-overlay').waitFor({ state: 'hidden' });
    await page.locator('#emergency-strip').tap();
    await page.locator('[data-focus-key="emergency-inline-grid-cant_breathe"]').tap();
    await page.locator('#staff-overlay').waitFor({ state: 'visible' });
    assert.equal(await page.evaluate(() => window.__uxUnexpectedAudio), 0, 'emergency text opens silently');
    await page.waitForFunction(() => !document.getElementById('staff-overlay').classList.contains('guarding'));
    await page.locator('#staff-exit').tap();
    await page.locator('#sound-guide>summary').tap();
    assert.equal(await page.locator('#sound-guide-play').isVisible(), true);
  } finally { await context.close(); }
}
async function languagesAndFont(browser, url) {
  const { context, page } = await setup(browser, url, { width: 320, height: 568 });
  try {
    for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      for (const language of ['en', 'zh', 'es', 'ar', 'fr', 'vi']) {
        await page.locator(`#patient-lang-buttons [data-lang="${language}"]`).tap();
        await page.evaluate(() => window.scrollTo(0, 0));
        const name = `${viewport.width}-${language}`;
        const data = await metrics(page, name, language === 'ar');
        layoutChecks(data, name, true);
        if (language === 'ar') check(name + ': RTL direction', () => assert.equal(data.dir, 'rtl'));
      }
      for (const language of ['en', 'zh', 'es', 'ar', 'fr', 'vi']) {
        await page.locator(`#patient-lang-buttons [data-lang="${language}"]`).tap();
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; window.scrollTo(0, 0); });
        const name = `${viewport.width}-${language}-font200`;
        const data = await metrics(page, name, true);
        layoutChecks(data, name); // Enlarged text may require vertical scrolling; no six-choice first-screen assertion.
        await page.evaluate(() => { document.documentElement.style.fontSize = '100%'; });
      }
    }
  } finally { await context.close(); }
}
async function optionalDownloadAndFailure(browser, url) {
  const path = 'audio/' + manifest.en.file;
  const { context, page } = await setup(browser, url, { width: 390, height: 844 });
  let release;
  try {
    await page.locator('#voice-notice-summary').tap();
    assert.equal(await page.locator('#voice-notice').evaluate(el => el.open), true);
    assert.equal(await page.locator('#voice-notice-download').isVisible(), true);
    release = hold(path);
    await page.locator('#voice-notice-download').tap();
    await page.waitForFunction(() => audioDownloadProgress.en?.received > 0);
    assert.equal(await page.locator('#voice-notice').evaluate(el => el.open), true);
    const progress = await page.locator('#voice-notice-progress').evaluate(el => ({ hidden: el.hidden, value: el.value, max: el.max }));
    assert.ok(!progress.hidden && progress.value > 0 && progress.value < progress.max, JSON.stringify(progress));
    await metrics(page, 'voice-download-progress', true);
    await page.locator('#voice-notice-dismiss').tap();
    assert.equal(await page.locator('#voice-notice').isHidden(), true);
  } finally { if (release) release(); await context.close(); }
  failFiles.add(path);
  const failed = await setup(browser, url, { width: 390, height: 844 });
  try {
    await failed.page.locator('#voice-notice-summary').tap();
    await failed.page.locator('#voice-notice-download').tap();
    await failed.page.waitForFunction(() => !audioDownloading.en && !!audioDownloadErrors.en);
    await failed.page.locator('[data-focus-key="symptom-headache"]').tap();
    await failed.page.locator('#sticky-show').tap();
    await failed.page.locator('#staff-overlay').waitFor({ state: 'visible' });
    assert.match(await failed.page.locator('#staff-main').innerText(), /headache/);
    await failed.page.screenshot({ path: join(proof, 'ux-v62-download-failed-text.png') });
  } finally { failFiles.delete(path); await failed.context.close(); }
}
async function restrictedStorage(browser, url) {
  const { context, page } = await setup(browser, url, { width: 320, height: 568 }, true);
  try {
    await page.locator('[data-focus-key="symptom-headache"]').tap();
    const data = await metrics(page, 'storage-denied-text', true);
    layoutChecks(data, 'storage denied');
    await page.locator('#sticky-show').tap();
    await page.locator('#staff-overlay').waitFor({ state: 'visible' });
    assert.match(await page.locator('#staff-main').innerText(), /headache/);
  } finally { await context.close(); }
}
(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : ['chromium'];
  assert.deepEqual(names, ['chromium'], 'This focused run currently supports Chromium only.');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await engines.chromium.launch({ args: ['--mute-audio'] });
  try {
    for (const [name, fn] of [
      ['320 first entry', () => firstEntry(browser, url, { width: 320, height: 568 })],
      ['390 first entry', () => firstEntry(browser, url, { width: 390, height: 844 })],
      ['languages and font200', () => languagesAndFont(browser, url)],
      ['optional download and failure', () => optionalDownloadAndFailure(browser, url)],
      ['restricted storage', () => restrictedStorage(browser, url)]
    ]) {
      const before = failures.length;
      try { await fn(); } catch (error) { failures.push({ name, message: error.stack }); }
      console.log(failures.length === before ? 'PASS' : 'FAIL', name);
    }
  } finally {
    await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
    writeFileSync(join(proof, 'ux-v62-entry.json'), JSON.stringify({ engine: 'chromium', records, failures, baseline: { '390x844': { languageFirstRowY: 543, symptomFirstRowY: 1396 }, '320x568': { languagePanelY: 604.375, symptomFirstRowY: 1644.969 } } }, null, 2));
  }
  for (const failure of failures) console.error('FAIL', failure.name, failure.message);
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); server.closeAllConnections(); server.close(); process.exitCode = 1; });
