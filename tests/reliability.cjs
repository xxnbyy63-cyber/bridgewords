// Uses synthetic patient data and a local server. No external services.
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { extname, resolve, sep } = require('node:path');
const engines = require('playwright-core');
const root = resolve(__dirname, '..');
let fault = false;
const server = createServer(async (req, res) => {
  if (fault) return res.writeHead(503).end('Temporary unavailable');
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path));
  if (!file.startsWith(root + sep)) return res.writeHead(404).end();
  try {
    const type = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css',
      '.json':'application/json', '.mp3':'audio/mpeg', '.svg':'image/svg+xml',
      '.webmanifest':'application/manifest+json' }[extname(file)];
    res.writeHead(200, { 'Content-Type': type || 'application/octet-stream' }).end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});

async function crossTab(browser, url) {
  const context = await browser.newContext({ serviceWorkers:'block' });
  try {
    const a = await context.newPage(), b = await context.newPage();
    const diagnostics = [];
    for (const [name, page] of [['a',a],['b',b]]) {
      page.on('dialog', dialog => dialog.accept()); // import preview confirm
      page.on('pageerror',error=>diagnostics.push({page:name,error:error.message}));
      await page.addInitScript(() => {
        window.sessionEvents=[];
        function snapshot(event) {
          const button=document.getElementById('next-patient');
          sessionEvents.push({event,at:Date.now(),epoch:typeof patientEpoch==='undefined'?'uninitialized':patientEpoch,
            stored:localStorage.getItem('bridgewords.patientEpoch'),
            armed:button && button.getAttribute('data-armed'),focus:document.activeElement.id});
        }
        for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,event=>{
          snapshot(type+' '+event.target.tagName+'#'+event.target.id+'.'+event.target.className);
        },true);
        window.addEventListener('storage',event=>{
          if(event.key==='bridgewords.patientEpoch')snapshot('storage');
        });
      });
    }
    await a.goto(url + '?view=clinic'); await b.goto(url);
    await b.evaluate(() => { state.allergyText = 'FICTIONAL-OLD-PATIENT'; state.symptom = 'fever'; renderAll(); });
    await b.evaluate(() => {
      File.prototype.text = function () { return new Promise(resolve => { window.finishImport = resolve; }); };
    });
    await b.locator('#import-profile').setInputFiles({ name:'test.json', mimeType:'application/json', buffer:Buffer.from('{}') });
    try {
      await a.bringToFront();
      await a.locator('#next-patient').scrollIntoViewIfNeeded();
      // Firefox can resume a background tab's smooth scroll between a mouse
      // press and release. Finish that movement before performing the two
      // separate confirmation clicks.
      await a.locator('#next-patient').evaluate(button=>new Promise((resolve,reject)=>{
        let previous='',stable=0;
        const deadline=Date.now()+3000;
        function check(){
          const rect=button.getBoundingClientRect();
          const position=[scrollX,scrollY,rect.x,rect.y,rect.width,rect.height].join(',');
          stable=position===previous?stable+1:0;previous=position;
          if(stable>=6)return resolve();
          if(Date.now()>deadline)return reject(Error('Next-patient button did not finish scrolling'));
          requestAnimationFrame(check);
        }
        requestAnimationFrame(check);
      }));
      const previousEpoch=await a.evaluate(()=>patientEpoch);
      await a.locator('#next-patient').click();
      assert.equal(await a.locator('#next-patient').getAttribute('data-armed'),'1',
        'the first click arms the next-patient confirmation');
      await a.locator('#next-patient').click();
      assert.notEqual(await a.evaluate(()=>patientEpoch),previousEpoch,
        'the confirmation click publishes a new patient session');
      await b.waitForFunction(() => state.allergyText === '', null, { polling:100, timeout:6000 });
    } catch(error) {
      for (const [name,page] of [['a',a],['b',b]]) diagnostics.push({page:name,...await page.evaluate(()=>({
        events:sessionEvents,epoch:patientEpoch,stored:readPatientEpoch(),allergy:state.allergyText,
        armed:document.getElementById('next-patient').getAttribute('data-armed'),
        rect:document.getElementById('next-patient').getBoundingClientRect().toJSON(),
        view:document.body.className,visibility:document.visibilityState
      }))});
      console.error('CROSS_TAB_DIAGNOSTICS',JSON.stringify(diagnostics));
      throw error;
    }
    await b.evaluate(() => {
      finishImport(JSON.stringify(makeProfile({ allergies:'FICTIONAL-LATE-IMPORT' })));
      renderAll();
    });
    await b.locator('[data-focus-key="symptom-fever"]').first().click();
    assert.equal(await b.evaluate(() => JSON.stringify({ ...localStorage }).includes('FICTIONAL')), false);
    await b.evaluate(() => { state.medText = 'FICTIONAL-OTHER-PATIENT'; renderAll(); });
    await a.evaluate(() => { wipePatientData({ keepPrefs:true, keepPatientLang:true, eraseAllStorage:true }); renderAll(); });
    await b.waitForFunction(() => state.medText === '', null, { polling:100, timeout:6000 });
    await b.evaluate(() => renderAll());
    assert.equal(await b.evaluate(() => JSON.stringify({ ...localStorage }).includes('FICTIONAL')), false);
    // A stale page cannot write old data even before a delayed storage event arrives.
    const value = await b.evaluate(() => {
      state.allergyText = 'FICTIONAL-STALE-PAGE';
      renderAll();
      localStorage.removeItem('bridgewords.recent');
      localStorage.setItem(PATIENT_SESSION_KEY, 'new-session-for-test');
      const saved = saveRecent();
      const immediate = document.body.innerText.includes('FICTIONAL');
      window.dispatchEvent(new StorageEvent('storage', { key:PATIENT_SESSION_KEY,
        newValue:'new-session-for-test', storageArea:localStorage }));
      return { saved, allergy:state.allergyText, records:JSON.stringify({ ...localStorage }),
        immediate, afterEvent:document.body.innerText.includes('FICTIONAL') };
    });
    assert.equal(value.saved, false); assert.equal(value.allergy, ''); assert.doesNotMatch(value.records, /FICTIONAL/);
    assert.equal(value.immediate, false, 'a direct save detecting a new patient must also clear the visible card');
    assert.equal(value.afterEvent, false, 'a delayed storage event must not leave old patient text on screen');
    // A delayed file read can be the first caller to detect a different patient.
    await b.evaluate(() => { state.medText = 'FICTIONAL-IMPORT-RACE'; renderAll(); });
    await b.locator('#import-profile').setInputFiles({ name:'test.json', mimeType:'application/json', buffer:Buffer.from('{}') });
    await b.evaluate(() => {
      localStorage.removeItem('bridgewords.recent');
      localStorage.setItem(PATIENT_SESSION_KEY, 'new-session-before-import');
      finishImport(JSON.stringify(makeProfile({ medications:'FICTIONAL-LATE-IMPORT' })));
    });
    await b.waitForFunction(() => state.medText === '', null, { polling:100, timeout:6000 });
    assert.equal(await b.evaluate(() => document.body.innerText.includes('FICTIONAL')), false,
      'a stale import must clear the visible card before returning');
    assert.equal(await b.evaluate(() => JSON.stringify({ ...localStorage }).includes('FICTIONAL')), false);
    // The origin can already have entered the next card before this tab handles its clear.
    await a.waitForFunction(() => patientSessionCurrent(), null, { polling:100, timeout:6000 });
    await a.evaluate(() => {
      wipePatientData({ keepPrefs:true, keepPatientLang:true });
      renderAll();
      state.allergyText = 'FICTIONAL-NEW-PATIENT';
      renderAll();
    });
    await b.waitForFunction(() => patientSessionCurrent() && state.symptom === null && state.allergyText === '', null, { polling:100, timeout:6000 });
    const preserved = await b.evaluate(() => {
      const before = localStorage.getItem('bridgewords.recent');
      renderAll(); renderAll(); saveRecent();
      return { before, after:localStorage.getItem('bridgewords.recent') };
    });
    assert.equal(JSON.parse(preserved.before).allergyText, 'FICTIONAL-NEW-PATIENT');
    assert.equal(preserved.after, preserved.before, 'an idle cleared tab must not overwrite the new card');
    // This tab can still start a new card and remove its final selection normally.
    await b.locator('[data-focus-key="symptom-headache"]').first().click();
    assert.deepEqual(await b.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('bridgewords.recent'));
      return { symptom:saved.symptom, allergyText:saved.allergyText, medText:saved.medText };
    }), { symptom:'headache', allergyText:'', medText:'' });
    await b.evaluate(() => { state.symptom = null; renderAll(); });
    assert.equal(await b.evaluate(() => JSON.parse(localStorage.getItem('bridgewords.recent')).symptom), null);
    await b.evaluate(() => { wipePatientData({ keepPrefs:true, keepPatientLang:true }); renderAll(); });
    assert.equal(await b.evaluate(() => localStorage.getItem('bridgewords.recent')), null);
    await a.waitForFunction(() => patientSessionCurrent() && state.allergyText === '', null, { polling:100, timeout:6000 });
    await a.evaluate(() => renderAll());
    assert.equal(await a.evaluate(() => localStorage.getItem('bridgewords.recent')), null,
      'a remote blank render must not recreate a cleared recent card');
    await a.evaluate(() => { state.medText = 'FICTIONAL-AFTER-LOCAL-CLEAR'; renderAll(); });
    const localClear = await b.evaluate(() => {
      const before = localStorage.getItem('bridgewords.recent');
      renderAll(); renderAll(); saveRecent();
      return { before, after:localStorage.getItem('bridgewords.recent') };
    });
    assert.equal(JSON.parse(localClear.before).medText, 'FICTIONAL-AFTER-LOCAL-CLEAR');
    assert.equal(localClear.after, localClear.before,
      'the tab that cleared the patient must also stay idle until its next card');
    await b.locator('[data-focus-key="symptom-dizziness"]').first().click();
    assert.equal(await b.evaluate(() => JSON.parse(localStorage.getItem('bridgewords.recent')).symptom), 'dizziness');
  } finally { await context.close(); }
}

