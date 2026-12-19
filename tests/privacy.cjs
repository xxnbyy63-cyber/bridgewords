// Optional privacy integration tests. Requires playwright-core and its browsers.
// Run with node tests/privacy.cjs [chromium firefox webkit].
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, join, resolve, sep } = require("node:path");
const engines = require("playwright-core");

const root = resolve(__dirname, "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".mp3": "audio/mpeg" };
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const file = resolve(root, "." + (pathname.endsWith("/") ? pathname + "index.html" : pathname));
  if (!file.startsWith(root + sep) || !types[extname(file)]) return res.writeHead(404).end();
  try {
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] }).end(data);
  } catch { res.writeHead(404).end(); }
});

const patientKeys = ["bridgewords.allergies", "bridgewords.medications",
  "bridgewords.allergyPicks", "bridgewords.medPicks", "bridgewords.conditionPicks",
  "bridgewords.recent", "bridgewords.favorites", "bridgewords.recentQuestions",
  "bridgewords.interpreterPhone", "bridgewords.address", "bridgewords.emergencyCountry"];
const presets = { "bridgewords.clinicLang": "fr", "bridgewords.patientLang": "ar",
  "bridgewords.sunlight": "1", "bridgewords.reduceMotion": "1",
  "bridgewords.textLevel": "2", "bridgewords.largeText": "1",
  "bridgewords.oneHand": "1" };

async function click(page, selector) {
  await page.locator(selector).first().click();
}
async function assertNoPatientStorage(page) {
  const remaining = await page.evaluate(keys => keys.filter(key => localStorage.getItem(key) !== null), patientKeys);
  assert.deepEqual(remaining, [], "patient records remain in persistent storage");
}
async function assertEmptyPatient(page) {
  const actual = await page.evaluate(() => ({
    symptom: state.symptom, otherSymptoms: state.otherSymptoms, allergy: state.allergyText,
    medicine: state.medText, qa: state.qaLog, allergyPicks: state.allergyPicks,
    medPicks: state.medPicks, conditions: state.conditionPicks, age: state.childAge,
    weight: state.childWeight, blood: state.bloodType, typed: state.showText,
    spelling: state.spellText, pain: state.pain, captured: state.capturedAnswer,
    pendingRestore: !!pendingRestore, undo: undoStack.length
  }));
  assert.deepEqual(actual, { symptom: null, otherSymptoms: [], allergy: "", medicine: "", qa: [],
    allergyPicks: {}, medPicks: {}, conditions: {}, age: "", weight: "", blood: "",
    typed: "", spelling: "", pain: null, captured: null, pendingRestore: false, undo: 0 });
  for (const id of ["allergies", "medications", "typed-input", "child-age", "child-weight",
    "capture-child-age", "capture-child-weight"]) {
    assert.equal(await page.locator("#" + id).inputValue(), "", id + " retains patient input");
  }
  assert.equal(await page.locator("#restored-banner").isHidden(), true);
}
async function assertPresets(page) {
  const actual = await page.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])),
    Object.keys(presets).concat(["bridgewords.kiosk"]));
  const expected = { ...presets, "bridgewords.kiosk": "1" };
  assert.deepEqual(actual, expected, "clinic and accessibility presets changed");
  assert.deepEqual(await page.evaluate(() => [state.patientLang, state.clinicLang]), ["ar", "fr"]);
  assert.equal(await page.locator("#address-input").inputValue(), "");
  assert.equal(await page.locator("#interpreter-phone").inputValue(), "");
  assert.equal(await page.locator("#emergency-country").inputValue(), "-1");
  assert.equal(await page.evaluate(() => document.body.classList.contains("sunlight") &&
    document.body.classList.contains("reduce-motion") && document.body.classList.contains("one-hand") &&
    document.body.classList.contains("xlarge-text")), true);
}
async function seedPersonalData(page) {
  await page.evaluate(saved => {
    localStorage.clear();
    Object.entries(saved).forEach(([key, value]) => localStorage.setItem(key, value));
    resetCardSelections();
    state.symptom = "fever"; state.pain = 7; state.allergyText = "previous-private-allergy";
    state.medText = "previous-private-medicine"; state.childAge = "8 months";
    state.allergyPicks = { latex: true }; state.medPicks = { insulin: true };
    state.conditionPicks = { asthma: true };
    const snapshot = snapshotState();
    localStorage.setItem("bridgewords.recent", JSON.stringify(snapshot));
    localStorage.setItem("bridgewords.favorites", JSON.stringify([snapshot]));
    localStorage.setItem("bridgewords.recentQuestions", JSON.stringify(["pregnant"]));
    localStorage.setItem("bridgewords.allergies", "previous-private-allergy");
    localStorage.setItem("bridgewords.medications", "previous-private-medicine");
    localStorage.setItem("bridgewords.interpreterPhone", "+12125550123");
    localStorage.setItem("bridgewords.address", "previous-private-address");
    localStorage.setItem("bridgewords.emergencyCountry", "1");
    for (const key of ["allergyPicks", "medPicks", "conditionPicks"])
      localStorage.setItem("bridgewords." + key, JSON.stringify(snapshot[key]));
  }, presets);
}
async function makeLivePatient(page) {
  await page.evaluate(() => {
    state.symptom = "fever"; state.allergyText = "live-private-allergy"; state.medText = "live-private-medicine";
    state.allergyPicks = { latex: true }; state.medPicks = { insulin: true };
    state.childAge = "8 months"; state.childWeight = "9.5"; state.bloodType = "O+";
    state.showText = "live-private-typed-words"; state.showKind = "typed";
    state.spellText = "private-spelling"; state.pain = 0;
    recordAnswer("pregnant", "yes"); renderAll();
  });
}

