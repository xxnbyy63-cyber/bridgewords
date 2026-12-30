// Synthetic medical-state regressions. Run with node tests/medical-consistency.cjs [chromium firefox webkit].
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const bw = require("../app.js");
const { state, STR } = bw;
let failed = 0, passed = 0;
function check(name, run) {
  bw.resetCardSelections();
  try { run(); passed++; console.log("PASS", name); }
  catch (error) { failed++; console.error("FAIL", name, error.message); }
}
check("corrected trend agrees in the card, speech, chart and restored state", () => {
  state.answer = "better";
  bw.recordAnswer("getting_worse", "worse");
  assert.equal(state.answer, "worse");
  bw.applySnapshot(JSON.parse(JSON.stringify(bw.snapshotState())));
  for (const lang of Object.keys(STR)) {
    const msg = bw.buildMessage(lang), chart = bw.chartText(lang);
    assert.ok(msg.main.includes(STR[lang].answers.worse));
    assert.ok(msg.speakParts.join(" ").includes(STR[lang].answers.worse));
    assert.ok(!chart.includes(STR[lang].answers.better));
  }
});
check("a trend correction preserves the complaint and is still spoken", () => {
  state.symptom = "chest_pain";
  bw.recordAnswer("getting_worse", "better");
  bw.recordAnswer("getting_worse", "worse");
  assert.equal(state.answer, null);
  for (const lang of Object.keys(STR)) {
    const msg = bw.buildMessage(lang);
    assert.ok(msg.main.includes(bw.symptomSentence(lang,"chest_pain")));
    assert.ok(msg.speakParts.join(" ").includes(STR[lang].answers.worse));
    assert.ok(!msg.speakParts.join(" ").includes(STR[lang].answers.better));
  }
});
check("family opinions are not labeled as the patient's own words or consent", () => {
  state.who = "child"; state.scenario = "no_consent";
  state.consent = { value: "no", time: "12:00", speaker: "family" };
  bw.applySnapshot(JSON.parse(JSON.stringify(bw.snapshotState())));
  for (const lang of Object.keys(STR)) {
    const msg = bw.buildMessage(lang), chart = bw.chartText(lang);
    assert.ok(!msg.main.includes(STR[lang].patientWords));
    assert.ok(!chart.includes(STR[lang].consentNo));
    assert.ok(chart.includes(STR[lang].familyConsentNo));
  }
});
check("old contradictory snapshots use the recorded corrected trend", () => {
  state.answer = "better"; state.trend = "better";
  const snap = bw.snapshotState();
  snap.qaLog = [{ q: "getting_worse", a: "worse", t: "12:01" }];
  bw.applySnapshot(snap);
  assert.equal(state.trend, "worse");
  assert.equal(state.answer, "worse");
});
check("communication feedback never becomes a medical trend", () => {
  state.answer = "better";
  bw.recordAnswer("getting_worse", "dont_understand");
  assert.equal(state.answer, "better");
  assert.equal(state.trend, null);
  bw.applySnapshot(JSON.parse(JSON.stringify(bw.snapshotState())));
  assert.equal(state.trend, null);
  assert.equal(state.questionHelp.getting_worse, "dont_understand");
  assert.ok(!bw.staffSummary("en").rows.some(row => row.label === STR.en.questions.getting_worse));
});
check("profile export and import preserve the person whose history is saved", () => {
  const profile = bw.makeProfile({ who: "child", allergies: "synthetic allergy", childAge: "8 months" });
  assert.deepEqual(bw.validateProfile(JSON.parse(JSON.stringify(profile))), profile);
  assert.equal(profile.who, "child");
  assert.equal(bw.makeProfile({ who: "__proto__" }).who, null);
  assert.equal(bw.makeProfile({}).who, null);
  const invalid = bw.makeProfile({ patientLang: "__proto__", clinicLang: ["fr"], allergyPicks: ["toString", "latex"] });
  assert.deepEqual([invalid.patientLang, invalid.clinicLang, invalid.allergyPicks], ["zh", "en", ["latex"]]);
  const old = bw.validSnapshot({ symptom: "toString", who: ["child"], qaLog: [{ q: "constructor", a: "not_sure" }] });
  assert.deepEqual([old.symptom, old.who, old.qaLog], [null, null, []]);
});
check("older language packs receive only the new optional interface defaults", () => {
  const strings = JSON.parse(JSON.stringify(STR.en));
  const optional = ["staffVoiceSkipped", "childAgeInvalid", "childWeightInvalid", "familyWords", "familyResponse", "familyConsentNo", "familyConsentYes", "familyConsentAsk",
    "sharePreviewTitle", "sharePreviewCancel", "shareTooLong", "shareFailed", "shareClosed",
    "roleChangeTitle", "roleChangeHint", "roleChangeNew", "roleChangeKeep", "roleChangeCancel",
    "clearTemperature", "clearAppointment", "soundGuideTitle", "soundGuideHint", "soundGuideHeard", "soundGuideLater",
    "soundGuideNoSound", "soundGuideFix", "soundGuideBrowser", "soundGuideUrgent", "voicePreparing", "voiceNotStarted", "retrySpeech", "speechText",
    "voiceStillSilent", "voiceHeardQuestion", "voiceVolumeHint", "voiceUnheard", "voiceCheckNetwork"];
  optional.forEach(key => delete strings[key]);
  const pack = { code: "xy", speech: "xy", name: "Synthetic language", dir: "ltr", strings };
  assert.ok(bw.validateLanguagePack(pack).ok);
  assert.ok(bw.registerLanguagePack(pack).ok);
  optional.forEach(key => assert.equal(STR.xy[key], STR.en[key]));
  assert.equal(strings.familyWords, undefined, "registration leaves the caller's data unchanged");
  strings.roleChangeHint = "invalid replacement";
  assert.equal(bw.validateLanguagePack(pack).ok, false, "optional text still checks placeholders when supplied");
  delete strings.roleChangeHint;
  delete strings.help;
  assert.equal(bw.validateLanguagePack(pack).ok, false, "existing required text stays required");
  delete STR.xy; delete bw.LANG_META.xy;
});