async function shareIntegrity(browser, url) {
  const context = await browser.newContext({ serviceWorkers:'block', locale:'zh-CN' });
  await context.addInitScript(() => {
    window.copiedText = '';
    window.shareOutcome = 'denied';
    Object.defineProperty(navigator, 'share', { configurable:true, value: ({ text }) => {
      window.sharedText = text;
      if (shareOutcome === 'cancel') return Promise.reject(new DOMException('Canceled', 'AbortError'));
      if (shareOutcome === 'denied') return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
      if (shareOutcome === 'throw') throw new TypeError('Invalid data');
      return Promise.resolve();
    } });
    Object.defineProperty(navigator, 'clipboard', { configurable:true,
      value:{ writeText: async text => { window.copiedText = text; } } });
  });
  try {
    const page = await context.newPage();
    page.on('dialog', dialog => dialog.accept()); // import preview confirm
    await page.goto(url);
    await page.evaluate(() => {
      state.patientLang = 'zh'; state.clinicLang = 'ar'; state.showKind = 'typed';
      state.showText = '虚构多语言测试'.repeat(500); renderAll();
      document.getElementById('card-more-fold').open = true;
    });
    await page.locator('#share-link').click();
    await page.locator('#share-preview').waitFor({ state:'visible', timeout:2500 });
    assert.equal(await page.locator('#share-preview-text').textContent(), await page.evaluate(() => summaryText()));
    assert.equal(await page.locator('#share-preview-link').isDisabled(), true);
    assert.equal(await page.locator('#share-preview-copy').isEnabled(), true);
    assert.notEqual(await page.locator('#share-preview-limit').textContent(), '');
    await page.locator('#share-preview-send').click();
    assert.equal(await page.evaluate(() => copiedText), '', 'a denied share must never copy');
    assert.equal(await page.locator('#share-preview-limit').textContent(), await page.evaluate(() => STR.zh.shareFailed));
    await page.locator('#share-preview-copy').click();
    assert.equal(await page.evaluate(() => copiedText), await page.evaluate(() => summaryText()));
    await page.locator('#share-link').click();
    await page.locator('#share-preview-close').click();
    await page.evaluate(() => { state.showText = '虚构胸痛'; renderAll(); });
    await page.locator('#share-link').click();
    await page.locator('#share-preview-link').click();
    assert.equal(await page.evaluate(() => decodeSharePayload(new URL(copiedText).hash).text),
      await page.evaluate(() => summaryText()));
    await page.evaluate(() => { copiedText = ''; shareOutcome = 'cancel'; });
    await page.locator('#share-link').click();
    await page.locator('#share-preview-send').click();
    assert.equal(await page.locator('#share-preview').isVisible(), true);
    assert.equal(await page.locator('#share-preview-limit').isVisible(), false);
    await page.evaluate(() => { shareOutcome = 'throw'; });
    await page.locator('#share-preview-send').click();
    assert.equal(await page.locator('#share-preview-limit').textContent(), await page.evaluate(() => STR.zh.shareFailed));
    await page.evaluate(() => { shareOutcome = 'success'; });
    await page.locator('#share-preview-send').click();
    assert.equal(await page.locator('#share-preview').isVisible(), false);
    assert.equal(await page.evaluate(() => sharedText), await page.evaluate(() => summaryText()));
    assert.equal(await page.locator('#copy-status').textContent(), await page.evaluate(() => STR.zh.shareClosed));
    assert.equal(await page.evaluate(() => copiedText), '', 'sharing is separate from copying');
    await page.evaluate(() => {
      File.prototype.text = function () { return new Promise(resolve => { window.finishImport = resolve; }); };
    });
    await page.locator('#import-profile').setInputFiles({ name:'test.json', mimeType:'application/json', buffer:Buffer.from('{}') });
    await page.locator('#share-link').click();
    assert.match(await page.locator('#share-preview-text').textContent(), /虚构胸痛/);
    await page.evaluate(() => finishImport(JSON.stringify(makeProfile({ allergies:'FICTIONAL-NEW-PROFILE' }))));
    await page.waitForFunction(() => state.allergyText === 'FICTIONAL-NEW-PROFILE');
    assert.equal(await page.locator('#share-preview').isVisible(), false, 'a new profile invalidates any old preview');
    assert.equal(await page.locator('#share-preview-text').textContent(), '');
    await page.evaluate(() => openSharePreview(true));
    assert.match(await page.locator('#share-preview-text').textContent(), /FICTIONAL-NEW-PROFILE/);
    await page.evaluate(() => { wipePatientData({ keepPrefs:true }); renderAll(); });
    assert.equal(await page.locator('#share-preview').isVisible(), false);
    assert.equal(await page.locator('#share-preview-text').textContent(), '');
  } finally { await context.close(); }
}

