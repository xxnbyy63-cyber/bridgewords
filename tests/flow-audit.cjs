// Session and end-to-end regressions. A loopback origin, isolated clients and synthetic data only.
// Run with node tests/flow-audit.cjs [chromium firefox webkit].
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, resolve, sep } = require("node:path");
const engines = require("playwright-core");
const root = resolve(__dirname, "..");
const types = { ".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".json":"application/json",
  ".svg":"image/svg+xml", ".webmanifest":"application/manifest+json", ".mp3":"audio/mpeg" };
const server = createServer(async (req, res) => {
  const name = new URL(req.url, "http://localhost").pathname;
  const file = resolve(root, "." + (name === "/" ? "/index.html" : name));
  if (!file.startsWith(root + sep) || !types[extname(file)]) return res.writeHead(404).end();
  try {
    const bytes = await readFile(file);
    res.writeHead(200, { "Content-Type":types[extname(file)] }).end(bytes);
  } catch { res.writeHead(404).end(); }
});

async function delayedClipboard(page, url) {
  await page.goto(url + "?shared=1&view=clinic");
  assert.equal(await page.evaluate(() => state.kiosk), true);
  const cases = [
    ["copy-summary", "copy-status"], ["copy-chart", "staff-status"], ["family-update", "journey-status"]
  ];
  await page.evaluate(() => {
    window.clipProbe = { requests: [], fallbacks: [] };
    Object.defineProperty(navigator, "clipboard", { configurable:true, value:{
      writeText(text) {
        clipProbe.requests.push(text);
        if (clipProbe.throwNow) throw new Error("Synchronous denial");
        return new Promise((resolve, reject) => {
          clipProbe.finish = ok => ok ? resolve() : reject(new Error("Delayed denial"));
        });
      }
    } });
    window.fallbackCopy = text => { clipProbe.fallbacks.push(text); return true; };
  });
  for (const [id, status] of cases) {
    for (const success of [false, true]) {
      const requested = await page.evaluate(id => {
        state.showText = "SYNTHETIC-OLD-NOTE"; state.showKind = "typed";
        state.allergyText = "SYNTHETIC-OLD-ALLERGY"; renderAll();
        clipProbe.requests = []; clipProbe.fallbacks = []; clipProbe.throwNow = false;
        document.getElementById(id).click();
        return clipProbe.requests;
      }, id);
      assert.equal(requested.length, 1);
      assert.match(requested[0], /SYNTHETIC-OLD/);
      await page.locator("#next-patient").click();
      await page.locator("#next-patient").click();
      const result = await page.evaluate(async ({ status, success }) => {
        if (state.allergyText || state.showText) throw new Error("Previous patient was not cleared");
        state.symptom = "headache"; state.allergyText = "SYNTHETIC-NEW-ALLERGY"; renderAll();
        const el = document.getElementById(status);
        const before = el.textContent, shown = impact.cards;
        // The browser may complete the original write. The app must never initiate
        // a second write for the old card or display any result to the new user.
        clipProbe.finish(success);
        await new Promise(resolve => setTimeout(resolve, 0));
        return { requests: clipProbe.requests, fallbacks: clipProbe.fallbacks, before,
          after: el.textContent, impactChanged: shown !== impact.cards, allergy: state.allergyText };
      }, { status, success });
      assert.deepEqual(result.requests, requested);
      assert.deepEqual(result.fallbacks, [], id + " copied the old patient's card again");
      assert.equal(result.before, result.after, id + " posted a stale completion message");
      assert.equal(result.impactChanged, false);
      assert.equal(result.allergy, "SYNTHETIC-NEW-ALLERGY");
    }
    const current = await page.evaluate(({ id, status }) => {
      state.showKind = "typed"; state.showText = "SYNTHETIC-NEW-NOTE"; renderAll();
      clipProbe.throwNow = true; clipProbe.requests = []; clipProbe.fallbacks = [];
      document.getElementById(id).click();
      return { requests:clipProbe.requests, fallbacks:clipProbe.fallbacks,
        status:document.getElementById(status).textContent };
    }, {id, status});
    assert.equal(current.requests.length, 1);
    assert.match(current.requests[0], /SYNTHETIC-NEW/);
    assert.deepEqual(current.fallbacks, current.requests);
    assert.ok(current.status, "current patient still receives feedback");
  }
}

