// Optional integration tests. Run with playwright-core and its browsers installed.
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const engines = require("playwright-core");
const root = join(__dirname, "..");
const types = {
  html: "text/html", css: "text/css", js: "text/javascript", json: "application/json",
  mp3: "audio/mpeg", svg: "image/svg+xml", webmanifest: "application/manifest+json"
};
const server = createServer(async (req, res) => {
  const file = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
  const type = types[file.split(".").pop()];
  if (!type || !/^(?:audio\/)?[\w-]+\.\w+$/.test(file)) return res.writeHead(404).end();
  try {
    const data = await readFile(join(root, file));
    res.writeHead(200, { "Content-Type": type }).end(data);
  } catch { res.writeHead(404).end(); }
});

async function checkSite(page, url) {
  const click = selector => page.locator(selector).first().click();
  const text = selector => page.locator(selector).textContent();
  await page.goto(url);
  await click("[data-lang=zh]");
  await click("#notes-panel summary");
  await page.fill("#allergies", "sample-A");
  assert.ok(await page.isEnabled("#save-favorite"));
  await page.reload();
  assert.equal(await text("#clinic-notes"), "");
  await click("#restored-continue");
  await click('[data-focus-key="symptom-chest_pain"]');
  await page.fill("#allergies", "sample-B");
  await page.reload();
  await click("#notes-panel summary");
  await click("#restored-continue");
  assert.match(await text("#clinic-notes"), /sample-B/);
  assert.match(await text("#patient-main"), /胸痛/);
  assert.match(await text("#clinic-main"), /chest pain/);
  await click('[data-focus-key="allergy-status-none"]');
  assert.doesNotMatch(await text("#staff-summary"), /sample-/);
  await click("#view-clinic");
  await click('[data-focus-key="question-child_weight_q"]');
  await page.fill("#capture-child-age", "5");
  await page.fill("#capture-child-weight", "44");
  await page.selectOption("#capture-child-unit", "lb");
  await click("#capture-child-save");
  await click("#capture-child-save");
  assert.match(await text("#staff-summary"), /20 kg/);
  const unit = "#capture-child-unit";
  const age = "#capture-child-age";
  const weight = "#capture-child-weight";
  await page.selectOption(unit, "kg");
  assert.equal(await page.inputValue(weight), "20");
  await page.fill(age, "6");
  await page.fill(weight, "55");
  await page.focus(unit);
  await page.selectOption(unit, "lb");
  assert.equal(await page.inputValue(age), "6");
  assert.equal(await page.inputValue(weight), "55");
  await click("#capture-child-save");
  assert.match(await text("#staff-summary"), /24\.9 kg/);
  await page.selectOption(unit, "kg");
  await page.fill(weight, "150");
  await click("#capture-child-save");
  await page.selectOption(unit, "lb");
  assert.equal(await page.inputValue(weight), "330.7");
  await click("#capture-child-save");
  assert.equal(await page.getAttribute(weight, "aria-invalid"), null);
  assert.match(await text("#staff-summary"), /150 kg/);
  await page.fill(weight, "330.8");
  await click("#capture-child-save");
  assert.equal(await page.getAttribute(weight, "aria-invalid"), "true");
  await click('[data-focus-key="capture-not_sure"]');
  assert.equal(await page.getAttribute(weight, "aria-invalid"), null);
  assert.doesNotMatch(await text("#staff-summary"), /20 kg|24\.9 kg|150 kg/);
  await click("#next-patient");
  await click("#next-patient");
  assert.doesNotMatch(await text("#staff-summary"), /chest pain|sample-/);
  await page.reload();
  assert.ok(await page.isHidden("#restored-banner"));
}