async function maskAndLayout(browser, url, name) {
  const context = await browser.newContext({ serviceWorkers:'block', viewport:{ width:320, height:640 }, locale:'en-US' });
  try {
    const page = await context.newPage(); await page.goto(url);
    assert.equal(await page.locator('#person-entry > summary').isVisible(), true);
    await page.locator('#person-entry > summary').click();
    assert.equal(await page.locator('#who-chips').isVisible(), true);
    for (const lang of ['en','zh','ar','vi','es','fr']) {
      await page.evaluate(lang => {
        state.patientLang = lang; renderAll();
        document.documentElement.style.fontSize = '200%';
      }, lang);
      const rects = await page.locator('#builder-more > summary, #notes-panel > summary').evaluateAll(els =>
        els.map(el => { const r=el.getBoundingClientRect(); return { width:r.width, height:r.height, scroll:el.scrollWidth, client:el.clientWidth }; }));
      assert.ok(rects.every(r => r.scroll <= r.client + 2), lang + ' heading clipped ' + JSON.stringify(rects));
      assert.ok(rects.every(r => r.height < 400), lang + ' heading unusably tall ' + JSON.stringify(rects));
      assert.ok((await page.locator('#sticky-bar').boundingBox()).height <= 205, lang + ' footer obscures screen');
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '100%'; state.patientLang = 'en'; state.clinicLang = 'zh';
      state.allergyText = 'FICTIONAL-SCREEN-READER-SECRET'; renderAll(); showToStaff();
    });
    await page.waitForFunction(() => !document.getElementById('staff-overlay').classList.contains('guarding'));
    await page.locator('#staff-privacy').click();
    assert.equal(await page.locator('#privacy-overlay').isVisible(), true);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'privacy-reveal');
    const exposed = await page.evaluate(() => Array.from(document.querySelectorAll('body *')).filter(el =>
      !el.closest('#privacy-overlay') && el.textContent.includes('FICTIONAL-SCREEN-READER-SECRET') &&
      !el.querySelector('*') && !el.closest('[inert], [aria-hidden="true"]')).length);
    assert.equal(exposed, 0, 'private text is exposed outside isolated modal');
    if (name === 'chromium') {
      const cdp = await context.newCDPSession(page);
      const tree = await cdp.send('Accessibility.getFullAXTree');
      assert.equal(tree.nodes.some(n => !n.ignored && n.name?.value?.includes('FICTIONAL-SCREEN-READER-SECRET')), false);
      await cdp.detach();
    }
    await page.locator('#privacy-reveal').click();
    assert.equal(await page.locator('#staff-overlay').getAttribute('inert'), null);
    await page.keyboard.press('Escape');
    // The browser may handle Escape itself and dispatch fullscreenchange asynchronously.
    await page.locator('#staff-overlay').waitFor({ state:'hidden', timeout:5000 });
    assert.equal(await page.locator('main').getAttribute('inert'), null);
    assert.equal(await page.locator('main').getAttribute('aria-hidden'), null);
    await page.evaluate(() => showPrivacy());
    await page.emulateMedia({ media:'print' });
    assert.equal(await page.locator('#card').isVisible(), false, 'printing must preserve the privacy shield');
    await page.evaluate(() => hidePrivacy());
    assert.equal(await page.locator('#card').isVisible(), true, 'normal card printing must still work');
  } finally { await context.close(); }
}

