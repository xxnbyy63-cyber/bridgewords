// Check touch targets, scroll limits and content bounds in a synthetic, isolated page.
// Run with node tests/device-layout.cjs [chromium firefox webkit].
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const engines = require("playwright-core");
const root = resolve(__dirname, "..");
const origin = "http://127.0.0.1/";

async function startPage(browser, width, height, locale, zoom) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: true, reducedMotion: "reduce",
    serviceWorkers: "block", locale
  });
  page.setDefaultTimeout(7000);
  // Fulfil the real application files locally, including the normal security policy.
  await page.route("**/*", route => {
    const { pathname } = new URL(route.request().url());
    const file = pathname === "/" ? "index.html" : pathname.slice(1);
    return ["index.html", "styles.css", "app.js", "icon.svg", "audio/manifest.json", "manifest.webmanifest"].includes(file)
      ? route.fulfill({ path: resolve(root, file) }) : route.abort();
  });
  await page.goto(origin);
  await page.evaluate(percent => { document.documentElement.style.fontSize = percent + "%"; }, zoom);
  await page.waitForSelector("#sticky-bar");
  return page;
}

async function shortcutsAndSettings(browser, width, height, locale, zoom) {
  const page = await startPage(browser, width, height, locale, zoom);
  try {
    await page.locator("#settings-menu summary").tap();
    await page.locator("#voice-diagnostic").waitFor({ state: "visible" });
    const menu = await page.evaluate(() => {
      const panel = document.querySelector(".settings-panel");
      panel.scrollTop = panel.scrollHeight;
      const rect = panel.getBoundingClientRect();
      const end = document.querySelector("#voice-diagnostic").getBoundingClientRect();
      const bar = document.querySelector("#sticky-bar").getBoundingClientRect();
      const hit = document.elementFromPoint(end.left + end.width / 2, end.bottom - 5);
      return { left: rect.left, right: rect.right, bottom: rect.bottom, bar: bar.top,
        visible: !!hit?.closest("#voice-diagnostic"), overflow: panel.scrollWidth - panel.clientWidth };
    });
    assert.ok(menu.visible && menu.left >= 0 && menu.right <= width + 1 &&
      menu.bottom <= menu.bar + 1 && menu.overflow <= 1, "settings end hidden " + JSON.stringify(menu));
    await page.locator("#settings-menu summary").tap();
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.waitForFunction(() => window.scrollY >= 799);
    const hit = await page.locator(".quick-nav a").first().evaluate(el => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });
    assert.ok(hit, "header covers emergency shortcut");
    await page.locator(".patient-flow-nav").tap();
    await page.waitForFunction(() => {
      const heading = document.querySelector("#symptom-heading").getBoundingClientRect();
      const nav = document.querySelector(".quick-nav").getBoundingClientRect();
      return heading.top >= nav.bottom - 1 && heading.bottom <= document.querySelector("#sticky-bar").getBoundingClientRect().top;
    });
  } finally { await page.close(); }
}

async function phoneReflow(browser) {
  const page = await startPage(browser, 320, 640, "en-US", 200);
  try {
    for (const lang of ["fr", "es", "ar", "zh", "vi", "en"]) {
      await page.locator('#patient-lang-buttons [data-lang='+lang+']').click();
      const overflow = await page.evaluate(() => {
        // Open the tools too. The root clips overflow, so measure actual controls and the body.
        for (const fold of document.querySelectorAll("main details")) fold.open = true;
        const items = Array.from(document.querySelectorAll("main button, main summary, .welcome-steps a, .emergency-strip"));
        return items.concat(document.body).filter(el => {
          const r = el.getBoundingClientRect();
          return r.width && !el.closest(".quick-nav") && (r.left < -1 || r.right > innerWidth + 1 ||
            el === document.body && el.scrollWidth > innerWidth + 1);
        }).map(el => [el.id || el.className || el.tagName, Math.round(el.getBoundingClientRect().left),
          Math.round(el.getBoundingClientRect().right)]);
      });
      if(overflow.length) console.error('Overflow details',await page.evaluate(()=>Array.from(document.querySelectorAll('body *')).filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!el.closest('[hidden]')}).slice(0,20).map(el=>({id:el.id,tag:el.tagName,cls:el.className,text:el.textContent.slice(0,80),right:el.getBoundingClientRect().right}))));
      assert.deepEqual(overflow, [], lang + " narrow phone " + JSON.stringify(overflow.slice(0, 12)));
    }
  } finally { await page.close(); }
}

(async () => {
  const names = process.argv.length > 2 ? process.argv.slice(2) : ["chromium", "firefox", "webkit"];
  for (const name of names) {
    const browser = await engines[name].launch();
    try {
      for (const args of [[700, 768, "en-US", 100], [768, 1024, "fr-FR", 200], [768, 1024, "ar", 200],
        [1440, 900, "es", 200]]) {
        await shortcutsAndSettings(browser, ...args);
        console.log("PASS", name, "settings and shortcuts", ...args);
      }
      await phoneReflow(browser);
      console.log("PASS", name, "six languages at 320x640 and 200% text");
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