async function waitForStaff(page) {
  await page.waitForFunction(() => {
    const overlay = document.getElementById("staff-overlay");
    return !overlay.hidden && !overlay.classList.contains("guarding");
  });
}
async function exitStaff(page) {
  await waitForStaff(page);
  await page.keyboard.press("Escape");
  await page.locator("#staff-overlay").waitFor({ state:"hidden" });
  await page.waitForFunction(() => !document.fullscreenElement);
}

async function importWhileShielded(page, url, onStaff = true) {
  await page.goto(url);
  await page.locator('#patient-lang-buttons [data-lang='+"zh"+']').click();
  await page.selectOption("#clinic-lang", "en");
  await page.evaluate(() => {
    state.symptom = "headache"; state.allergyText = "SYNTHETIC-OLD-ALLERGY"; renderAll();
    File.prototype.text = function () { return new Promise(resolve => { window.finishImport = resolve; }); };
  });
  await page.locator("#import-profile").setInputFiles({
    name:"fictional.json", mimeType:"application/json", buffer:Buffer.from("{}")
  });
  if (onStaff) {
    await page.click("#show-staff");
    await waitForStaff(page);
    await page.click("#staff-privacy");
  } else {
    await page.click("#journey-panel > summary");
    await page.click("#privacy-shield");
  }
  assert.ok(await page.locator("#privacy-reveal").isVisible());
  let confirmText;
  page.once("dialog", async dialog => { confirmText = dialog.message(); await dialog.accept(); });
  await page.evaluate(() => finishImport(JSON.stringify(makeProfile({
    who:"child", patientLang:"ar", clinicLang:"fr", allergies:"SYNTHETIC-NEW-ALLERGY"
  }))));
  await page.waitForFunction(() => state.allergyText === "SYNTHETIC-NEW-ALLERGY");
  assert.doesNotMatch(confirmText, /SYNTHETIC-NEW-ALLERGY/, "a native prompt must not reveal details over the shield");
  await page.waitForFunction(() => !document.fullscreenElement);
  assert.equal(await page.locator("#staff-overlay").isHidden(), true);
  assert.equal(await page.locator("#privacy-overlay").isVisible(), true,
    "finishing an import cannot reveal the screen");
  const overlay = page.locator("#privacy-overlay");
  assert.equal(await overlay.getAttribute("lang"), "ar");
  assert.equal(await overlay.getAttribute("dir"), "rtl");
  assert.equal(await overlay.getAttribute("aria-label"), await page.evaluate(() => STR.ar.privacyBlurred));
  assert.equal(await page.locator("#privacy-reveal span").first().textContent(),
    await page.evaluate(() => STR.ar.privacyBlurred));
  assert.equal(await page.locator("#privacy-reveal-clinic").getAttribute("lang"), "fr");
  assert.equal(await page.locator("#privacy-reveal-clinic").textContent(),
    await page.evaluate(() => STR.fr.privacyBlurred));
  await page.waitForFunction(() => document.activeElement.id === "privacy-reveal");
  assert.ok(await page.evaluate(() => document.body.classList.contains("privacy-active")
    && !!document.elementFromPoint(40, 40).closest("#privacy-overlay")
    && !!document.getElementById("card").closest("[inert]")));
  await page.emulateMedia({ media:"print" });
  assert.ok(await page.locator("#card").isHidden());
  await page.emulateMedia({ media:"screen" });
  await page.click("#privacy-reveal");
  assert.equal(await page.locator("#privacy-overlay").isVisible(), false);
  assert.match(await page.locator("#clinic-notes").innerText(), /SYNTHETIC-NEW-ALLERGY/);
  assert.doesNotMatch(await page.locator("body").innerText(), /SYNTHETIC-OLD/);
}

