// Run with playwright-core and the named browsers installed.
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const engines = require("playwright-core");
const url = pathToFileURL(join(__dirname, "..", "index.html")).href;

async function longCardExit(page) {
  await page.goto(url);
  if(await page.locator("#restored-continue").isVisible())await page.locator("#restored-continue").click();
  await page.evaluate(() => {
    state.patientLang="zh"; state.clinicLang="en";
    state.showText="Long card text. ".repeat(120);
    renderAll();
  });
  for (const [width,height] of [[320,568],[812,375],[1366,768]]) {
    await page.setViewportSize({width,height});
    await page.click("#sticky-show");
    await page.waitForFunction(() => !document.getElementById("staff-overlay").classList.contains("guarding"));
    for (const portion of [0,1,0.5]) {
      const visible = await page.evaluate(portion => {
        const scroll = document.getElementById("staff-scroll") || document.getElementById("staff-overlay");
        if (scroll.scrollHeight <= scroll.clientHeight) throw Error("expected a long card");
        scroll.scrollTop = (scroll.scrollHeight - scroll.clientHeight) * portion;
        const exit = document.getElementById("staff-exit");
        const r = exit.getBoundingClientRect();
        return r.top>=0 && r.bottom<=innerHeight && exit===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      },portion);
      assert.ok(visible,"exit reachable at "+width+"px scroll "+portion);
    }
    await page.click("#staff-exit");
    await page.waitForFunction(() => document.getElementById("staff-overlay").hidden && !document.fullscreenElement);
  }
}

