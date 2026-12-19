// Optional Android Chrome checks. Use a dedicated emulator, never a personal device.
// node tests/android-smoke.cjs emulator-5580
const nodeAssert = require("node:assert/strict");
let assertions=0;
const assert=Object.fromEntries(["ok","match","equal","deepEqual"].map(method=>[method,(...args)=>{
  assertions++;
  return nodeAssert[method](...args);
}]));
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const { execFileSync } = require("node:child_process");
const { _android } = require("playwright-core");
const serial = process.argv[2];
if (!/^emulator-\d+$/.test(serial || "")) throw Error("Pass a dedicated Android emulator serial.");
const root = join(__dirname, "..");
const types = { html:"text/html", css:"text/css", js:"text/javascript", json:"application/json", mp3:"audio/mpeg", svg:"image/svg+xml", webmanifest:"application/manifest+json" };
const adb = (...args) => execFileSync("adb", ["-s", serial, ...args], { encoding:"utf8", windowsHide:true });
const server = createServer(async (req, res) => {
  const file = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
  const type = types[file.split(".").pop()];
  if (!type || !/^(?:audio\/)?[\w-]+\.\w+$/.test(file)) return res.writeHead(404).end();
  try { res.writeHead(200, {"Content-Type":type}).end(await readFile(join(root,file))); }
  catch { res.writeHead(404).end(); }
});
const bounded = promise => Promise.race([promise.catch(()=>{}), new Promise(r=>setTimeout(r,3000))]);

(async () => {
  let device, context, port;
  try {
    await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
    port=server.address().port;
    adb("reverse", "tcp:"+port, "tcp:"+port);
    device=(await _android.devices()).find(d=>d.serial()===serial);
    assert.ok(device,"emulator connected");
    console.log("ANDROID",serial,device.model(),adb("shell","getprop","ro.build.version.release").trim());
    context=await device.launchBrowser({hasTouch:true,isMobile:true,viewport:{width:393,height:800}});
    const page=context.pages()[0] || await context.newPage();
    page.setDefaultTimeout(20000);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.goto("http://127.0.0.1:"+port+"/");
    console.log("BROWSER",await page.evaluate(()=>navigator.userAgent));
    await page.waitForFunction(()=>navigator.serviceWorker.controller && audioManifest);
    await page.selectOption("#patient-lang","zh");
    await page.locator('[data-focus-key="symptom-chest_pain"]').tap();
    assert.match(await page.textContent("#clinic-main"),/chest pain/);
    await page.locator("#sticky-show").tap();
    await page.waitForFunction(()=>!document.querySelector("#staff-overlay").classList.contains("guarding"));
    assert.ok(await page.isVisible("#staff-main"));
    assert.match(await page.textContent("#staff-main"),/chest pain/);
    await page.evaluate(()=>hideStaff());
    await page.locator("#view-clinic").tap();
    await page.locator('[data-focus-key="question-when"]').first().tap();
    await page.locator('[data-focus-key="capture-duration:today"]').tap();
    assert.match(await page.textContent("#staff-summary"),/today/);
    await page.locator("#view-patient").tap();
    console.log("PASS Android patient selection, full-card display and staff answer capture");

    await page.evaluate(()=>{
      resetCardSelections();
      state.patientLang="zh";
      renderAll();
      window.audioRecords=[];
      const original=playClip;
      window.playClip=(sources,clip,rate,token,done)=>{
        const result={}; audioRecords.push(result);
        let timer=null;
        const capture=()=>{
          if(result.start!==undefined)return;
          if(!spriteAudio || spriteAudio.muted || spriteAudio.seeking || spriteAudio.paused)return;
          Object.assign(result,{src:spriteAudio.currentSrc,start:spriteAudio.currentTime,muted:spriteAudio.muted});
          clearInterval(timer);
          spriteAudio.removeEventListener("seeked",capture);
          spriteAudio.removeEventListener("playing",capture);
        };
        original(sources,clip,rate,token,(ok,src)=>{
          clearInterval(timer);
          spriteAudio.removeEventListener("seeked",capture);
          spriteAudio.removeEventListener("playing",capture);
          Object.assign(result,{ok,end:spriteAudio.currentTime});
          done(ok,src);
        });
        if(result.ok===undefined){
          spriteAudio.addEventListener("seeked",capture);
          spriteAudio.addEventListener("playing",capture);
          timer=setInterval(capture,20);
        }
      };
    });
    for(const lang of ["en","es","ar","fr","vi","zh"]){
      await page.selectOption("#clinic-lang",lang);
      const expected=await page.evaluate(lang=>{
        audioRecords.length=0;
        return [STR[lang].noSymptom,STR[lang].help].map(t=>audioManifest[lang].clips[normalizeSpeechText(t)]);
      },lang);
      await page.locator("#sticky-speak").tap();
      await page.waitForFunction(()=>!speechSession.active);
      const records=await page.evaluate(()=>audioRecords);
      assert.equal(records.length,expected.length,JSON.stringify(records));
      records.forEach((r,i)=>{
        assert.ok(r.ok && r.muted===false,JSON.stringify(r));
        assert.ok(Math.abs(r.start-expected[i][0])<0.2,JSON.stringify({r,expected:expected[i]}));
        assert.ok(Math.abs(r.end-expected[i][0]-expected[i][1])<0.2,JSON.stringify({r,expected:expected[i]}));
      });
      assert.deepEqual(await page.evaluate(()=>speechSession.skipped),[]);
      console.log("PASS Android Chrome real MP3 tap",lang,records.length);
    }
    await page.evaluate(async()=>{await downloadVoice("es");await refreshVoiceReadiness("es");});
    assert.equal(await page.evaluate(()=>audioReady.es),true);
    await context.setOffline(true);
    await page.selectOption("#clinic-lang","es");
    await page.evaluate(()=>{audioRecords.length=0;});
    await page.locator("#sticky-speak").tap();
    await page.waitForFunction(()=>!speechSession.active);
    const offlineRecords=await page.evaluate(()=>audioRecords);
    assert.equal(offlineRecords.length,2);
    assert.ok(offlineRecords.every(r=>r.ok && r.src.endsWith("/audio/es-v42.mp3")),JSON.stringify(offlineRecords));
    assert.deepEqual(await page.evaluate(()=>speechSession.skipped),[]);
    await context.setOffline(false);
    assert.deepEqual(errors,[]);
    console.log("PASS Android Chrome cached offline MP3");
    console.log("PASS",assertions,"Android assertions");
  } finally {
    if(context)await bounded(context.close());
    if(device)await bounded(device.close());
    if(port)try{adb("reverse","--remove","tcp:"+port);}catch{}
    await new Promise(resolve=>server.close(resolve));
  }
})().then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