async function importBehindPageShield(page, url) {
  await importWhileShielded(page, url, false);
}

async function importInAnotherTab(page, url) {
  await page.goto(url);
  await page.click('[data-focus-key="symptom-headache"]');
  await page.click("#notes-panel > summary");
  await page.fill("#allergies", "SYNTHETIC-OLD-ALLERGY");
  await page.click("#card-more-fold > summary");
  await page.locator("#share-link").focus();
  await page.keyboard.press("Enter");
  await page.locator("#share-preview").waitFor({ state:"visible" });
  assert.match(await page.locator("#share-preview-text").innerText(), /SYNTHETIC-OLD/);
  assert.ok(await page.evaluate(() => document.activeElement.id === "share-preview-link"
    && !!document.getElementById("card").closest('[inert][aria-hidden="true"]')));
  await page.keyboard.press("Shift+Tab");
  assert.equal(await page.evaluate(() => document.activeElement.id), "share-preview-text");
  await page.keyboard.press("Shift+Tab");
  assert.equal(await page.evaluate(() => document.activeElement.id), "share-preview-close");
  const other = await page.context().newPage();
  other.setDefaultTimeout(6000);
  try {
    await other.goto(url);
    await other.locator("#restored-continue").waitFor({ state:"visible" });
    const file = await other.evaluate(() => JSON.stringify(makeProfile({
      patientLang:"fr", clinicLang:"en", allergies:"SYNTHETIC-NEW-ALLERGY"
    })));
    other.once("dialog", dialog => dialog.accept());
    await other.locator("#import-profile").setInputFiles({
      name:"fictional.json", mimeType:"application/json", buffer:Buffer.from(file)
    });
    await other.waitForFunction(() => state.allergyText === "SYNTHETIC-NEW-ALLERGY");
    await page.locator("#share-preview").waitFor({ state:"hidden" });
    assert.equal(await page.locator("#share-preview-text").textContent(), "");
    assert.ok(await page.evaluate(() => !shareDraft && !state.allergyText && !state.symptom
      && !document.getElementById("card").closest('[inert], [aria-hidden="true"]')
      && !document.activeElement.closest('[inert], [aria-hidden="true"], [hidden]')));
    assert.doesNotMatch(await page.locator("body").innerText(), /SYNTHETIC-OLD/);
    // Rendering the cleared tab must not overwrite the imported patient.
    await page.click("#view-clinic");
    const stored = await other.evaluate(() => JSON.parse(localStorage.getItem("bridgewords.recent")));
    assert.equal(stored.allergyText, "SYNTHETIC-NEW-ALLERGY");
    assert.equal(stored.symptom, null);
    await other.reload();
    await other.click("#restored-continue");
    assert.match(await other.locator("#clinic-notes").textContent(), /SYNTHETIC-NEW-ALLERGY/);
    assert.doesNotMatch(await other.locator("body").innerText(), /SYNTHETIC-OLD/);
  } finally { await other.close(); }
}