async function checkSharedStorage(page, url) {
  await page.goto(url);
  await seedPersonalData(page);
  await page.goto(url);
  assert.equal(await page.locator("#restored-banner").isHidden(), false, "private recent card should restore before kiosk entry");
  await click(page, "#restored-continue");
  assert.equal(await page.evaluate(() => state.allergyText), "previous-private-allergy");
  await click(page, "#view-clinic");
  await click(page, "#kiosk-mode");
  assert.equal(await page.evaluate(() => state.kiosk), false, "must confirm before erasing");
  await click(page, "#kiosk-mode");
  assert.equal(await page.evaluate(() => state.kiosk), true);
  await assertEmptyPatient(page);
  await assertNoPatientStorage(page);
  await assertPresets(page);

  await click(page, "#view-patient");
  await click(page, '[data-focus-key="symptom-fever"]');
  if (await page.isHidden("#allergies")) await click(page, "#notes-panel summary");
  await page.fill("#allergies", "new-private-allergy");
  await page.fill("#medications", "new-private-medicine");
  await click(page, '[data-focus-key="allergy-picks-latex"]');
  if (await page.isHidden("#interpreter-phone")) await click(page, "#more-panel summary");
  await page.fill("#interpreter-phone", "+12125550199");
  await page.fill("#address-input", "new-private-address");
  await page.selectOption("#emergency-country", "4");
  assert.equal(await page.locator("#save-favorite").isDisabled(), true);
  await click(page, "#view-clinic");
  await click(page, '#clinic-questions [data-focus-key="question-where"]');
  await click(page, '[data-focus-key="capture-area:chest"]');
  await assertNoPatientStorage(page);
  await page.evaluate(keys => {
    window.privacyBlockedWrites = keys.map(key => storage.set(key, "blocked-private-write"));
  }, patientKeys);
  assert.deepEqual(await page.evaluate(() => window.privacyBlockedWrites), patientKeys.map(() => false));
  await assertNoPatientStorage(page);
  await page.reload();
  await assertEmptyPatient(page);
  await assertNoPatientStorage(page);
  await assertPresets(page);
}