async function serviceFailure(browser, url, name) {
  const context = await browser.newContext();
  const address = server.address();
  let serverStopped = false;
  try {
    const page = await context.newPage(); await page.goto(url);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once:true }));
      await refreshShellStatus();
    });
    await page.waitForFunction(() => shellReady);
    // An unversioned index from a previous installation must never be used.
    await page.evaluate(async () => {
      const cache = await caches.open(CACHE_VERSION);
      await cache.put('audio/manifest.json', new Response(JSON.stringify({ en: { file:'en-v39.mp3' } })));
    });
    fault = true;
    const response = await page.reload();
    assert.equal(response.status(), 200, '503 should use ready cache');
    assert.equal(response.fromServiceWorker(), true, '503 recovery must come from the worker');
    assert.equal(await page.locator('#builder').isVisible(), true);
    assert.equal(await page.evaluate(async () => (await fetch('app.js?v=999999')).status), 503,
      'must not substitute another script version');
    fault = false;
    // Verify an actual unavailable origin for every engine. WebKit's emulated
    // offline switch rejects navigation before its worker can handle it.
    const stopped = new Promise(resolve => server.close(resolve));
    server.closeAllConnections();
    await stopped;
    serverStopped = true;
    const cached = await page.reload();
    assert.equal(cached.status(), 200, 'unavailable origin should use ready cache');
    assert.equal(cached.fromServiceWorker(), true);
    assert.equal(await page.locator('#builder').isVisible(), true);
    const reopened = await context.newPage();
    const fresh = await reopened.goto(url);
    assert.equal(fresh.status(), 200, 'a new tab should open without the origin');
    assert.equal(fresh.fromServiceWorker(), true);
    assert.equal(await reopened.locator('#builder').isVisible(), true);
    assert.equal(await reopened.evaluate(async () => (await loadAudioManifest()).en.file), 'en-v49.mp3');
    if (name !== 'webkit') {
      await context.setOffline(true);
      assert.equal((await page.reload()).status(), 200);
      assert.equal(await page.locator('#builder').isVisible(), true);
    }
  } finally {
    fault = false;
    await context.close();
    if (serverStopped)
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(address.port, address.address, () => {
          server.removeListener('error', reject);
          resolve();
        });
      });
  }
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  let failed = 0;
  try {
    for (const name of process.argv.slice(2).length ? process.argv.slice(2) : ['chromium','firefox','webkit']) {
      const browser = await engines[name].launch();
      try {
        for (const test of [crossTab, shareIntegrity, maskAndLayout, serviceFailure]) {
          try { await test(browser, url, name); console.log('PASS', name, test.name); }
          catch (error) { failed++; console.error('FAIL', name, test.name, error.stack); }
        }
      } finally { await browser.close(); }
    }
  } finally { server.close(); }
  if (failed) process.exitCode = 1;
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