async function patientJourney(page, url) {
  await page.goto(url);
  const tile = key => page.locator('[data-focus-key="' + key + '"]');
  const open = async id => {
    if (!await page.locator("#" + id).evaluate(el => el.open)) await page.click("#" + id + " > summary");
  };
  await page.click("#patient-lang-buttons [data-lang=zh]");
  await page.selectOption("#clinic-lang", "en");
  await open('person-entry');
  await tile("who-chips-child").click();
  await tile("symptom-headache").click();
  await open("notes-panel");
  await page.fill("#allergies", "SYNTHETIC-ALLERGY");
  await page.click("#symptom-show");
  await waitForStaff(page);
  assert.match(await page.locator("#staff-main").textContent(), /headache/i);
  assert.match(await page.locator("#staff-notes").textContent(), /SYNTHETIC-ALLERGY/);
  await page.click("#staff-privacy");
  await page.click("#privacy-reveal");
  await exitStaff(page);

  await page.click("#view-clinic");
  // Keep native system voices out of the test. Audio playback is exercised separately.
  await page.evaluate(() => { window.speak = () => false; });
  await page.locator('#clinic-questions [data-focus-key="question-getting_worse"]').click();
  await tile("capture-better").click();
  await tile("capture-worse").click();
  assert.deepEqual(await page.evaluate(() => [state.trend, state.qaLog.filter(a => a.q === "getting_worse").map(a => a.a)]),
    ["worse", ["worse"]]);
  await page.click("#view-patient");
  await open("date-temp-fold");
  await page.fill("#temperature-input", "39.2");
  await page.click("#temperature-show");
  await exitStaff(page);
  await page.fill("#appointment-input", "2028-02-20T11:35");
  await page.click("#appointment-show");
  await exitStaff(page);
  await tile("symptom-fever").click();
  await open("card-more-fold");
  await page.locator("#share-link").focus();
  await page.keyboard.press("Enter");
  const preview = await page.locator("#share-preview-text").textContent();
  assert.equal(preview, await page.evaluate(() => summaryText()));
  assert.match(preview, /39\.2/);
  assert.match(preview, /2028/);
  assert.match(preview, /SYNTHETIC-ALLERGY/);
  await page.keyboard.press("Escape");
  await page.locator("#share-preview").waitFor({ state:"hidden" });
  assert.equal(await page.evaluate(() => document.activeElement.id), "share-link");

  await open("profile-fold");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-profile")]);
  const profile = JSON.parse(await readFile(await download.path(), "utf8"));
  assert.equal(profile.who, "child");
  assert.equal(profile.allergies, "SYNTHETIC-ALLERGY");
  await page.reload();
  await page.locator("#restored-continue").waitFor({ state:"visible" });
  assert.equal(await page.locator("#clinic-notes").textContent(), "");
  await page.click("#restored-continue");
  assert.deepEqual(await page.evaluate(() => [state.who, state.trend, state.temperature, state.appointment,
    state.allergyText]), ["child", "worse", "39.2°C", "2028-02-20T11:35", "SYNTHETIC-ALLERGY"]);
  await page.click("#view-clinic");
  await page.locator("#next-patient").click();
  await page.locator("#next-patient").click();
  assert.ok(await page.evaluate(() => {
    const target = document.activeElement, r = target.getBoundingClientRect();
    return (target.id === "lang-heading" || (target.closest("#patient-lang-buttons")
      && target.dataset.lang === state.patientLang && target.getAttribute("aria-pressed") === "true"))
      && r.top < innerHeight && r.bottom > 0;
  }), "the next patient starts on a visible language control or heading");
  await page.reload();
  assert.equal(await page.locator("#restored-banner").isVisible(), false);
  assert.doesNotMatch(await page.locator("body").innerText(), /SYNTHETIC-ALLERGY/);
  page.once("dialog", dialog => dialog.accept());
  await page.locator("#import-profile").setInputFiles(await download.path());
  await page.waitForFunction(() => state.allergyText === "SYNTHETIC-ALLERGY");
  assert.deepEqual(await page.evaluate(() => [state.who, state.trend, state.temperature, state.appointment,
    state.qaLog]), ["child", null, "", "", []]);
}

(async () => {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + server.address().port + "/";
  try {
    const targets = process.argv.length > 2 ? process.argv.slice(2) : ["chromium", "firefox", "webkit"];
    for (const name of targets) {
      const browser = await engines[name].launch();
      try {
        for (const test of [patientJourney, importWhileShielded, importBehindPageShield,
          importInAnotherTab, delayedClipboard]) {
          const context = await browser.newContext({ locale:"zh-CN", viewport:{width:390,height:844},
            reducedMotion:"reduce", serviceWorkers:"block" });
          try {
            const page = await context.newPage(), errors = [];
            page.on("pageerror", error => errors.push(error.message));
            page.setDefaultTimeout(6000);
            await test(page, url);
            assert.deepEqual(errors, []);
            console.log("PASS", name, test.name);
          } catch (error) {
            console.error("FAIL", name, test.name, error.stack);
            process.exitCode = 1;
          } finally { await context.close(); }
        }
      } finally { await browser.close(); }
    }
  } finally { server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
