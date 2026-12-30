// Run with playwright-core and the named browsers installed.
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const engines = require("playwright-core");
const url = pathToFileURL(join(__dirname, "..", "index.html")).href;

async function communication(page) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error" && msg.text().includes("BridgeWords")) errors.push(msg.text()); });
  page.setDefaultTimeout(6500);
  await page.addInitScript(() => { HTMLElement.prototype.requestFullscreen = () => Promise.resolve(); });
  await page.goto(url);
  await page.evaluate(() => {
    window.calls = [];
    window.speakSegments = (segments, lang, rate, source) => {
      calls.push({ segments, lang, source }); speechSession.active = true;
    };
    state.patientLang = "zh"; state.clinicLang = "ar";
    state.teachBack = { medicine: true }; state.teachBackAt = "12:34";
    state.consent = { value: "ask", time: "12:35" };
    recordAnswer("when", "duration:today"); renderAll();
  });
  const stateAndStorage = () => page.evaluate(() => JSON.stringify([snapshotState(), { ...localStorage }]));
  const before = await stateAndStorage();
  const request = key => page.locator('#card-communication [data-request="' + key + '"]');
  const visibleResult = (root, footer) => page.waitForFunction(([root, footer]) => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    return rect(root + " .communication-request").top >= 0 &&
      rect(root + " .communication-controls").bottom <=
        (footer ? rect(footer).top + 1 : innerHeight + 1);
  }, [root, footer]);
  for (const key of ["repeat", "dont_understand", "check", "interpreter"]) {
    await request(key).focus(); await page.keyboard.press("Enter");
    await visibleResult("#card-communication", "#sticky-bar");
    assert.equal(await request(key).getAttribute("aria-pressed"), "true");
    assert.ok(await request(key).evaluate(el => document.activeElement === el));
    assert.deepEqual(await page.locator("#card-communication .communication-request > span").evaluateAll(nodes =>
      nodes.map(n => [n.lang, n.dir])), [["zh-CN", "ltr"], ["ar", "rtl"]]);
    assert.equal(await stateAndStorage(), before, key + " must not alter medical records or storage");
  }
  assert.deepEqual(await page.evaluate(() => calls), []);
  await page.click("#card-communication .communication-play");
  assert.deepEqual(await page.evaluate(() => calls), await page.evaluate(() => [
    { segments: [COMMUNICATION_COPY.ar.interpreter], lang: "ar", source: "prompt" }
  ]));
  await page.click("#card-communication .communication-clear");
  assert.ok(await page.isHidden("#card-communication .communication-request"));
  assert.equal(await page.evaluate(() => speechSession.active), false);
  assert.ok(await request("interpreter").evaluate(el => document.activeElement === el));
  assert.equal(await stateAndStorage(), before);

  // Changes to the displayed card, question, language and patient clear requests.
  await page.click("#notes-panel summary");
  await request("check").click();
  await page.click("#card-communication .communication-play");
  await page.fill("#allergies", "sample note");
  assert.ok(await page.isHidden("#card-communication .communication-request"));
  assert.ok(await page.isHidden("#card-communication .communication-play"));
  assert.equal(await page.evaluate(() => speechSession.active), false);
  await request("repeat").click();
  await page.click("#card-communication .communication-play");
  await page.locator('[data-focus-key="symptom-headache"]').click();
  assert.ok(await page.isHidden("#card-communication .communication-request"));
  assert.equal(await page.evaluate(() => speechSession.active), false);
  await request("repeat").click();
  await page.click("#start-again");
  assert.ok(await page.isHidden("#card-communication .communication-request"));
  await request("repeat").click();
  await page.click("#view-clinic");
  await page.click('[data-focus-key="question-when"]');
  assert.ok(await page.isHidden("#clinic-communication .communication-request"));
  await page.click('#clinic-communication [data-request="dont_understand"]');
  await page.click("#clinic-give-phone");
  await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
  assert.ok(await page.isVisible("#staff-communication .communication-request"));
  await page.click('#staff-communication [data-request="check"]');
  await visibleResult("#staff-communication", null); // Exit is above the scroll area.
  await page.locator("#staff-exit").focus();
  await page.keyboard.down("Space");
  await page.locator("#staff-overlay").waitFor({ state: "hidden" });
  await page.keyboard.up("Space");
  assert.ok(await page.isHidden("#clinic-communication .communication-request"));
  await page.click('#clinic-communication [data-request="check"]');
  await page.click("#next-patient"); await page.click("#next-patient");
  assert.ok(await page.isHidden("#clinic-communication .communication-request"));

  // Selecting topics is a draft until the explicit confirmation button is used.
  await page.click("#view-patient");
  await page.locator("#journey-panel summary").first().click();
  const topic = await page.evaluate(() => Object.keys(STR.en.teachBackItems)[0]);
  const chip = () => page.locator('[data-focus-key="teachback-' + topic + '"]');
  const confirmed = () => page.evaluate(() => staffSummary(state.clinicLang).rows.some(row => row.label === STR[state.clinicLang].sumTeachBack));
  await page.click("#show-teachback");
  assert.equal(await page.evaluate(() => state.teachBackAt), "");
  assert.ok(await page.isHidden("#staff-overlay"));
  await chip().click();
  assert.equal(await confirmed(), false);
  assert.ok(!(await page.evaluate(() => chartText(state.clinicLang))).includes(await page.evaluate(() => teachBackText(state.clinicLang))));
  await page.click("#show-teachback");
  assert.match(await page.evaluate(() => state.teachBackAt), /^\d\d:\d\d$/);
  assert.equal(await confirmed(), true);
  await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
  await page.keyboard.press("Escape");
  await page.locator("#staff-overlay").waitFor({ state: "hidden" });
  await chip().click();
  assert.deepEqual(await page.evaluate(() => [state.teachBackAt, state.showKind]), ["", ""]);
  assert.equal(await confirmed(), false);
  await page.waitForTimeout(700); // A separate correction after the deliberate tremor guard window.
  await chip().click(); await page.click("#show-teachback");
  assert.match(await page.evaluate(() => state.teachBackAt), /^\d\d:\d\d$/);
  await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
  await page.keyboard.press("Escape");
  await page.locator("#staff-overlay").waitFor({ state: "hidden" });
  await page.locator("#builder-more > summary").click();
  await page.locator('#person-entry > summary').click();
  await page.locator('[data-focus-key="who-chips-child"]').click();
  await page.locator("#role-change-keep").click();
  assert.deepEqual(await page.evaluate(() => [state.teachBack, state.teachBackAt, state.showKind, state.consent]), [{}, "", "", null]);
  assert.equal(await confirmed(), false);
  await page.click("#sunlight-quick");
  assert.equal(await page.textContent('[data-i18n="teachBackHint"]'),
    await page.evaluate(() => COMMUNICATION_COPY[state.patientLang].reviewHint));
  await page.click("#sunlight-quick");
  await page.selectOption("#clinic-lang", "en");
  await page.locator('[data-focus-key="teachback-medicine"]').click();
  await page.locator('[data-focus-key="teachback-followup"]').click();
  await page.click("#show-teachback");
  const staffText = await page.textContent("#staff-main");
  assert.match(staffText, /this patient's medicine/);
  assert.match(staffText, /this patient's next visit/);
  assert.doesNotMatch(staffText, /my medicine|my next visit/);
  assert.equal(await confirmed(), false);
  assert.ok(await page.evaluate(() => staffSummary("en").rows.some(row =>
    row.label === CAREGIVER_TEACHBACK_COPY.en.summaryLabel && row.value.includes(teachBackText("en")))));
  await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
  await page.keyboard.press("Escape");
  await page.locator("#staff-overlay").waitFor({ state: "hidden" });

  // A confirmed follow-up plan must retain its date and other visit details.
  await page.click("#date-temp-fold > summary");
  const appointment = "2027-02-10T10:30";
  await page.fill("#appointment-input", appointment);
  await page.click("#appointment-show");
  await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
  await page.keyboard.press("Escape");
  await page.locator("#staff-overlay").waitFor({ state: "hidden" });
  await page.evaluate(() => { state.temperature = "38.5°C"; renderAll(); });
  for (const button of ["#show-teachback", "#show-handover"]) {
    await page.click(button);
    assert.deepEqual(await page.evaluate(() => [state.appointment, state.temperature]), [appointment, "38.5°C"]);
    assert.deepEqual(await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem("bridgewords.recent"));
      return [saved.appointment, saved.temperature];
    }), [appointment, "38.5°C"]);
    await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
    await page.keyboard.press("Escape");
    await page.locator("#staff-overlay").waitFor({ state: "hidden" });
    assert.equal(await page.inputValue("#appointment-input"), appointment);
    const [download] = await Promise.all([
      page.waitForEvent("download"), page.click("#download-ics")
    ]);
    assert.equal(download.suggestedFilename(), "bridgewords-appointment.ics");
    const content = require("node:fs").readFileSync(await download.path(), "utf8");
    assert.ok(content.includes("DTSTART:20270210T103000"));
    await download.delete();
  }

  // All language pairs wrap at a narrow viewport with larger text and RTL.
  await page.evaluate(() => { document.querySelector("#easy-mode").click(); document.querySelector("#large-text").click(); });
  assert.equal(await page.evaluate(() => document.documentElement.style.fontSize), "150%");
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    const clipped = await page.evaluate(() => {
      const failures = [];
      for (const patient of ["en", "zh", "es", "ar", "fr", "vi"]) for (const clinic of ["en", "zh", "es", "ar", "fr", "vi"]) {
        state.patientLang = patient; state.clinicLang = clinic; renderAll();
        const root = document.querySelector("#card-communication");
        if (document.documentElement.scrollWidth > innerWidth || [...root.querySelectorAll("button")].some(b => b.scrollWidth > b.clientWidth + 1)) failures.push(patient + "/" + clinic);
      }
      return failures;
    });
    assert.deepEqual(clipped, [], "communication layout at " + width);
  }
  await page.evaluate(() => { state.deafMode = true; renderAll(); });
  await request("repeat").click();
  assert.ok(await page.isHidden("#card-communication .communication-play"));
  assert.ok(await page.isHidden("#card-communication .communication-hint"));
  await page.reload();
  assert.ok(await page.isHidden("#card-communication .communication-request"));

  // Added language packs use English text, language metadata and audio together.
  await page.evaluate(() => {
    registerLanguagePack({ code: "xx", speech: "xx", name: "Test", dir: "rtl", strings: { ...STR.en } });
    state.patientLang = "xx"; state.clinicLang = "xx"; state.deafMode = false; renderAll();
    window.calls = [];
    window.speakSegments = (segments, lang) => calls.push({ segments, lang });
  });
  await request("repeat").click();
  assert.deepEqual(await page.locator("#card-communication .communication-request > span").evaluateAll(nodes => nodes.map(n => [n.lang, n.dir])), [["en", "ltr"]]);
  await page.click("#card-communication .communication-play");
  assert.deepEqual(await page.evaluate(() => calls), [{ segments: ["Please say that again."], lang: "en" }]);
  assert.deepEqual(errors, []);
}

(async () => {
  for (const engine of process.argv.slice(2).length ? process.argv.slice(2) : ["chromium", "firefox", "webkit"]) {
    const browser = await engines[engine].launch();
    let context, passed = false;
    try {
      context = await browser.newContext({ locale: "en-US", reducedMotion: "reduce", colorScheme: "dark", viewport: { width: 360, height: 800 } });
      const page = await context.newPage();
      await communication(page);
      passed = true;
    } catch (error) { console.error(engine, error); process.exitCode = 1; }
    finally {
      try { if (context) await context.close(); }
      finally { await browser.close(); }
    }
    if (passed) console.log("PASS", engine, browser.version(), "communication requests and explicit understanding confirmation");
  }
})();