async function checkMobileJourney(browser,url) {
  const p=await browser.newPage({viewport:{width:360,height:800},reducedMotion:"reduce",colorScheme:"dark"});
  p.setDefaultTimeout(5000);
  await p.goto(url);
  for(const lang of ["zh","ar","fr","es","vi","en"]){
    await p.click("#patient-lang-buttons [data-lang="+lang+"]");
    const metrics=await p.evaluate(()=>["#patient-lang-buttons","#quick-interpreter","#sticky-bar"].map(id=>document.querySelector(id).getBoundingClientRect().toJSON()));
    assert.ok(metrics[1].bottom<=metrics[2].top,lang+" interpreter visible");
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
  }
  await p.click("#builder-more summary");
  const arm='#body-svg [data-area="arm"][x="24"]';
  await p.click(arm);
  assert.match(await p.textContent("#clinic-detail"),/Patient’s right/);
  await p.click('[data-focus-key="body-view-back"]');
  await p.click(arm);
  assert.match(await p.textContent("#clinic-detail"),/Patient’s left/);
  await p.click('[data-focus-key="body-side-both"]');
  assert.match(await p.textContent("#clinic-detail"),/Both sides/);
  await p.locator('#body-svg [data-area="back"]').first().click();
  assert.match(await p.textContent("#clinic-detail"),/back/);
  await p.click('[data-focus-key="patient-pain-buttons-0"]');
  assert.equal(await p.textContent("#pain-out"),"0");
  await p.click('[data-focus-key="patient-pain-buttons-10"]');
  assert.equal(await p.inputValue("#pain"),"10");
  await p.click("#easy-mode"); await p.click("#sunlight-quick");
  await p.click("#quick-interpreter");
  assert.match(await p.textContent("#staff-main"),/translator|interpreter/i);
  await p.close();
  console.log("PASS mobile language entry, interpreter, body map and pain");
}
async function checkLanguages(page) {
  const count = await page.evaluate(() => {
    const codes = ["ar", "en", "es", "fr", "vi", "zh"];
    const dir = code => code === "ar" ? "rtl" : "ltr";
    let n = 0;
    for (const patient of codes) {
      document.querySelector('[data-lang="' + patient + '"]').click();
      for (const clinic of codes) {
        const select = document.querySelector("#clinic-lang");
        select.value = clinic;
        select.dispatchEvent(new Event("change"));
        if (document.documentElement.dir !== dir(patient) ||
            document.querySelector(".clinic-side").dir !== dir(clinic) ||
            document.querySelector(".patient-side").hidden !== (clinic === patient) ||
            !document.querySelector("#clinic-main").textContent.trim()) {
          throw Error("Incorrect card for " + patient + "/" + clinic);
        }
        n++;
      }
    }
    return n;
  });
  assert.equal(count, 36);
}

async function checkOffline(page) {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  assert.ok(await page.evaluate(async () => !!await caches.match(VOICE_INDEX, { cacheName: CACHE_VERSION })));
  const range = header => page.evaluate(async value => {
    const res = await fetch("audio/en-v49.mp3", { headers: { Range: value } });
    return [res.status, (await res.blob()).size];
  }, header);
  assert.deepEqual(await range("bytes=10-35"), [206, 26]);
  const cachedVoice = await page.evaluate(async () => {
    const deadline=Date.now()+5000;
    do {
      await refreshVoiceReadiness("en");
      if(audioReady.en)return true;
      await new Promise(resolve=>setTimeout(resolve,100));
    } while(Date.now()<deadline);
    return false;
  });
  assert.equal(cachedVoice,true,"English audio is fully verified before testing offline use");
  // A host fallback page is not a downloaded voice, even with HTTP 200.
  await page.evaluate(async()=>{
    const c=await caches.open(AUDIO_CACHE);
    await c.put(new URL("audio/vi-v49.mp3",document.baseURI),new Response("<html>fallback</html>"));
    await refreshVoiceReadiness();
  });
  assert.equal(await page.evaluate(()=>audioReady.vi),false);
  await page.evaluate(async()=>{
    const r=await fetch("audio/vi-v49.mp3",{headers:{Range:"bytes=5-19"}});
    if(r.status!==206)throw Error("invalid voice did not recover");
    await downloadVoice("es");await refreshVoiceReadiness();
  });
  assert.equal(await page.evaluate(()=>audioReady.es),true);
  await page.context().setOffline(true);
  await page.reload();
  assert.equal(await page.locator("#symptom-grid button").count(), 8);
  await page.evaluate(()=>refreshVoiceReadiness());
  assert.equal(await page.evaluate(()=>audioReady.es),true);
  assert.equal(await page.evaluate(async()=>{await refreshShellStatus();return shellReady;}),true);
  assert.equal(await page.getAttribute('[data-download-language="es"]',"disabled"),"");
  assert.equal(await page.evaluate(async()=>{
    const r=await fetch("audio/es-v49.mp3",{headers:{Range:"bytes=0-15"}});return r.status;
  }),206);
  assert.deepEqual(await range("bytes=-10"), [206, 10]);
  assert.deepEqual(await range("bytes=10000000-"), [416, 0]);
  await page.context().setOffline(false);
}

