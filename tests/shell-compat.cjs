// Startup recovery for stale HTML, failed upgrades and incomplete initialization.
// Run with node tests/shell-compat.cjs [chromium firefox webkit].
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFileSync, writeFileSync, mkdtempSync, unlinkSync, rmdirSync } = require("node:fs");
const { join, resolve, extname, sep } = require("node:path");
const { tmpdir } = require("node:os");
const { pathToFileURL } = require("node:url");
const engines = require("playwright-core");
const root = resolve(__dirname, "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const source = readFileSync(join(root, "app.js"), "utf8");
const version = /var CACHE_VERSION = "bridgewords-v(\d+)"/.exec(source)[1];
assert.ok(html.includes('data-bridgewords-version="' + version + '"'), "HTML and runtime version must match");
const startupBinding = 'document.addEventListener("DOMContentLoaded", startApplication);';
assert.ok(source.includes(startupBinding), "startup binding must be exercised");
// These IDs were absent in the archived v39 HTML. Keep a small structural
// fixture instead of copying or distributing an old release and its audio.
const absentV39 = ["role-change-review", "role-change-title", "role-change-hint", "role-change-new",
  "role-change-keep", "role-change-cancel", "staff-privacy", "staff-privacy-clinic", "share-preview",
  "share-preview-title", "share-preview-warning", "share-preview-text", "share-preview-limit",
  "share-preview-link", "share-preview-copy", "share-preview-send", "share-preview-close"];
let staleHtml = html.replace(/ data-bridgewords-version="\d+"/, "")
  .replace(/(app\.js|styles\.css)\?v=\d+/g, "$1?v=39");
for (const id of absentV39) staleHtml = staleHtml.replace('id="' + id + '"', 'data-old-id="' + id + '"');
const legacyBootstrap = source.replace(startupBinding, `document.addEventListener("DOMContentLoaded", function () {
  try { init(); } catch (e) { console.error("BridgeWords init:", e); try { renderAll(); } catch (ignored) {} }
});`);
const lateInitScript = source.replace(/  syncInputsFromState\(\);\s+  renderAll\(\);\s+}\s+function fieldError/,
  '  throw new Error("synthetic late startup failure");\n}\n\nfunction fieldError');
assert.notEqual(lateInitScript,source,"late failure must be injected after init installs global event guards");
const savedCard = JSON.stringify({ ...require("../app.js").snapshotState(), symptom:"fever",
  allergyText:"synthetic saved allergy", patientLang:"zh", clinicLang:"en" });
const types = { ".html":"text/html", ".js":"application/javascript", ".css":"text/css",
  ".json":"application/json", ".svg":"image/svg+xml", ".webmanifest":"application/manifest+json" };