async function patientFlow(page) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => {
    if (msg.type() === "error" && msg.text().includes("BridgeWords")) errors.push(msg.text());
  });
  page.setDefaultTimeout(6500);
  await page.goto(url);
  const tile = key => page.locator('[data-focus-key="symptom-' + key + '"]');
  const review = page.locator("#symptom-review");
  const preview = () => page.textContent("#symptom-review-text");
  const go = page.locator(".patient-flow-nav");
  await page.click("#patient-lang-buttons [data-lang=zh]");
  await go.click();
  assert.ok(await page.isHidden("#emergency-inline"));
  assert.ok(await review.isHidden());
  assert.equal(await page.locator("#symptom-grid button").count(), 8);
  await tile("headache").focus();
  await page.keyboard.press("Enter");
  assert.ok(await review.isVisible());
  assert.equal(await tile("headache").getAttribute("aria-pressed"), "true");
  assert.ok(await tile("headache").evaluate(el => document.activeElement === el));
  assert.equal(await preview(), await page.textContent("#patient-main"));
  assert.deepEqual(await page.evaluate(() => [state.pain, state.duration, state.area]), [null, null, null]);
  await tile("fever").press("Space");
  const both = await preview();
  assert.ok(both.includes("头痛") && both.includes("发烧"));
  await tile("headache").click();
  assert.ok(!(await preview()).includes("头痛"));
  await tile("fever").click();
  assert.ok(await review.isHidden());
  assert.equal(await preview(), "");

  // Show the actual card in the staff language without reading out the patient's notes.
  await page.click("#notes-panel summary");
  await page.fill("#allergies", "private-note");
  await tile("dizziness").click();
  assert.ok(!(await review.textContent()).includes("private-note"));
  const show = page.locator("#symptom-show");
  await show.focus();
  await page.keyboard.press("Enter");
  assert.ok(await page.isVisible("#staff-overlay"));
  assert.equal(await page.textContent("#staff-main"), await page.textContent("#clinic-main"));
  assert.match(await page.textContent("#staff-notes"), /private-note/);
  assert.equal(await page.evaluate(() => speechSession.active), false);
  await page.waitForFunction(() => !document.getElementById("staff-overlay").classList.contains("guarding"));
  await page.keyboard.press("Escape");
  await page.locator("#staff-overlay").waitFor({ state: "hidden" });
  await page.waitForFunction(() => !document.fullscreenElement);
  await page.waitForFunction(() => document.activeElement === document.getElementById("symptom-show"));
  await page.evaluate(() => { state.who = "child"; state.pain = 0; renderAll(); });
  assert.equal(await preview(), await page.textContent("#patient-main"));
  assert.ok((await preview()).includes(await page.evaluate(() => STR.zh.whoPhrases.child)));

  const labels = { en: "Symptoms", zh: "症状", es: "Síntomas", fr: "Symptômes", ar: "الأعراض", vi: "Triệu chứng" };
  for (const [width, easy] of [[360, false], [320, true], [390, true]]) {
    await page.setViewportSize({ width, height: 800 });
    if (width === 320) await page.click("#easy-mode");
    if (width === 390) await page.click("#sunlight-quick");
    for (const [lang, label] of Object.entries(labels)) {
      await page.click("#patient-lang-buttons [data-lang=" + lang + "]");
      assert.equal(await page.textContent("#symptom-nav-label"), label);
      assert.equal(await review.getAttribute("dir"), lang === "ar" ? "rtl" : "ltr");
      assert.equal(await review.getAttribute("lang"), lang === "zh" ? "zh-CN" : lang);
      assert.equal(await preview(), await page.textContent("#patient-main"));
      assert.ok(await page.isVisible("#symptom-review-hint"));
      const metrics = await page.evaluate(() => {
        const nav = document.querySelector(".quick-nav");
        const links = [...nav.querySelectorAll("a")];
        const show = document.querySelector("#symptom-show");
        return [document.documentElement.scrollWidth, new Set(links.map(el => el.offsetTop)).size,
          show.offsetHeight, show.scrollWidth <= show.clientWidth + 1];
      });
      assert.equal(metrics[0], width, lang + " at " + width);
      assert.equal(metrics[1], 1, "one row of shortcuts");
      assert.ok(metrics[2] >= (easy ? 72 : 64) && metrics[3], lang + " show button at " + width);
    }
  }
  assert.deepEqual(await page.evaluate(() => [state.pain, state.duration, state.allergyText]), [0, null, "private-note"]);

  // Vietnamese labels and large text wrap the header to several lines on tablets.
  await page.setViewportSize({ width: 700, height: 800 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await go.click();
  await page.waitForFunction(() => {
    const rect = s => document.querySelector(s).getBoundingClientRect();
    const heading = rect("#symptom-heading");
    return heading.top >= Math.max(rect(".topbar").bottom, rect(".quick-nav").bottom) &&
      heading.bottom < rect("#sticky-bar").top;
  });
  await page.setViewportSize({ width: 390, height: 800 });

  // Other cards keep the selection in memory. Their content must stay out of this preview.
  for (const override of [{ emergency: "help_now" }, { scenario: "pharm_refill" }, { interpreterRequest: true },
    { showKind: "typed", showText: "private-text" }, { showKind: "handover" }, { showKind: "teachback" },
    { number: "123" }, { showKind: "appointment", appointment: "2027-01-01T12:34" },
    { showKind: "temperature", temperature: "38°C" }]) {
    await page.evaluate(change => {
      resetCardSelections();
      state.symptom = "headache";
      Object.assign(state, change);
      renderAll();
    }, override);
    assert.ok(await review.isHidden(), JSON.stringify(override));
    assert.equal(await preview(), "");
  }
  await tile("fever").click();
  assert.ok(await review.isVisible());
  assert.equal(await preview(), await page.textContent("#patient-main"));

  // Existing custom language packs do not have to add new keys.
  assert.ok(await page.evaluate(() => {
    const strings = { ...STR.en, howFeel: "Local question", sumComplaint: "Local summary", moreDetail: "Local hint" };
    const result = registerLanguagePack({ code: "xx", speech: "xx", name: "Test", dir: "ltr", strings });
    if (!result.ok) return false;
    state.patientLang = "xx";
    renderAll();
    return true;
  }));
  assert.equal(await page.textContent("#symptom-nav-label"), "Local question");
  assert.equal(await page.textContent("#symptom-review-title"), "Local summary");
  assert.equal(await page.textContent("#symptom-review-hint"), "Local hint");
  assert.deepEqual(errors, []);
}

(async () => {
  const targets = process.argv.length > 2 ? process.argv.slice(2) : ["chromium", "firefox", "webkit"];
  for (const engine of targets) {
    const browser = await engines[engine].launch();
    try {
      const page = await browser.newPage({
        locale: "en-US", reducedMotion: "reduce", colorScheme: "dark", viewport: { width: 360, height: 800 }
      });
      await patientFlow(page);
      await longCardExit(page);
      console.log("PASS", engine, browser.version(), "mobile symptom selection, privacy and full-card display");
    } catch (error) {
      console.error(engine, error);
      process.exitCode = 1;
    } finally { await browser.close(); }
  }
})();