async function checkRecovery(page, url) {
  await page.goto(url);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("bridgewords.recent", JSON.stringify({ symptom: "fever", allergyText: "old" }));
    localStorage.setItem("bridgewords.allergies", "latest");
  });
  await page.reload();
  assert.equal(await page.textContent("#clinic-notes"), "");
  await page.click("#restored-continue");
  assert.match(await page.textContent("#clinic-notes"), /latest/);
  await page.reload();
  await page.click("#notes-panel summary");
  await page.click("#clear-notes");
  await page.click("#clear-notes");
  await page.reload();
  await page.click("#restored-continue");
  assert.equal(await page.textContent("#clinic-notes"), "");
  assert.match(await page.textContent("#clinic-main"), /fever/);

  // Hold an import until after the next patient arrives.
  await page.evaluate(() => {
    File.prototype.text = () => new Promise(resolve => { window.finishImport = resolve; });
  });
  await page.setInputFiles("#import-profile", {
    name: "test.json", mimeType: "application/json", buffer: Buffer.from("{}")
  });
  await page.click("#view-clinic");
  await page.click("#next-patient");
  await page.click("#next-patient");
  await page.evaluate(() => window.finishImport(JSON.stringify({
    type: "bridgewords-profile", version: 1, allergies: "late"
  })));
  assert.equal(await page.textContent("#clinic-notes"), "");

  await page.clock.install();
  await page.click("#kiosk-mode");
  await page.click("#view-patient");
  await page.click('[data-focus-key="symptom-fever"]');
  await page.click("#view-clinic");
  // Wait for the view switch's scroll events (each restarts the idle timer)
  // before advancing the clock. A late scroll would dismiss the warning.
  await page.evaluate(() => new Promise(resolve => {
    let last = window.scrollY, frames = 0;
    function check() {
      frames = last === window.scrollY ? frames + 1 : 0;
      last = window.scrollY;
      if (frames >= 4) resolve();
      else requestAnimationFrame(check);
    }
    requestAnimationFrame(check);
  }));
  assert.equal(await page.getAttribute("#kiosk-mode", "aria-pressed"), "true");
  await page.keyboard.press("Shift");
  await page.clock.fastForward(151000);
  assert.ok(await page.isVisible("#kiosk-warning"));
  await page.clock.fastForward(30000);
  assert.ok(await page.isHidden("#kiosk-warning"));
  assert.doesNotMatch(await page.textContent("#staff-summary"), /fever/);
  assert.equal(await page.evaluate(() => localStorage.getItem("bridgewords.recent")), null);
}