let mode = "healthy", navigations = [];
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname === "/" ? "/index.html" : url.pathname;
  res.setHeader("Cache-Control", "no-store");
  if (path === "/seed.html") return res.writeHead(200, {"Content-Type":"text/html"}).end("<!doctype html><title>Isolated test setup</title>");
  if (path === "/index.html") {
    navigations.push(url.href);
    let body = html;
    if (mode === "legacy" || mode === "stale" || mode === "once" && url.searchParams.get("bw-update") !== version) body = staleHtml;
    if (mode === "init-failure") body = html.replace('id="share-preview-link"', 'data-old-id="share-preview-link"');
    return res.writeHead(200, {"Content-Type":"text/html"}).end(body);
  }
  if (path === "/app.js") return res.writeHead(200, {"Content-Type":"application/javascript"}).end(
    mode === "legacy" ? legacyBootstrap : mode === "late-init-failure" ? lateInitScript : source);
  const file = resolve(root, "." + path);
  if (!file.startsWith(root + sep) || !types[extname(file)]) return res.writeHead(404).end();
  try { res.writeHead(200, {"Content-Type":types[extname(file)]}).end(readFileSync(file)); }
  catch { res.writeHead(404).end(); }
});
async function setup(browser, url, options = {}) {
  const context = await browser.newContext({ locale:"zh-CN", reducedMotion:"reduce", serviceWorkers:"block" });
  if (options.noSessionStorage) await context.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", { get() { throw new Error("synthetic blocked sessionStorage"); } });
  });
  if (options.offlineFlag) await context.addInitScript(() => {
    Object.defineProperty(navigator, "onLine", { get() { return false; } });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  await page.goto(url + "seed.html");
  await page.evaluate(card => localStorage.setItem("bridgewords.recent", card), savedCard);
  navigations = [];
  return { context, page, errors };
}
async function preserved(page) {
  assert.equal(await page.evaluate(() => localStorage.getItem("bridgewords.recent")), savedCard,
    "startup recovery must not overwrite a saved patient card");
}
async function healthyControls(page) {
  assert.equal(await page.locator("#startup-failure").count(), 0);
  await page.locator("#settings-menu>summary").click();
  assert.equal(await page.locator("#settings-menu").evaluate(el => el.open), true);
  await page.locator("#view-clinic").click();
  assert.equal(await page.locator("#view-clinic").getAttribute("aria-pressed"), "true");
  await page.locator("#view-patient").click();
  assert.equal(await page.locator("#view-patient").getAttribute("aria-pressed"), "true");
}
async function run(browser, url) {
  mode = "legacy";
  {
    const {context,page,errors} = await setup(browser,url);
    try {
      await page.goto(url);
      assert.ok(errors.some(e => e.includes("BridgeWords init:")), "baseline must reproduce partial initialization");
      // Programmatic setup isolates the reported real mouse reveal action.
      await page.evaluate(() => showPrivacy());
      await page.locator("#privacy-reveal").click();
      assert.equal(await page.locator("#privacy-overlay").isVisible(),true,"baseline mouse reveal must fail");
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("#privacy-overlay").isHidden(),true,"baseline keyboard control remains available");
    } finally { await context.close(); }
  }
  mode = "once";
  {
    const {context,page,errors} = await setup(browser,url,{noSessionStorage:true});
    try {
      await page.goto(url + "?patient=zh&clinic=en#builder");
      await page.waitForURL(u => u.searchParams.get("bw-update") === version);
      await page.locator("#view-clinic").waitFor();
      await healthyControls(page);
      assert.equal(navigations.length,2,"one stale shell should cause one automatic replacement");
      const final = new URL(page.url());
      assert.equal(final.hash,"#builder"); assert.equal(final.searchParams.get("patient"),"zh");
      assert.equal(final.searchParams.get("clinic"),"en");
      await preserved(page);
      assert.deepEqual(errors,[]);
    } finally { await context.close(); }
  }
  mode = "stale";
  {
    const {context,page,errors} = await setup(browser,url,{noSessionStorage:true});
    try {
      await page.goto(url);
      await page.locator("#startup-failure").waitFor();
      assert.match(await page.locator("#startup-failure").innerText(),/页面版本未同步/);
      await page.waitForTimeout(350);
      assert.equal(navigations.length,2,"a repeated mismatch must stop even with sessionStorage blocked");
      await preserved(page);
      assert.deepEqual(errors,[]);
      // A user retry receives a one-time cache-busted replacement even when
      // the previous automatic attempt already wrote bw-update=current.
      await page.locator("#startup-retry").click();
      await page.locator("#startup-failure").waitFor();
      assert.equal(navigations.length,4,"a stale manual retry gets one more bounded replacement, then stops");
      await preserved(page);
      mode = "healthy";
      await Promise.all([page.waitForURL(u => u.searchParams.has("bw-retry")),page.locator("#startup-retry").press("Enter")]);
      await healthyControls(page);
      await preserved(page);
    } finally { await context.close(); }
  }
  mode = "stale";
  {
    const {context,page} = await setup(browser,url,{offlineFlag:true});
    try {
      await page.goto(url);
      await page.locator("#startup-failure").waitFor();
      assert.equal(navigations.length,1,"an offline flag must avoid an automatic network reload");
      await preserved(page);
    } finally { await context.close(); }
  }
  mode = "init-failure";
  {
    const {context,page,errors} = await setup(browser,url);
    try {
      await page.goto(url);
      await page.locator("#startup-failure").waitFor();
      assert.match(await page.locator("#startup-failure").innerText(),/页面未能完成加载/);
      assert.doesNotMatch(await page.locator("#startup-failure").innerText(),/TypeError|synthetic saved allergy/);
      assert.ok(errors.some(e => e.includes("BridgeWords init:")));
      await preserved(page);
      mode = "healthy";
      await Promise.all([page.waitForURL(u => u.searchParams.has("bw-retry")),page.locator("#startup-retry").click()]);
      await healthyControls(page);
      await preserved(page);
    } finally { await context.close(); }
  }
  for (const activation of ["mouse","keyboard"]) {
    mode = "late-init-failure";
    const {context,page,errors} = await setup(browser,url);
    await context.addInitScript(() => {
      window.__kioskCaptureCount = 0;
      const add = document.addEventListener;
      document.addEventListener = function (type,listener,options) {
        if (listener && listener.name === "armKioskTimer" && options && options.capture) window.__kioskCaptureCount++;
        return add.call(this,type,listener,options);
      };
    });
    try {
      await page.goto(url);
      await page.locator("#startup-failure").waitFor();
      assert.equal(await page.evaluate(() => window.__kioskCaptureCount),6,"all document input guards must exist before the injected failure");
      assert.ok(errors.some(e => e.includes("BridgeWords init:")));
      await preserved(page);
      // A stale session would cancel the first click at document capture if
      // the recovery page did not isolate its native navigation controls.
      await page.evaluate(() => localStorage.setItem("bridgewords.patientEpoch","synthetic-epoch-change"));
      mode = "healthy";
      await Promise.all([page.waitForURL(u => u.searchParams.has("bw-retry")),
        activation === "mouse" ? page.locator("#startup-retry").click() : page.locator("#startup-retry").press("Enter")]);
      await healthyControls(page);
      await preserved(page);
    } finally { await context.close(); }
  }
  mode = "late-init-failure";
  {
    const {context,page,errors} = await setup(browser,url);
    try {
      await page.evaluate(() => localStorage.setItem("bridgewords.kiosk","1"));
      await page.goto(url);
      await page.locator("#startup-failure").waitFor();
      const text = await page.locator("#startup-failure").innerText();
      assert.match(text,/共享设备模式已清除上一位患者的信息/);
      assert.match(text,/Shared-device mode cleared the previous patient's information/);
      assert.doesNotMatch(text,/已保存的卡片和设置不会被清除|Your saved cards and settings will be kept/);
      assert.equal(await page.evaluate(() => localStorage.getItem("bridgewords.kiosk")),"1");
      assert.equal(await page.evaluate(() => localStorage.getItem("bridgewords.recent")),null,
        "shared-device setup must still clear previous patient data before initialization fails");
      assert.ok(errors.some(e => e.includes("BridgeWords init:")));
    } finally { await context.close(); }
  }
  mode = "healthy";
  {
    const {context,page,errors} = await setup(browser,url);
    try {
      await page.goto(url);
      await healthyControls(page);
      await page.evaluate(() => showPrivacy());
      await page.locator("#privacy-reveal").click();
      assert.equal(await page.locator("#privacy-overlay").isHidden(),true);
      assert.equal(navigations.length,1);
      await preserved(page);
      assert.deepEqual(errors,[]);
    } finally { await context.close(); }
  }
  const folder = mkdtempSync(join(tmpdir(),"bridgewords-shell-compat-"));
  const file = join(folder,"stale.html");
  try {
    writeFileSync(file, '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'"></head><body><script>' + source + '</script></body></html>');
    const context = await browser.newContext();
    try {
      const page = await context.newPage();
      await page.goto(pathToFileURL(file).href);
      await page.locator("#startup-failure").waitFor();
      assert.equal(new URL(page.url()).search, "", "a local file must never auto-reload");
    } finally { await context.close(); }
  } finally { unlinkSync(file); rmdirSync(folder); }
}
(async () => {
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  const url = "http://127.0.0.1:" + server.address().port + "/";
  try {
    for (const name of process.argv.slice(2).length ? process.argv.slice(2) : ["chromium","firefox","webkit"]) {
      if (!engines[name]) throw new Error("Unknown browser " + name);
      const browser = await engines[name].launch();
      try { await run(browser,url); console.log("PASS " + name + " mixed shell, bounded recovery, saved card, offline flag, file and init failure"); }
      finally { await browser.close(); }
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
