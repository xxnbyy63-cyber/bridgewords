// Desktop mouse regressions in an isolated localhost profile.
// Run with node tests/desktop-interaction.cjs [chromium firefox webkit].
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, resolve, sep } = require("node:path");
const engines = require("playwright-core");

const root = resolve(__dirname, "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const file = resolve(root, "." + (pathname.endsWith("/") ? pathname + "index.html" : pathname));
  if (!file.startsWith(root + sep) || !types[extname(file)]) return res.writeHead(404).end();
  try {
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] }).end(data);
  } catch { res.writeHead(404).end(); }
});

// All interaction goes through Playwright's real mouse/keyboard input. The DOM
// reads below only diagnose the hit point and assert the resulting application state.
async function mouseClick(page, selector, child) {
  const control = page.locator(selector).first();
  const target = child ? control.locator(child).first() : control;
  await target.waitFor({ state: "visible" });
  await target.scrollIntoViewIfNeeded();
  // Wait for native fullscreen transitions and layout to settle before measuring.
  await target.click({ trial: true });
  const hit = await target.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const control = el.closest("button, summary") || el;
    const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return { accessible: !el.closest("[inert]"),
      reachable: !!top && control.contains(top),
      blocker: top && (top.id || top.tagName) };
  });
  assert.ok(hit.accessible, selector + " is inert");
  assert.ok(hit.reachable, selector + " is covered by " + hit.blocker);
  // Explicitly use the target's centre, including the nested label cases.
  const box = await target.boundingBox();
  assert.ok(box && box.width > 0 && box.height > 0, selector + " has no mouse target");
  await target.click({ position: { x: box.width / 2, y: box.height / 2 } });
}

async function assertClosed(page) {
  assert.equal(await page.locator("#privacy-overlay").isHidden(), true, "privacy overlay remains open");
  assert.equal(await page.locator("#staff-overlay").isHidden(), true, "staff overlay remains open");
  assert.equal(await page.locator("#share-preview").isHidden(), true, "share preview remains open");
  assert.equal(await page.locator("[inert]").count(), 0, "modal isolation left inert background controls");
}

async function settingsState(page, expected) {
  await page.waitForFunction(open => document.getElementById("settings-menu").open === open, expected);
}

async function headerControls(page) {
  for (const child of [undefined, '[data-i18n="settings"]']) {
    await mouseClick(page, "#settings-menu > summary", child);
    await settingsState(page, true);
    await mouseClick(page, "#settings-menu > summary", child);
    await settingsState(page, false);
  }
  await mouseClick(page, "#view-clinic");
  assert.equal(await page.locator("#view-clinic").getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator("#view-patient").getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator("body").evaluate(el => el.classList.contains("clinic-mode")), true);
  await mouseClick(page, "#view-patient");
  assert.equal(await page.locator("#view-patient").getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator("#view-clinic").getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator("body").evaluate(el => el.classList.contains("clinic-mode")), false);
}

async function checkHeader(page) {
  await headerControls(page);
  await mouseClick(page, "#settings-menu > summary", '[data-i18n="settings"]');
  for (const [index, scale] of [125, 150, 100].entries()) {
    await mouseClick(page, "#large-text");
    assert.equal(await page.locator("html").evaluate(el => el.style.fontSize), scale + "%");
    assert.equal(await page.locator("#large-text").getAttribute("aria-pressed"), index === 2 ? "false" : "true");
    assert.equal(await page.locator("body").evaluate(el => el.classList.contains("xlarge-text")), index === 1);
  }
  for (const [selector, className] of [["#sunlight-mode", "sunlight"],
    ["#reduce-motion", "reduce-motion"], ["#one-hand-mode", "one-hand"]]) {
    for (const expected of [true, false]) {
      await mouseClick(page, selector);
      assert.equal(await page.locator(selector).getAttribute("aria-pressed"), String(expected));
      assert.equal(await page.locator("body").evaluate((el, name) => el.classList.contains(name), className), expected);
    }
  }
  await mouseClick(page, "#settings-menu > summary");
  await settingsState(page, false);
  await headerControls(page);
  await assertClosed(page);
}

async function showPrivacyFromPage(page) {
  const journey = page.locator("#journey-panel");
  if (!await journey.evaluate(el => el.open)) await mouseClick(page, "#journey-panel > summary");
  await mouseClick(page, "#privacy-shield", '[data-i18n="privacyShield"]');
  await page.locator("#privacy-overlay").waitFor({ state: "visible" });
  assert.equal(await page.locator("#privacy-reveal").evaluate(el => !!el.closest("[inert]")), false);
  assert.ok(await page.locator("[inert]").count() > 0, "privacy did not isolate the background");
}