async function checkExit(page, url) {
  await page.goto(url + "?view=clinic");
  await page.evaluate(() => storage.set("bridgewords.emergencyCountry","1"));
  await click(page, "#kiosk-mode");
  assert.equal(await page.evaluate(() => state.kiosk), false, "country alone needs confirmation");
  await click(page, "#kiosk-mode");
  assert.equal(await page.evaluate(() => state.kiosk), true);
  await makeLivePatient(page);
  await click(page, "#kiosk-mode");
  assert.equal(await page.evaluate(() => state.kiosk), true);
  await click(page, "#kiosk-mode");
  assert.equal(await page.evaluate(() => state.kiosk), false);
  await assertEmptyPatient(page);
  await assertNoPatientStorage(page);
  await page.reload();
  await assertEmptyPatient(page);
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(localStorage)), /live-private/);
}

async function checkOtherTab(page, url) {
  await page.clock.install();
  await page.goto(url + "?view=clinic");
  const other = await page.context().newPage();
  try {
    await other.goto(url);
    await makeLivePatient(other);
    await page.evaluate(() => {
      window.remoteClears = 0;
      window.addEventListener("storage", event => {
        if (event.key === PATIENT_SESSION_KEY) window.remoteClears++;
      });
    });
    await click(page, "#kiosk-mode");
    await click(page, "#kiosk-mode");
    await other.waitForFunction(() => state.kiosk);
    await assertEmptyPatient(other);
    assert.equal(await page.evaluate(() => remoteClears), 0, "shared entry echoed a clear to the initiating tab");
    await other.evaluate(() => document.dispatchEvent(new Event("input")));
    await makeLivePatient(other);
    await assertNoPatientStorage(page);
    await page.clock.fastForward(151000);
    assert.equal(await other.locator("#kiosk-warning").isVisible(), true);
    const epoch = await page.evaluate(() => {
      const next = document.getElementById("next-patient");
      next.click(); next.click();
      state.allergyText = "new-patient-allergy";
      renderAll();
      return patientEpoch;
    });
    await other.waitForFunction(value => patientEpoch === value, epoch);
    await assertEmptyPatient(other);
    assert.equal(await other.locator("#kiosk-warning").isHidden(), true, "old warning survived a remote clear");
    await page.clock.fastForward(31000);
    assert.equal(await other.evaluate(() => readPatientEpoch()), epoch, "another tab's old timeout cleared the new patient");
    assert.equal(await page.evaluate(() => state.allergyText), "new-patient-allergy");
    await assertNoPatientStorage(page);
  } finally { await other.close(); }
}

async function checkSharedStartup(page, url) {
  await page.goto(url);
  await seedPersonalData(page);
  await page.evaluate(() => localStorage.setItem("bridgewords.kiosk", "1"));
  await page.reload();
  assert.equal(await page.evaluate(() => state.kiosk), true);
  await assertEmptyPatient(page);
  await assertNoPatientStorage(page);
  await assertPresets(page);
}

async function checkIdle(page, url, view) {
  await page.clock.install();
  await page.goto(url + "?shared=1" + (view === "clinic" ? "&view=clinic" : ""));
  await makeLivePatient(page);
  if (view === "handoff") await page.evaluate(() => showToStaff(true));
  await page.clock.fastForward(150001);
  assert.equal(await page.locator("#kiosk-warning").isVisible(), true, view + " warning missing");
  assert.equal(await page.evaluate(() => state.allergyText), "live-private-allergy");
  await page.clock.fastForward(30000);
  await assertEmptyPatient(page);
  await assertNoPatientStorage(page);
  assert.equal(await page.locator("#staff-overlay").isHidden(), true);
  assert.equal(await page.locator("#privacy-overlay").isHidden(), true);
}

async function checkWallClock(page, url, event) {
  await page.goto(url + "?shared=1");
  await makeLivePatient(page);
  await page.evaluate(type => {
    const original = Date.now;
    Date.now = () => original() + 180001;
    if (type === "pageshow") window.dispatchEvent(new Event("pageshow"));
    else if (type === "visibilitychange") {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    } else {
      document.querySelector('[data-focus-key="symptom-cough"]').click();
    }
  }, event);
  await assertEmptyPatient(page);
  await assertNoPatientStorage(page);
}