async function checkSpeechFallback(page, url) {
  await page.goto(url);
  await page.clock.install();
  await page.evaluate(async () => {
    await loadAudioManifest();
    window.utterances = [];
    window.voices = [{ lang: "en-US", localService: true }];
    window.mockSynth = {
      getVoices: () => voices,
      speak: utterance => { utterances.push(utterance); mockSynth.speaking = true; utterance.onstart(); },
      cancel: () => { mockSynth.speaking = false; }
    };
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    Object.defineProperty(window, "speechSynthesis", { value: mockSynth });
    window.playClip = (sources, clip, rate, token, done) => done(false);
    window.endUtterance = () => {
      mockSynth.speaking = false;
      utterances.at(-1).onend();
    };
    speakSegments([STR.en.questions.when, STR.en.questions.where], "en");
  });
  const snapshot = () => page.evaluate(() => [
    utterances.map(u => u.lang), document.querySelector("#speech-toast").hidden
  ]);
  assert.deepEqual(await snapshot(), [["en-US"], true]);
  await page.clock.fastForward(6000);
  // The watchdog must wait while the phone is still speaking.
  assert.deepEqual(await snapshot(), [["en-US"], true]);
  await page.evaluate(() => endUtterance());
  assert.deepEqual(await snapshot(), [["en-US", "en-US"], true]);
  await page.evaluate(() => endUtterance());
  assert.deepEqual(await snapshot(), [["en-US", "en-US"], true]);
  const visibility = await page.evaluate(() => {
    speakSegments([STR.en.questions.when, STR.en.questions.where], "en");
    const lateEnd = utterances.at(-1).onend;
    window.dispatchEvent(new Event("blur"));
    document.dispatchEvent(new Event("visibilitychange"));
    const stayedActive = speechSession.active && mockSynth.speaking;
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
    lateEnd();
    return [stayedActive, speechSession.active, mockSynth.speaking, utterances.length];
  });
  assert.deepEqual(visibility, [true, false, false, 3]);
  // Reject an unrelated default instead of silently using Chinese for Spanish.
  await page.evaluate(() => {
    utterances.length = 0;
    voices = [{ lang: "zh-CN", default: true, localService: true }];
    speak("Prueba personalizada sin grabación", "es");
  });
  assert.deepEqual(await snapshot(), [[], true]);
  // Android voice discovery can be delayed until after the first tap.
  await page.evaluate(() => { voices = []; speak("Prueba personalizada", "es"); });
  assert.deepEqual(await snapshot(), [[], true]);
  await page.clock.fastForward(800);
  assert.deepEqual(await snapshot(), [[], true]);
  await page.evaluate(() => { voices = []; speak("Prueba personalizada", "es"); });
  await page.clock.fastForward(350);
  await page.evaluate(() => { voices = [{ lang: "es-ES", localService: true }]; });
  await page.clock.fastForward(450);
  assert.deepEqual(await snapshot(), [["es-ES"], true]);
  await page.evaluate(() => endUtterance());
  // A stale callback after changing language must never advance the old queue.
  await page.evaluate(() => {
    utterances.length = 0;
    speakSegments(["Prueba uno", "Prueba dos"], "es");
    const staleEnd = utterances[0].onend;
    state.clinicLang = state.clinicLang === "es" ? "en" : "es";
    renderAll();
    staleEnd();
  });
  assert.deepEqual(await snapshot(), [["es-ES"], true]);
  assert.equal(await page.evaluate(() => mockSynth.speaking), false);
  // Unknown tags and a different Chinese spoken language are unsafe.
  await page.evaluate(()=>{utterances.length=0; voices=[{lang:"",name:"English US",localService:true}];speak("Extra text", "en");});
  assert.deepEqual(await snapshot(),[[],true]);
  await page.evaluate(()=>{voices=[{lang:"yue-HK",localService:true}];speak("自定义文字", "zh");});
  assert.deepEqual(await snapshot(),[[],true]);
  // Typed patient notes must never be passed to a remote speech engine.
  await page.evaluate(()=>{state.allergyText="private-alpha";voices=[{lang:"en-US",localService:false}];speak(state.allergyText,"en");});
  assert.deepEqual(await snapshot(),[[],true]);
  await page.evaluate(()=>{voices=[{lang:"en-US",localService:true}];speak(state.allergyText,"en");});
  assert.deepEqual(await snapshot(),[["en-US"],true]);
  await page.evaluate(()=>endUtterance());
  // Failed private text stays visible after the whole remaining clip finishes.
  await page.evaluate(()=>{
    voices=[];
    window.playClip=(sources,clip,rate,token,done)=>{window.finishClip=done;};
    speakSegments([state.allergyText,STR.en.help],"en");
  });
  await page.clock.fastForward(800);
  assert.equal(await page.evaluate(()=>speechSession.active),true);
  assert.ok(await page.isHidden("#speech-toast"));
  assert.equal(await page.locator("#speech-player .speech-unspoken details").count(),0);
  await page.evaluate(()=>finishClip(true));
  assert.equal(await page.evaluate(()=>speechSession.active),false);
  assert.match(await page.textContent("#speech-player .speech-unspoken details"),/private-alpha/);
  assert.equal(await page.locator("#speech-player .speech-unspoken details").evaluate(el=>el.open),false);
  assert.equal(await page.textContent("#speech-player strong"),await page.evaluate(()=>STR[state.patientLang].staffVoiceSkipped));
  assert.ok(await page.isHidden("#speech-toast"));
  // The urgent phrase goes first. Its failure must not suppress the
  // caregiver identity clip. Only the failed emergency can auto-expand.
  const expected = await page.evaluate(()=>{
    Object.assign(state, {allergyText:"private-alpha", patientLang:"zh", clinicLang:"en", who:"child", emergency:"cant_breathe"});
    voices=[{lang:"en-US",localService:true}];
    utterances.length=0;
    // Simulate a missing emergency recording even if a future pack adds it.
    window.finishClip = null;
    window.recordedAfterEmergency = [];
    window.playClip = (sources,clip,rate,token,done)=>{
      if (!window.finishClip) window.finishClip = done;
      else { recordedAfterEmergency.push(clip); done(true); }
    };
    renderAll();
    showToStaff();
    document.querySelector("#staff-speak").click();
    return {
      warning:STR.zh.voiceSkipped, clinicWarning:STR.en.voiceSkipped,
      urgent:STR.en.patientBreath, emergencyButton:STR.zh.patientBreath
    };
  });
  assert.match(await page.textContent('[data-focus-key="emergency-inline-grid-cant_breathe"]'),/无法呼吸/);
  assert.deepEqual(await snapshot(),[[],true]);
  await page.evaluate(()=>finishClip(false));
  assert.deepEqual(await snapshot(),[["en-US"],true]);
  assert.equal(await page.evaluate(()=>utterances[0].text),expected.urgent);
  await page.evaluate(()=>{
    mockSynth.speaking=false;
    utterances[0].onerror({error:"language-unavailable"});
  });
  assert.ok(await page.evaluate(()=>recordedAfterEmergency.includes(
    audioManifest.en.clips[normalizeSpeechText(STR.en.whoPhrases.child)])));
  assert.match(await page.evaluate(()=>utterances[1].text),/private-alpha/);
  assert.equal(await page.locator("#staff-speech-player details").count(),0);
  await page.evaluate(()=>{
    mockSynth.speaking=false;
    utterances[1].onerror({error:"language-unavailable"});
  });
  await page.clock.fastForward(6000);
  const player = page.locator("#staff-speech-player");
  assert.equal(await page.evaluate(()=>speechSession.active),false);
  assert.equal(await page.evaluate(()=>speechSession.status),expected.warning);
  assert.equal(await player.locator("strong [lang=zh-CN]").textContent(),await page.evaluate(()=>STR.zh.staffVoiceSkipped));
  assert.equal(await player.locator("strong [lang=en]").textContent(),await page.evaluate(()=>STR.en.staffVoiceSkipped));
  const unread = page.locator("#staff-unspoken");
  assert.equal(await unread.locator("p [lang=zh-CN]").first().textContent(),expected.warning);
  assert.equal(await unread.locator("p [lang=en]").first().textContent(),expected.clinicWarning);
  const urgent = unread.locator("details[open] p");
  const privateNote = unread.locator("details:not([open]) p");
  assert.ok(await urgent.isVisible());
  assert.equal(await urgent.textContent(),expected.urgent);
  assert.equal(await urgent.getAttribute("lang"),"en");
  assert.match(await privateNote.textContent(),/private-alpha/);
  assert.ok(await privateNote.isHidden());
  assert.ok(await page.isHidden("#speech-toast"));

  // Leave the staff screen to edit the card. Neither the skipped text
  // nor late callbacks from the previous card should survive an edit.
  await page.evaluate(()=>hideStaff());
  assert.ok(await unread.isHidden());
  assert.equal(await unread.locator("details").count(),0);
  assert.ok(await page.isHidden("#speech-player"));
  assert.equal(await page.locator(".speech-player details").count(),0);
  await page.evaluate(()=>{state.allergyText="private-beta";renderAll();});
  const cleared = async () => {
    assert.deepEqual(await page.evaluate(()=>[speechSession.active,speechSession.status,speechSession.skipped]),[false,"",[]]);
    assert.equal(await page.locator(".speech-player details").count(),0);
    assert.ok(await page.isHidden("#speech-player"));
    assert.ok(await page.isHidden("#speech-toast"));
  };
  await cleared();
  await page.evaluate(()=>{
    window.finishClip=null;
    utterances.length=0;
    document.querySelector("#sticky-speak").click();
    renderAll(); // A harmless re-render should not cancel playback.
  });
  assert.equal(await page.evaluate(()=>speechSession.active),true);
  await page.evaluate(()=>{state.allergyText="";renderAll();});
  await cleared();
  await page.evaluate(()=>finishClip(true));
  assert.deepEqual(await snapshot(),[[],true]);
  await cleared();
  console.log("PASS speech fallback, language match, watchdog, delayed voices and cancellation");
}
async function checkMobileAudio(browser, url) {
  const page = await browser.newPage({
    ...engines.devices["Pixel 5"], locale: "zh-CN", reducedMotion: "reduce"
  });
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  page.setDefaultTimeout(14000);
  await page.goto(url);
  await page.waitForFunction(() => navigator.serviceWorker.controller && audioManifest);
  for (const width of [320, 393]) {
    await page.setViewportSize({ width, height: 800 });
    await checkLanguages(page);
    const overflow = await page.evaluate(() => {
      const clipped = [];
      for (const patient of Object.keys(STR)) for (const clinic of Object.keys(STR)) {
        state.patientLang = patient;
        state.clinicLang = clinic;
        renderAll();
        const buttons = [...document.querySelectorAll(".sticky-actions button, .sticky-speak small")];
        if (buttons.some(b => b.scrollWidth > b.clientWidth + 1) ||
            document.documentElement.scrollWidth > innerWidth) clipped.push(patient + "/" + clinic);
      }
      return clipped;
    });
    assert.deepEqual(overflow, []);
  }
  await page.evaluate(() => {
    window.played = [];
    window.warnings = [];
    const status = showSpeechStatus;
    window.showSpeechStatus = msg => {
      if (msg) warnings.push(msg);
      status(msg);
    };
    // Observe the real media element after the player's seek guard.
    const play = playClip;
    window.playClip = (sources, clip, rate, token, done, continuous) => {
      const record = {};
      played.push(record);
      // WebKit may emit a muted `playing` event while the initial seek is
      // still pending.  That event only proves that the element started
      // buffering, so keep observing until playback is audible and settled
      // at the requested clip position.
      let captureTimer = null;
      const capture = () => {
        if (spriteAudio.muted || spriteAudio.seeking || spriteAudio.paused) return;
        Object.assign(record, {
          url: spriteAudio.currentSrc, start: spriteAudio.currentTime,
          rate: spriteAudio.playbackRate, muted: spriteAudio.muted
        });
        if (captureTimer) clearInterval(captureTimer);
        captureTimer = null;
        spriteAudio.removeEventListener("playing", onPlaying);
      };
      const onPlaying = () => {
        // The production seek guard may invoke its playing handler directly
        // from `seeked`, so also poll the post-handler state below.
        capture();
      };
      play(sources, clip, rate, token, (ok, src, unavailable, started) => {
        record.ok = ok;
        record.end = spriteAudio.currentTime;
        if (captureTimer) clearInterval(captureTimer);
        spriteAudio.removeEventListener("playing", onPlaying);
        done(ok, src, unavailable, started);
      }, continuous);
      if (record.ok === undefined) {
        spriteAudio.addEventListener("playing", onPlaying);
        captureTimer = setInterval(capture, 20);
      }
    };
  });
  await page.waitForTimeout(700); // The preceding matrix clicked this same language inside the tremor window.
  await page.locator('#patient-lang-buttons [data-lang='+"zh"+']').click();
  const tap = selector => page.locator(selector).tap();
  const verify = async (selector, lang, kind = "card") => {
    const expected = await page.evaluate(({ lang, kind }) => {
      played.length = 0;
      const dict = STR[lang];
      const texts = kind === "question" ? [dict.questions[state.question]] :
        kind === "urgent" ? [dict.patientBreath, dict.whoPhrases.child] :
        kind === "request" ? [COMMUNICATION_COPY[lang].interpreter] : [dict.noSymptom, dict.help];
      const info = audioManifest[lang];
      return { name: LANG_META[lang].name, file: info.file,
        clips: texts.map(t => info.clips[t] || info.clips[normalizeSpeechText(t)]) };
    }, { lang, kind });
    if (kind === "request") assert.ok((await page.textContent(selector)).includes(expected.name));
    else assert.equal(await page.textContent(selector + " .speech-language"), expected.name);
    await tap(selector);
    await page.waitForFunction(n => warnings.length || played.some(p => p.ok === false) ||
      (played.length === n && played.every(p => p.ok)), expected.clips.length);
    const results = await page.evaluate(() => ({ played, warnings }));
    assert.deepEqual(results.warnings, []);
    assert.deepEqual(await page.evaluate(() => [speechSession.active, speechSession.skipped]), [false, []]);
    assert.equal(results.played.length, expected.clips.length);
    for (const [i, p] of results.played.entries()) {
      const [start, duration] = expected.clips[i];
      assert.ok(p.ok && !p.muted, JSON.stringify(p));
      assert.equal(p.url, url + "audio/" + expected.file);
      assert.equal(p.rate, selector === "#speak-slow" ? 0.75 : 1);
      assert.ok(Math.abs(p.start - start) < 0.20 && Math.abs(p.end - start - duration) < 0.20,
        JSON.stringify({ p, start, duration }));
    }
    console.log("PASS mobile MP3", selector, lang, results.played.length);
  };
  for (const lang of ["es", "ar", "vi", "fr", "en", "zh"]) {
    await page.selectOption("#clinic-lang", lang);
    await verify("#sticky-speak", lang);
  }
  await page.selectOption("#clinic-lang", "en");
  await tap("#speak");
  await page.waitForFunction(() => !spriteAudio.muted && !spriteAudio.paused);
  // The live playback controls work while an actual MP3 is playing.
  await tap("#sticky-speak");
  assert.ok(await page.evaluate(()=>spriteAudio.paused && speechSession.paused));
  const pausedAt=await page.evaluate(()=>spriteAudio.currentTime);
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>spriteAudio.currentTime),pausedAt);
  await tap("#sticky-speak");
  await page.waitForFunction(()=>!spriteAudio.paused && !speechSession.paused);
  await tap("#speech-player .speech-controls button:last-child");
  assert.ok(await page.evaluate(()=>spriteAudio.paused && !speechSession.active));
  await tap("#speak");
  await page.waitForFunction(()=>!spriteAudio.muted && !spriteAudio.paused);
  await page.selectOption("#clinic-lang", "es");
  assert.ok(await page.evaluate(() => spriteAudio.paused && spriteAudio.muted));
  await tap("#card-more-fold summary");
  await verify("#speak-slow", "es");
  await tap("#view-clinic");
  await verify("#speak-question", "zh", "question");
  await tap("#view-patient");
  await tap("#builder-more > summary");
  await tap('#person-entry > summary');
  await tap('[data-focus-key="who-chips-child"]');
  if(await page.locator('#role-change-review').isVisible())await tap('#role-change-new');
  await tap('[data-focus-key="emergency-grid-cant_breathe"]');
  await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
  // Previously played Spanish clips must also work without the network.
  await page.context().setOffline(true);
  await verify("#staff-speak", "es", "urgent");
  if(!await page.locator('#staff-support').evaluate(el=>el.open))await tap('#staff-support>summary');
  await tap('#staff-communication [data-request="interpreter"]');
  await verify("#staff-communication .communication-play", "es", "request");
  await page.context().setOffline(false);
  assert.deepEqual(errors, []);
  await page.close();
}