async function browserChecks(engine) {
  const { [engine]: browserType } = require("playwright-core");
  const browser = await browserType.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 800 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(pathToFileURL(join(__dirname, "..", "index.html")).href);
    await page.click("#patient-lang-buttons [data-lang=zh]");
    await page.evaluate(() => {
      resetCardSelections();
      state.allergyText = "synthetic allergy";
      state.medPicks = { blood_thinner: true };
      state.bloodType = "O-";
      recordAnswer("pregnant", "yes");
      renderAll();
      document.querySelector("#builder-more").open = true;
      document.querySelector('#person-entry').open = true;
    });
    await page.locator('[data-focus-key="who-chips-child"]').click();
    assert.equal(await page.evaluate(() => state.who), null, "role is unchanged until a choice is made");
    await page.locator("#role-change-keep").click();
    assert.deepEqual(await page.evaluate(() => [state.who, state.allergyText, state.bloodType, state.pregnantAnswer]),
      ["child", "synthetic allergy", "O-", true]);
    await page.locator('[data-focus-key="who-chips-parent"]').click();
    await page.locator("#role-change-cancel").click();
    assert.equal(await page.evaluate(() => state.who), "child");
    await page.waitForTimeout(700);
    await page.locator('[data-focus-key="who-chips-parent"]').click();
    await page.locator("#role-change-new").click();
    assert.deepEqual(await page.evaluate(() => [state.who, state.allergyText, state.medPicks, state.bloodType, state.pregnantAnswer, state.qaLog, undoStack]),
      ["parent", "", {}, "", false, [], []]);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("bridgewords.recent")).who), "parent");

    // Facts survive changing the displayed card, and may be explicitly removed.
    await page.evaluate(() => { document.querySelector("#date-temp-fold").open = true; });
    await page.fill("#temperature-input", "39");
    await page.click("#temperature-show");
    await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
    await page.keyboard.press("Escape");
    await page.locator("#staff-overlay").waitFor({ state: "hidden" });
    await page.locator('[data-focus-key="symptom-fever"]').click();
    assert.equal(await page.evaluate(() => state.temperature), "39°C");
    assert.equal(await page.inputValue("#temperature-input"), "39");
    assert.ok((await page.textContent("#patient-main")).includes("发烧"));
    assert.ok(await page.locator("#symptom-review").isVisible());
    await page.fill("#appointment-input", "2027-02-10T10:30");
    await page.click("#appointment-show");
    await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
    await page.keyboard.press("Escape");
    await page.locator("#staff-overlay").waitFor({ state: "hidden" });
    await page.evaluate(() => {
      const group = document.querySelector('[data-group="practical"]');
      if (group) group.open = true;
    });
    await page.locator('[data-focus-key="scenario-cost_how_much"]').click();
    assert.deepEqual(await page.evaluate(() => [state.temperature, state.appointment]), ["39°C", "2027-02-10T10:30"]);
    assert.ok((await page.textContent("#staff-main")).includes(await page.evaluate(() => STR[state.clinicLang].scenarioPhrases.cost_how_much)));
    await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
    await page.keyboard.press("Escape");
    await page.locator("#staff-overlay").waitFor({ state: "hidden" });
    await page.locator("#temperature-clear").click();
    assert.equal(await page.evaluate(() => state.temperature), "");
    assert.equal(await page.evaluate(() => state.appointment), "2027-02-10T10:30");
    await page.locator("#appointment-clear").click();
    assert.equal(await page.evaluate(() => state.appointment), "");
    assert.deepEqual(errors, []);
    console.log("PASS", engine, "explicit patient change and visit-fact preservation");
  } finally { await browser.close(); }
}
(async () => {
  if (!process.argv.includes("--unit")) {
    for (const engine of process.argv.slice(2).length ? process.argv.slice(2) : ["chromium", "firefox", "webkit"]) {
      try { await browserChecks(engine); passed++; }
      catch (error) { failed++; console.error("FAIL", engine, error.stack); }
    }
  }
  console.log(`${passed} medical consistency groups passed, ${failed} failed.`);
  if (failed) process.exitCode = 1;
})();