async function checkPendingImport(page, url) {
  await page.goto(url + "?view=clinic");
  await page.evaluate(() => {
    window.privacyOriginalFileText = File.prototype.text;
    File.prototype.text = function () {
      return new Promise(resolve => { window.privacyResolveImport = resolve; });
    };
  });
  await page.locator("#import-profile").setInputFiles({ name: "private-profile.json",
    mimeType: "application/json", buffer: Buffer.from("{}") });
  assert.equal(await page.evaluate(() => typeof window.privacyResolveImport), "function");
  await click(page, "#next-patient");
  await click(page, "#next-patient");
  await page.evaluate(() => {
    privacyResolveImport(JSON.stringify(makeProfile({ allergies: "late-private-import",
      medications: "late-private-medicine", address: "late-private-address",
      interpreterPhone: "+12125550199", bloodType: "A+", childAge: "12 months" })));
    File.prototype.text = privacyOriginalFileText;
  });
  await page.evaluate(() => Promise.resolve());
  await assertEmptyPatient(page);
  const persisted = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
  assert.doesNotMatch(persisted, /late-private/);
}

async function checkClinicLink(page, browser, url) {
  await page.goto(url + "?view=clinic&allergies=private-query&unknown=private-query#private-patient-hash");
  await page.evaluate(() => {
    state.patientLang = "ar"; state.clinicLang = "fr"; state.kiosk = true;
    state.allergyText = "private-allergy-link"; state.medText = "private-medicine-link";
    state.showText = "private-typed-link"; state.showKind = "typed";
    document.body.classList.add("easy-mode", "sunlight", "reduce-motion");
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async text => { window.privacyCopiedLink = text; }
    } });
    renderAll();
  });
  await click(page, "#clinic-setup-link");
  const copied = await page.evaluate(() => privacyCopiedLink);
  const link = new URL(copied);
  assert.equal(link.origin + link.pathname, url);
  assert.equal(link.hash, "");
  assert.deepEqual(Object.fromEntries(link.searchParams), { view: "clinic", patient: "ar",
    clinic: "fr", shared: "1", easy: "1", sun: "1", motion: "1" });
  assert.doesNotMatch(copied, /private-|allerg|medicin|typed|unknown/);
  const target = await browser.newPage({ serviceWorkers: "block" });
  try {
    await target.clock.install();
    await target.goto(url);
    await target.evaluate(saved => {
      for (const key of Object.keys(localStorage)) localStorage.removeItem(key);
      for (const key of ["bridgewords.recent", "bridgewords.favorites", "bridgewords.recentQuestions",
        "bridgewords.allergies", "bridgewords.medications", "bridgewords.address",
        "bridgewords.interpreterPhone", "bridgewords.emergencyCountry"])
        localStorage.setItem(key, saved[key]);
    }, { "bridgewords.recent": JSON.stringify({ symptom: "fever", allergyText: "old-private-record" }),
      "bridgewords.favorites": JSON.stringify([{ symptom: "fever", allergyText: "old-private-favorite" }]),
      "bridgewords.recentQuestions": JSON.stringify(["where"]),
      "bridgewords.allergies": "old-private-allergy", "bridgewords.medications": "old-private-medicine",
      "bridgewords.address": "old-private-address", "bridgewords.interpreterPhone": "old-private-phone",
      "bridgewords.emergencyCountry": "4" });
    const before = await target.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), patientKeys);
    const ownerData = await target.evaluate(() => ({ ...localStorage }));
    await target.goto(copied + "#private-card");
    assert.deepEqual(await target.evaluate(() => ({ patient: state.patientLang, clinic: state.clinicLang,
      shared: state.kiosk, clinicView: document.body.classList.contains("clinic-mode"),
      easy: document.body.classList.contains("easy-mode"), sun: document.body.classList.contains("sunlight"),
      motion: document.body.classList.contains("reduce-motion") })), { patient: "ar", clinic: "fr",
      shared: true, clinicView: true, easy: true, sun: true, motion: true });
    await assertEmptyPatient(target);
    assert.equal(await target.locator("#address-input").inputValue(), "");
    assert.equal(await target.locator("#interpreter-phone").inputValue(), "");
    assert.equal(await target.locator("#emergency-country").inputValue(), "-1");
    assert.equal(await target.evaluate(() => pendingRestore), null, "shared setup link restored old private data");
    assert.equal(await target.evaluate(keys => keys.every(key => storage.get(key) === null), patientKeys), true,
      "shared setup link exposes saved patient data to the app");
    await target.evaluate(keys => keys.forEach(key => storage.set(key, "new-private-write")), patientKeys);
    const after = await target.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), patientKeys);
    assert.deepEqual(after, before, "opening shared setup link changes existing saved private data");
    assert.notEqual(await target.evaluate(() => localStorage.getItem("bridgewords.kiosk")), "1",
      "setup link makes shared mode persist beyond its isolated session");
    await makeLivePatient(target);
    assert.equal(await target.locator("#kiosk-mode").isDisabled(), true);
    assert.equal(await target.locator("#start-over").isHidden(), true);
    await target.evaluate(() => {
      document.getElementById("kiosk-mode").click();
      document.getElementById("start-over").click();
      document.getElementById("start-over").click();
    });
    assert.equal(await target.evaluate(() => state.kiosk && !location.hash && !loadFavorites().length), true);
    assert.deepEqual(await target.evaluate(() => ({ ...localStorage })), ownerData);
    await target.clock.fastForward(180001);
    await assertEmptyPatient(target);
    assert.deepEqual(await target.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), patientKeys),
      before, "isolated session timeout changes existing saved private data");
    assert.deepEqual(await target.evaluate(() => ({ ...localStorage })), ownerData, "link changed personal preferences");
    await target.reload();
    await assertEmptyPatient(target);
    assert.deepEqual(await target.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), patientKeys),
      before, "isolated session refresh changes existing saved private data");
  } finally { await target.close(); }
}