async function checkDisplay(page) {
  await page.click("#saved-wallet-fold summary");
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => document.body.classList.add("print-wallet"));
  assert.ok(await page.isVisible("#wallet-card"));
  assert.ok(await page.isHidden("#card"));
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.click("#give-phone");
  await page.waitForFunction(() => !document.querySelector("#staff-overlay").classList.contains("guarding"));
  await page.evaluate(() => showPrivacy());
  assert.ok(await page.evaluate(() => !!document.elementFromPoint(40, 40).closest("#privacy-overlay")));
  await page.click("#privacy-reveal");
  const exit = page.locator("#staff-exit");
  await exit.scrollIntoViewIfNeeded();
  const box = await exit.boundingBox();
  await page.mouse.move(box.x + 12, box.y + 12);
  await page.mouse.down();
  assert.ok(await exit.evaluate(el => el.classList.contains("holding")));
  await page.mouse.move(box.x + box.width + 40, box.y + box.height + 40);
  assert.equal(await exit.evaluate(el => el.classList.contains("holding")), false);
  await page.mouse.up();
  assert.equal(await exit.evaluate(el => el.classList.contains("holding")), false);
  await exit.focus();
  await page.keyboard.down("Space");
  await page.waitForSelector("#staff-overlay", { state: "hidden" });
  await page.keyboard.up("Space");
}

