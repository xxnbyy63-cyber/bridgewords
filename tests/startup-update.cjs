// Exercise recovery under a real controlling legacy worker, in an isolated profile.
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFileSync, mkdirSync } = require("node:fs");
const { resolve, join, extname, sep } = require("node:path");
const engines = require("playwright-core");
const root = resolve(__dirname, "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const app = readFileSync(join(root, "app.js"), "utf8");
const version = /CACHE_VERSION = "bridgewords-v(\d+)"/.exec(app)[1];
const stale = html.replace(/ data-bridgewords-version="\d+"/, "")
  .replace(/(app\.js|styles\.css)\?v=\d+/g, "$1?v=39");
const legacy = `self.addEventListener("install",e=>e.waitUntil(caches.open("bridgewords-v39").then(c=>c.put("index.html",new Response(${JSON.stringify(stale)},{headers:{"Content-Type":"text/html"}}))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{if(e.request.mode==="navigate")e.respondWith(caches.match("index.html",{cacheName:"bridgewords-v39"}));});`;
let oldWorker = true;
let swUnavailable = false;
let navigationCount = 0;
const types = { ".html":"text/html", ".js":"application/javascript", ".css":"text/css",
  ".json":"application/json", ".svg":"image/svg+xml", ".webmanifest":"application/manifest+json" };
const server = createServer((req,res) => {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname;
  res.setHeader("Cache-Control", "no-store");
  if (path === "/seed.html") return res.writeHead(200, {"Content-Type":"text/html"}).end("<!doctype html><title>Isolated setup</title>");
  if (path === "/sw.js" && swUnavailable) return res.writeHead(503).end();
  if (path === "/sw.js" && oldWorker) return res.writeHead(200, {"Content-Type":"application/javascript"}).end(legacy);
  if (path === "/" || path === "/index.html") navigationCount++;
  const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
  if (!file.startsWith(root + sep) || !types[extname(file)]) return res.writeHead(404).end();
  try { res.writeHead(200, {"Content-Type":types[extname(file)]}).end(readFileSync(file)); }
  catch { res.writeHead(404).end(); }
});
async function run(browser,base,name) {
  for (const unavailable of [false,true]) {
    oldWorker = true; swUnavailable = false; navigationCount = 0;
    const context = await browser.newContext({viewport:{width:360,height:640},locale:"zh-CN",reducedMotion:"reduce"});
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    const card = JSON.stringify({...require("../app.js").snapshotState(),allergyText:"synthetic saved card"});
    try {
      await page.goto(base + "seed.html");
      await page.evaluate(async card => {
        localStorage.setItem("bridgewords.recent",card);
        localStorage.setItem("bridgewords.largeText","1");
        const unrelated = await caches.open("another-app-v1");
        await unrelated.put("unrelated",new Response("keep"));
        const audio = await caches.open("bridgewords-audio-v49");
        await audio.put("retained-audio",new Response("synthetic audio marker"));
        await navigator.serviceWorker.register("sw.js");
        await navigator.serviceWorker.ready;
        if (!navigator.serviceWorker.controller) await new Promise(r=>navigator.serviceWorker.addEventListener("controllerchange",r,{once:true}));
      },card);
      oldWorker = false; swUnavailable = unavailable;
      await page.goto(base + "?patient=zh&clinic=en#builder");
      if (unavailable) {
        await page.locator("#startup-failure").waitFor();
        // The recovery action must be visible without scrolling on a small phone.
        assert.ok(await page.locator("#startup-retry").evaluate(el=>el.getBoundingClientRect().bottom <= innerHeight),"reload action fits a phone viewport");
        assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector("#startup-failure")).display),"block");
        await page.screenshot({path:join(root,"proof","v60-recovery-"+name+".png")});
        const before = page.url();
        await page.waitForTimeout(500);
        assert.equal(page.url(),before,"unavailable updates stop at recovery instead of looping");
        swUnavailable = false;
        await page.locator("#startup-retry").click();
      }
      await page.waitForFunction(v => document.documentElement.getAttribute("data-bridgewords-version")===v && typeof state!=="undefined" && document.querySelector("#startup-failure")===null,version);
      await page.locator("#settings-menu>summary").click();
      assert.ok(await page.locator("#settings-menu").evaluate(el=>el.open),"recovered app controls work");
      const url = new URL(page.url());
      assert.equal(url.searchParams.get("patient"),"zh");
      assert.equal(url.searchParams.get("clinic"),"en");
      assert.equal(url.hash,"#builder");
      assert.equal(await page.evaluate(()=>localStorage.getItem("bridgewords.recent")),card);
      assert.equal(await page.evaluate(()=>localStorage.getItem("bridgewords.largeText")),"1");
      assert.equal(await page.evaluate(async()=>await (await caches.match("retained-audio",{cacheName:"bridgewords-audio-v49"})).text()),"synthetic audio marker");
      assert.equal(await page.evaluate(async()=>await (await caches.match("unrelated",{cacheName:"another-app-v1"})).text()),"keep");
      assert.ok(navigationCount<=4,"recovery navigation stays bounded");
      assert.deepEqual(errors,[]);
      // The new worker must provide a consistent shell after disconnecting.
      await page.evaluate(()=>navigator.serviceWorker.ready);
      // Windows WebKit's emulated offline mode can reject navigation before
      // the worker runs. Stop the origin instead, as in reliability.cjs.
      const address = server.address();
      const stopped = new Promise(r=>server.close(r));
      server.closeAllConnections();
      await stopped;
      try {
        const response = await page.reload();
        assert.equal(response.status(),200);
        assert.equal(response.fromServiceWorker(),true);
        await page.waitForFunction(v=>document.documentElement.getAttribute("data-bridgewords-version")===v && typeof state!=="undefined" && !document.querySelector("#startup-failure"),version);
        assert.equal(await page.evaluate(()=>localStorage.getItem("bridgewords.recent")),card);
      } finally { await new Promise(r=>server.listen(address.port,address.address,r)); }
    } finally { await context.close(); }
  }
}
(async()=>{
  mkdirSync(join(root,"proof"),{recursive:true});
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const base = "http://127.0.0.1:"+server.address().port+"/";
  try {
    for (const name of process.argv.slice(2).length?process.argv.slice(2):["chromium","firefox","webkit"]) {
      const browser = await engines[name].launch();
      try { await run(browser,base,name); console.log("PASS "+name+" legacy worker recovery, failed update retry, phone layout, saved data and offline reopening"); }
      finally { await browser.close(); }
    }
  } finally { await new Promise(r=>server.close(r)); }
})().catch(e=>{console.error(e);process.exitCode=1;});