async function run(engine, url) {
  assert.ok(engines[engine], "Unknown browser engine " + engine);
  const browser = await engines[engine].launch();
  let failed = 0;
  const cases = [["shared entry, writes and refresh", checkSharedStorage],
    ["shared startup ignores legacy data", checkSharedStartup],
    ["shared exit clears before saving", checkExit],
    ["shared entry clears other tabs", checkOtherTab],
    ...["patient", "clinic", "handoff"].map(view => ["three-minute idle in " + view, (p, u) => checkIdle(p, u, view)]),
    ...["pageshow", "visibilitychange", "click"].map(event => ["wall-clock expiry before " + event, (p, u) => checkWallClock(p, u, event)]),
    ["late import after next patient", checkPendingImport],
    ["clinic link allowlist and restore", (p, u) => checkClinicLink(p, browser, u)]];
  try {
    for (const [name, test] of cases) {
      const context = await browser.newContext({ locale: "en-US", reducedMotion: "reduce", serviceWorkers: "block" });
      await context.addInitScript(() => { window.__BW_CORE_AUDIO__ = {}; });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", message => {
        if (message.type() === "error" && message.text().includes("BridgeWords")) errors.push(message.text());
      });
      try {
        await test(page, url);
        assert.deepEqual(errors, [], "application errors");
        console.log("PASS " + engine + " " + name);
      } catch (error) {
        failed++;
        console.error("FAIL " + engine + " " + name + "\n" + error.stack);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
  return failed;
}

server.listen(0, "127.0.0.1", async () => {
  const names = process.argv.length > 2 ? process.argv.slice(2) : ["chromium", "firefox", "webkit"];
  try {
    let failed = 0;
    const url = "http://127.0.0.1:" + server.address().port + "/";
    for (const name of names) failed += await run(name, url);
    if (failed) { console.error(failed + " privacy regression groups failed."); process.exitCode = 1; }
    else console.log("All " + names.length * 12 + " privacy regression groups passed.");
  } catch (error) { console.error(error); process.exitCode = 1; }
  finally { server.close(); }
});