async function checkPrivacy(page) {
  await showPrivacyFromPage(page);
  await mouseClick(page, "#privacy-reveal", '[data-i18n="privacyBlurred"]');
  await assertClosed(page);
  await headerControls(page);
  // An open Settings menu must also recover after shielding the screen.
  await mouseClick(page, "#settings-menu > summary");
  await settingsState(page, true);
  await showPrivacyFromPage(page);
  await mouseClick(page, "#privacy-reveal", "#privacy-reveal-clinic");
  await assertClosed(page);
  await headerControls(page);
  await showPrivacyFromPage(page);
  await page.keyboard.press("Escape");
  await page.locator("#privacy-overlay").waitFor({ state: "hidden" });
  await assertClosed(page);
  await headerControls(page);
}

async function checkStaffPrivacy(page) {
  await mouseClick(page, "#show-staff", '[data-i18n="showStaff"]');
  await page.locator("#staff-overlay").waitFor({ state: "visible" });
  // Native fullscreen can be unavailable or denied by the host browser. Never
  // replace its API with a mock. Still exercise the actual staff overlay fallback.
  try {
    await page.waitForFunction(() => document.fullscreenElement === document.getElementById("staff-overlay"),
      null, { timeout: 1500 });
  } catch (error) {
    if (error.name !== "TimeoutError") throw error;
  }
  const fullscreen = await page.evaluate(() => document.fullscreenElement === document.getElementById("staff-overlay"));
  assert.ok(await page.locator("[inert]").count() > 0, "staff overlay did not isolate the background");
  await mouseClick(page, "#staff-privacy", '[data-i18n="privacyShield"]');
  await page.locator("#privacy-overlay").waitFor({ state: "visible" });
  await mouseClick(page, "#privacy-reveal", '[data-i18n="privacyBlurred"]');
  assert.equal(await page.locator("#privacy-overlay").isHidden(), true, "fullscreen mouse reveal did not work");
  assert.equal(await page.locator("#staff-overlay").isVisible(), true, "reveal unexpectedly closed the staff card");

  await mouseClick(page, "#staff-privacy");
  await page.keyboard.press("Escape");
  // Browsers differ here. Escape may reach the app or be consumed by native
  // fullscreen, leaving the privacy shield visible after fullscreen exits.
  await page.waitForTimeout(250);
  const escaped = await page.evaluate(() => ({ fullscreen: !!document.fullscreenElement,
    privacy: !document.getElementById("privacy-overlay").hidden,
    staff: !document.getElementById("staff-overlay").hidden }));
  if (await page.locator("#privacy-reveal").isVisible()) await mouseClick(page, "#privacy-reveal");
  if (await page.locator("#staff-exit").isVisible()) await mouseClick(page, "#staff-exit");
  await page.waitForFunction(() => !document.fullscreenElement);
  await assertClosed(page);
  await headerControls(page);
  return "fullscreen=" + fullscreen + ", after Escape=" + JSON.stringify(escaped);
}

async function run(name, url) {
  assert.ok(engines[name] && engines[name].launch, "Unknown browser engine " + name);
  const browser = await engines[name].launch();
  let failed = 0;
  try {
    for (const width of [1440, 3840]) {
      for (const [label, test] of [["header controls and settings toggles", checkHeader],
        ["privacy reveal and Escape recovery", checkPrivacy], ["staff fullscreen privacy recovery", checkStaffPrivacy]]) {
        const context = await browser.newContext({ viewport: { width, height: 900 },
          locale: "zh-CN", hasTouch: false, reducedMotion: "no-preference", serviceWorkers: "block" });
        // Fictional preferences only. Each case has a new context with no patient records.
        await context.addInitScript(() => {
          localStorage.setItem("bridgewords.patientLang", "zh");
          localStorage.setItem("bridgewords.clinicLang", "en");
          window.__BW_CORE_AUDIO__ = {};
        });
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        page.on("console", message => {
          if (message.type() === "error" && /BridgeWords/i.test(message.text())) errors.push(message.text());
        });
        try {
          await page.goto(url);
          const detail = await test(page);
          await assertClosed(page);
          assert.deepEqual(errors, [], "application errors, including initialization failures");
          console.log("PASS " + name + " " + width + "px " + label + (detail ? " (" + detail + ")" : ""));
        } catch (error) {
          failed++;
          console.error("FAIL " + name + " " + width + "px " + label + "\n" + error.stack +
            (errors.length ? "\nApplication errors: " + JSON.stringify(errors) : ""));
        } finally { await context.close(); }
      }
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
    if (failed) {
      console.error(failed + " desktop mouse regression groups failed.");
      process.exitCode = 1;
    } else console.log("All " + names.length * 6 + " desktop mouse regression groups passed.");
  } catch (error) { console.error(error); process.exitCode = 1; }
  finally { server.close(); }
});
