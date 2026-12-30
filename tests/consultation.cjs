// Optional development check. Run with playwright-core and the named engines installed.
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const engines = require("playwright-core");
const types = {
  html: "text/html", css: "text/css", js: "text/javascript", json: "application/json",
  svg: "image/svg+xml", webmanifest: "application/manifest+json", mp3: "audio/mpeg"
};
const server = createServer(async (req, res) => {
  const name = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
  const type = types[name.split(".").pop()];
  if (!type || !/^(?:audio\/)?[\w-]+\.\w+$/.test(name)) return res.writeHead(404).end();
  try {
    const data = await readFile(join(__dirname, "..", name));
    res.writeHead(200, { "Content-Type": type }).end(data);
  } catch { res.writeHead(404).end(); }
});

async function consultation(page, url) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(6500);
  await page.goto(url);
  await page.click("#patient-lang-buttons [data-lang=ar]");
  await page.click("#view-clinic");
  // Keep speech pending until the app calls its real cancellation path.
  await page.evaluate(() => {
    window.questionCalls = [];
    window.speak = (text, lang) => {
      window.questionCalls.push({ text, lang });
      speechSession.active = true;
    };
    window.speakSegments = (parts,lang) => {
      window.questionCalls.push({text:parts.join(' '),lang});
      speechSession.active = true;
    };
  });
  const calls = () => page.evaluate(() => window.questionCalls);
  const active = () => page.evaluate(() => speechSession.active);
  const question = q => page.locator('#clinic-questions [data-focus-key="question-' + q + '"]');
  const answer = key => page.locator('[data-focus-key="capture-' + key + '"]');
  const records = q => page.evaluate(q => state.qaLog.filter(e => e.q === q).map(e => e.a), q);
  const checkBilingual = async selector => {
    assert.ok(await page.isVisible(selector), selector + " is visible");
    const spans = page.locator(selector + " > span");
    const attrs = await spans.evaluateAll(nodes => nodes.map(el => [el.lang, el.dir]));
    assert.deepEqual(attrs, [["ar", "rtl"], ["en", "ltr"]], selector);
    return spans.allTextContents();
  };
  const confirm = async (q, keys) => {
    const texts = await checkBilingual("#captured-answer");
    const labels = await page.evaluate(({ q, keys }) =>
      ["ar", "en"].map(lang => keys.map(k => answerLabel(lang, k, q))), { q, keys });
    labels.forEach((group, i) => {
      for (const label of group) assert.ok(texts[i].includes(label), q + " missing " + label);
    });
  };
  const silent = async (trigger, q, expectedActive=true) => {
    assert.equal(await active(),expectedActive,q + " prior speech state");
    const before = await calls();
    await trigger.click();
    assert.equal(await page.evaluate(() => state.question), q);
    assert.deepEqual(await calls(), before, q + " must not play automatically");
    assert.equal(await active(), false, q + " must stop prior speech");
  };
  const manual = async (selector, q) => {
    const before = await calls();
    const text = await page.evaluate(q => STR.ar.questions[q], q);
    await page.click(selector);
    assert.deepEqual(await calls(), [...before, { text, lang: "ar" }], selector);
    assert.ok(await active());
  };

  await question("where").click();
  await answer("area:chest").click();
  await question("when").click();
  await answer("duration:today").click();
  await question("allergy").click();
  await answer("allergy:latex").click();
  await answer("allergy:penicillin").click();
  await confirm("allergy", ["allergy:penicillin", "allergy:latex"]);
  await answer("allergy:latex").click();
  await confirm("allergy", ["allergy:penicillin"]);
  assert.deepEqual(await records("allergy"), ["allergy:penicillin"]);
  assert.equal(await answer("allergy:latex").getAttribute("aria-pressed"), "false");
  assert.doesNotMatch(await page.innerText("#captured-answer"), /latex/i);

  const next = page.locator("#next-question");
  assert.equal(await next.getAttribute("data-next"), "pregnant");
  await silent(next, "pregnant");
  await checkBilingual("#question-privacy");
  assert.ok(await page.isHidden("#capture-pain-box"));
  const staffPlayHidden = await page.isHidden("#speak-question");
  assert.deepEqual(await answer("yes").locator("strong, span").evaluateAll(nodes =>
    nodes.map(el => [el.lang, el.dir])), [["ar", "rtl"], ["en", "ltr"]]);
  await manual("#patient-play-question", "pregnant");
  await answer("yes").click();
  await confirm("pregnant", ["yes"]);
  await question("when").click();
  await silent(question("pregnant"), "pregnant");
  await confirm("pregnant", ["yes"]);
  assert.equal(await answer("yes").getAttribute("aria-pressed"), "true");
  await answer("no").click();
  await confirm("pregnant", ["no"]);
  assert.deepEqual(await records("pregnant"), ["no"]);
  assert.equal(await page.evaluate(() => state.pregnantAnswer), false);

  for (const q of ["alcohol_daily", "hurt_self_q", "alone_home", "safe_home_q", "insurance_id", "emergency_contact_q"]) {
    await question("when").click();
    await silent(question(q), q);
    await checkBilingual("#question-privacy");
    await answer("private").click();
    assert.deepEqual(await records(q), ["private"]);
    await confirm(q, ["private"]);
  }
  await question("child_weight_q").click();
  await page.click("#capture-child-save");
  for(const text of await checkBilingual("#captured-answer"))assert.ok(text.includes('120')&&text.includes('150'),'invalid child form explains age and weight limits');
  await question("where").click();
  await answer("pain-0").click();
  assert.deepEqual(await records("pain_score"), ["pain:0"]);
  assert.equal(await answer("pain-0").getAttribute("aria-pressed"), "true");
  assert.equal(await page.evaluate(() => state.pain), 0);
  await confirm("pain_score", ["pain:0"]);

  await page.click("#clinic-give-phone");
  await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
  const handoff = async q => {
    const stage=await page.locator('#staff-overlay').getAttribute('data-handoff-stage');
    if(stage==='answer')await page.locator('#staff-speak-slow').click();
    if(stage==='review')await page.locator('#staff-speak').click();
    return page.locator("#handoff-questions").getByRole("button", {name:await page.evaluate(q=>STR.en.questions[q],q),exact:true});
  };
  await (await handoff("when")).click();
  await silent(await handoff("pregnant"), "pregnant",false);
  assert.equal(await page.locator('#staff-overlay').getAttribute('data-handoff-stage'),'review');
  await page.locator('#handoff-ask-again').click();
  await checkBilingual("#handoff-question-privacy");
  await manual("#handoff-play-question", "pregnant");
  assert.ok(staffPlayHidden, "Only the patient control should be shown for sensitive questions");
  assert.deepEqual(errors, []);
}

async function run(engine, url) {
  const browser = await engines[engine].launch();
  try {
    const page = await browser.newPage({
      locale: "en-US", reducedMotion: "reduce", colorScheme: "dark", viewport: { width: 360, height: 800 }
    });
    await consultation(page, url);
    console.log("PASS", engine, browser.version(), "sensitive questions and bilingual answers");
  } finally { await browser.close(); }
}

server.listen(0, "127.0.0.1", async () => {
  const targets = process.argv.length > 2 ? process.argv.slice(2) : ["chromium", "firefox", "webkit"];
  try {
    for (const name of targets) {
      try { await run(name, "http://127.0.0.1:" + server.address().port + "/"); }
      catch (error) { console.error(name, error); process.exitCode = 1; }
    }
  } finally { server.close(); }
});
