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
const manifest = require("../audio/manifest.json");
const serial = process.argv[2];
if (!/^emulator-\d+$/.test(serial || "")) throw Error("Pass a dedicated Android emulator serial.");
const root = join(__dirname, "..");
const types = { html:"text/html", css:"text/css", js:"text/javascript", json:"application/json", mp3:"audio/mpeg", svg:"image/svg+xml", webmanifest:"application/manifest+json" };
const adb = (...args) => execFileSync("adb", ["-s", serial, ...args], { encoding:"utf8", windowsHide:true });
const server = createServer(async (req, res) => {
  const file = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
  const type = types[file.split(".").pop()];
  if (!type || !/^(?:audio\/)?[\w-]+\.\w+$/.test(file)) return res.writeHead(404).end();
  if (file === "audio/manifest.json") await new Promise(resolve => setTimeout(resolve, 2000));
  try {
    const data=await readFile(join(root,file));
    if (file.endsWith(".mp3") && req.headers.range) {
      const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (match) {
        const start=Number(match[1]), end=match[2]?Math.min(Number(match[2]),data.length-1):data.length-1;
        return res.writeHead(206,{"Content-Type":"audio/mpeg","Content-Range":"bytes "+start+"-"+end+"/"+data.length,
          "Content-Length":end-start+1,"Accept-Ranges":"bytes"}).end(data.subarray(start,end+1));
      }
    }
    res.writeHead(200, {"Content-Type":type}).end(data);
  }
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
    await page.addInitScript(()=>{
      window.firstTapPlayCalls=0;
      let inTap=false;
      const listen=EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener=function(type,handler,options){
        if(type==="click"&&this.id==="sticky-speak"){
          const button=this;
          return listen.call(button,type,function(event){
            inTap=event.isTrusted;
            try{return handler.call(button,event);}finally{inTap=false;}
          },options);
        }
        return listen.call(this,type,handler,options);
      };
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        if(inTap)window.firstTapPlayCalls++;
        return play.apply(this,arguments);
      };
    });
    await page.goto("http://127.0.0.1:"+port+"/?clinic=es");
    console.log("BROWSER",await page.evaluate(()=>navigator.userAgent));
    await page.locator("#sticky-speak").tap();
    await page.waitForFunction(()=>!speechSession.active);
    assert.ok(await page.evaluate(()=>firstTapPlayCalls>0),"first touch starts media during the tap");
    assert.deepEqual(await page.evaluate(()=>speechSession.skipped),[]);
    assert.ok(await page.evaluate(file=>spriteAudio.currentSrc.endsWith("/"+file),manifest.es.file));
    console.log("PASS Android Chrome cold first tap reads selected Spanish MP3");
    await page.selectOption("#clinic-lang","en");
    await page.waitForFunction(()=>navigator.serviceWorker.controller && audioManifest);
    await page.locator('#patient-lang-buttons [data-lang='+"zh"+']').click();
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
      spriteAudio.addEventListener("error",()=>{
        const last=audioRecords[audioRecords.length-1];
        if(last)last.errors=(last.errors||[]).concat(spriteAudio.error?.code);
      });
      const original=playClip;
      window.playClip=(sources,clip,rate,token,done,continuous)=>{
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
        original(sources,clip,rate,token,(ok,src,unavailable,started)=>{
          clearInterval(timer);
          spriteAudio.removeEventListener("seeked",capture);
          spriteAudio.removeEventListener("playing",capture);
          Object.assign(result,{ok,source:spriteAudio.currentSrc,end:spriteAudio.currentTime,duration:spriteAudio.duration,ready:spriteAudio.readyState,network:spriteAudio.networkState,error:spriteAudio.error&&spriteAudio.error.code});
          done(ok,src,unavailable,started);
        },continuous);
        if(result.ok===undefined){
          spriteAudio.addEventListener("seeked",capture);
          spriteAudio.addEventListener("playing",capture);
          timer=setInterval(capture,20);
        }
      };
    });
    for(const lang of ["en","es","ar","fr","vi","zh"]){
      await page.selectOption("#clinic-lang",lang);
      console.log("ANDROID LANGUAGE",lang);
      const expected=await page.evaluate(lang=>{
        audioRecords.length=0;
        return [STR[lang].noSymptom,STR[lang].help].map(t=>audioManifest[lang].clips[normalizeSpeechText(t)]);
      },lang);
      await page.locator("#sticky-speak").tap();
      await page.waitForFunction(()=>!speechSession.active);
      const records=await page.evaluate(()=>audioRecords);
      assert.equal(records.length,expected.length,JSON.stringify(records));
      const skipped=await page.evaluate(()=>speechSession.skipped);
      for(const [i,r] of records.entries()){
        assert.ok(r.ok && r.muted===false,lang+" phrase "+i+"/"+records.length+" "+JSON.stringify({record:r,skipped}));
        assert.ok(Math.abs(r.start-expected[i][0])<0.2,JSON.stringify({r,expected:expected[i]}));
        assert.ok(Math.abs(r.end-expected[i][0]-expected[i][1])<0.2,JSON.stringify({r,expected:expected[i]}));
      }
      assert.deepEqual(skipped,[]);
      console.log("PASS Android Chrome real MP3 tap",lang,records.length,"recovered errors",records.flatMap(r=>r.errors||[]));
    }
    for(const lang of ["zh","en","ar","es","fr","vi"]){
      await page.evaluate(lang=>{
        resetCardSelections();
        Object.assign(state,{patientLang:lang,symptom:"chest_pain",otherSymptoms:["fever","cough"],area:"chest",bodySide:"left",pain:7,duration:"today",needs:{doctor:true,interpreter:true},allergyPicks:{penicillin:true,peanuts:true},medPicks:{insulin:true},conditionPicks:{diabetes:true},bloodType:"AB-"});
        renderAll();audioRecords.length=0;
      },lang);
      const expectedQueue=await page.evaluate(lang=>{
        const card=buildMessage(lang), builtin=builtinClips(lang);
        return card.speakParts.flatMap(segment=>buildSpeechQueue(splitSentences(String(segment).replace(/⚠/g,"")),builtin.clips,lang))
          .filter(item=>item.clip).map(item=>({text:item.text,clip:item.clip}));
      },lang);
      await page.selectOption("#clinic-lang",lang);
      await page.locator("#sticky-speak").tap();
      await page.waitForFunction(()=>!speechSession.active,undefined,{timeout:180000});
      const records=await page.evaluate(()=>audioRecords);
      const skipped=await page.evaluate(()=>speechSession.skipped);
      assert.deepEqual(skipped,[],lang+" full card skipped "+JSON.stringify({count:records.length,expected:expectedQueue.length,skipped}));
      assert.equal(expectedQueue.length,16,lang+" all preset items have recordings");
      assert.equal(records.length,expectedQueue.length,lang+" full card clip count "+JSON.stringify({records:records.length,expected:expectedQueue.length}));
      for(const [i,r] of records.entries()){
        const expected=expectedQueue[i];
        assert.ok(r.ok && r.muted===false,lang+" full card clip "+i+" failed "+JSON.stringify({record:r,expected,skipped}));
        assert.ok(Math.abs(r.start-expected.clip[0])<0.2,lang+" full card clip starts at wrong offset "+JSON.stringify({i,r,expected}));
        assert.ok(Math.abs(r.end-expected.clip[0]-expected.clip[1])<0.2,lang+" full card clip ended early "+JSON.stringify({i,r,expected}));
      }
      console.log("PASS Android full patient card",lang,records.length,"recorded clips, recovered errors",records.flatMap(r=>r.errors||[]));
    }
    await page.evaluate(async()=>{
      resetCardSelections();
      Object.assign(state,{patientLang:"es"});
      renderAll();
      await downloadVoice("es");
      await refreshVoiceReadiness("es");
    });
    assert.equal(await page.evaluate(()=>audioReady.es),true);
    await context.setOffline(true);
    await page.selectOption("#clinic-lang","es");
    await page.evaluate(()=>{audioRecords.length=0;});
    await page.locator("#sticky-speak").tap();
    await page.waitForFunction(()=>!speechSession.active);
    const offlineRecords=await page.evaluate(()=>audioRecords);
    assert.equal(offlineRecords.length,2);
    assert.ok(offlineRecords.every(r=>r.ok && r.src.endsWith("/audio/"+manifest.es.file)),JSON.stringify(offlineRecords));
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