async function run(engine, url) {
  const browser = await engines[engine].launch(engine === "chromium" ? { args:["--mute-audio"] } : {});
  try {
    const page = await browser.newPage({ locale: "en-US", reducedMotion: "reduce" });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", err => errors.push(err.message));
    page.on("console", msg => {
      if (msg.type() === "error" && msg.text().includes("BridgeWords")) errors.push(msg.text());
    });
    await checkMobileJourney(browser,url);
    await checkSite(page, url);
    if (engine === "chromium") {
      await checkDisplay(page);
      await checkOffline(page);
    }
    await checkLanguages(page);
    await page.goto(pathToFileURL(join(root, "bridgewords.html")).href);
    await checkLanguages(page);
    if (engine === "chromium") {
      await checkMobileAudio(browser, url);
      const fallbackPage = await browser.newPage();
      await checkSpeechFallback(fallbackPage, url);
      await fallbackPage.close();
      await checkRecovery(page, url);
    }
    assert.deepEqual(errors, []);
    console.log("PASS", engine, browser.version(), "hosted and single-file");
  } finally { await browser.close(); }
}

server.listen(0, "127.0.0.1", async () => {
  const targets = process.argv.length > 2 ? process.argv.slice(2) : ["chromium"];
  try {
    for (const name of targets) await run(name, "http://127.0.0.1:" + server.address().port + "/");
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally { server.close(); }
});
