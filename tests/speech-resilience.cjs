const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
const manifest = require("../audio/manifest.json");

function runtime() {
  let time = 0, nextId = 1;
  const timers = new Map();
  const c = vm.createContext({
    console, URL, AbortController,
    Date: class extends Date { static now() { return time; } },
    setTimeout(fn, delay = 0) { const id = nextId++; timers.set(id, { fn, at: time + delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    location: { protocol: "https:", hostname: "test.invalid" }, window: {}
  });
  vm.runInContext(source, c);
  c.showSpeechStatus = message => { c.warning = message; };
  c.renderSpeechPlayer = c.refreshVoiceReadiness = () => {};
  c.tick = ms => {
    const end = time + ms;
    let count = 0;
    for (;;) {
      const entry = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (!entry || entry[1].at > end) break;
      assert.ok(count++ < 10000, "timer loop stalled");
      timers.delete(entry[0]); time = entry[1].at; entry[1].fn();
    }
    time = end;
  };
  c.flush = () => new Promise(resolve => setImmediate(resolve));
  c.useAudio = () => {
    c.document = { baseURI: "https://test.invalid/" };
    c.Audio = class {
      constructor() { this.src = ""; this.muted = true; this.paused = true; this.currentTime = 0; this.playbackRate = 1; this.volume = 1; }
      pause() { this.paused = true; }
      play() { this.paused = false; return Promise.resolve(); }
      load() {}
    };
  };
  c.useSynth = () => {
    c.utterances = [];
    c.SpeechSynthesisUtterance = function(text) { this.text = text; };
    c.window.speechSynthesis = {
      speaking: false, pending: false, paused: false,
      getVoices: () => [{ lang: "en-US", localService: true }],
      speak(utter) { c.utterances.push(utter); this.pending = true; },
      cancel() { this.pending = this.speaking = false; this.cancels = (this.cancels || 0) + 1; }
    };
  };
  return c;
}

test("hung audio index settles and a stale response cannot replace a successful retry", async () => {
  const c = runtime(), resolvers = [];
  c.fetch = () => new Promise(resolve => resolvers.push(resolve));
  let settled = false;
  const first = c.loadAudioManifest().then(() => { settled = true; });
  await c.flush(); c.tick(12000); await c.flush();
  assert.equal(settled, true);
  const second = c.loadAudioManifest(); await c.flush();
  assert.equal(resolvers.length, 2);
  resolvers[1]({ ok: true, json: async () => ({ generation: "new" }) });
  await second;
  resolvers[0]({ ok: true, json: async () => ({ generation: "old" }) });
  await first; await c.flush();
  assert.equal(c.audioManifest.generation, "new");
});

test("emergency audio is attempted before caregiver identity", () => {
  const c = runtime(); c.audioManifest = manifest;
  Object.assign(c.state, { who: "child", emergency: "cant_breathe" });
  const called = [];
  c.playClip = (sources, clip, rate, token, done) => { called.push(clip); done(true, sources[0]); };
  c.speakSegments(c.buildMessage("en").speakParts, "en");
  assert.deepEqual(called[0], manifest.en.clips[c.normalizeSpeechText(c.STR.en.patientBreath)]);
  assert.ok(called.length >= 2);
});

test("one failed clip does not suppress the remaining recording", () => {
  const c = runtime(); c.audioManifest = manifest; const calls = [];
  c.playClip = (sources, clip, rate, token, done) => { calls.push(clip); done(calls.length > 1, sources[0]); };
  c.speakSegments([c.STR.en.questions.when, c.STR.en.questions.where], "en"); c.tick(800);
  assert.equal(calls.length, 2);
  assert.equal(c.speechSession.skipped.length, 1);
  assert.equal(c.speechSession.active, false);
});

test("Android network error before the next clip reloads once and keeps the rest of the card", async () => {
  const c = runtime(); c.useAudio(); c.audioManifest = manifest;
  const a = c.spriteAudio = new c.Audio();
  Object.assign(a, { readyState:4, seeking:false });
  const parts = ["when", "where", "allergy"].map(key => c.STR.ar.questions[key]);
  const clips = parts.map(text => manifest.ar.clips[c.normalizeSpeechText(text)]);
  c.speakSegments(parts, "ar");
  await c.flush();
  a.currentTime = clips[0][0] + clips[0][1]; c.tick(200);
  a.readyState = 1; a.error = { code:2 }; a.onerror();
  assert.equal(a.muted, true);
  assert.equal(typeof a.oncanplay, "function");
  a.readyState = 4; a.error = null; a.oncanplay();
  for (const [start, duration] of clips.slice(1)) {
    await c.flush();
    assert.ok(Math.abs(a.currentTime - start) < 0.1);
    assert.equal(a.muted, false);
    a.currentTime = start + duration; c.tick(200);
  }
  assert.equal(c.speechSession.active, false);
  assert.equal(c.speechSession.skipped.length, 0);
});

test("an interrupted audible phrase is reported once, never repeated by device speech", async () => {
  const c=runtime(); c.useAudio(); c.useSynth(); c.audioManifest=manifest;
  const a=c.spriteAudio=new c.Audio();
  a.readyState=4;
  const q=c.STR.en.questions;
  c.speakSegments([q.when,q.where],"en");
  await c.flush();
  assert.equal(a.muted,false);
  const failed=a.onerror;
  a.currentTime+=0.4; a.error={code:2}; a.readyState=1; failed();
  assert.equal(c.utterances.length,0);
  a.error=null; a.readyState=4; a.oncanplay(); await c.flush();
  failed();
  const [start,duration]=manifest.en.clips[c.normalizeSpeechText(q.where)];
  assert.ok(Math.abs(a.currentTime-start)<0.1);
  assert.equal(a.muted,false);
  a.currentTime=start+duration; c.tick(250);
  assert.equal(c.speechSession.active,false);
  assert.equal(c.speechSession.skipped.length,1);
  assert.equal(c.speechSession.skipped[0].text,q.when);
});

test("the verified recovery copy is reused for the rest of one card and released", async () => {
  const c=runtime(); c.useAudio(); c.audioManifest=manifest;
  const info=manifest.en, requests=[], revoked=[];
  c.URL=class extends URL {
    static createObjectURL(blob) { assert.equal(blob.size, info.bytes); return "blob:recovered"; }
    static revokeObjectURL(url) { revoked.push(url); }
  };
  c.fetch=async src=>{
    requests.push(src);
    return { status:200, headers:{get:()=>info.sha256}, blob:async()=>({size:info.bytes}) };
  };
  const a=c.spriteAudio=new c.Audio(); a.readyState=1;
  const texts=[c.STR.en.questions.when,c.STR.en.questions.where];
  c.speakSegments(texts,"en");
  a.error={code:2}; a.onerror(); await c.flush();
  assert.equal(a.src,"blob:recovered");
  a.error=null; a.readyState=4; a.oncanplay();
  for(const text of texts){
    await c.flush();
    const [start,duration]=info.clips[c.normalizeSpeechText(text)];
    assert.equal(a.src,"blob:recovered");
    assert.ok(Math.abs(a.currentTime-start)<0.1);
    assert.equal(a.muted,false);
    a.currentTime=start+duration; c.tick(250);
  }
  assert.equal(c.speechSession.active,false);
  assert.deepEqual(requests,["audio/"+info.file]);
  assert.deepEqual(revoked,["blob:recovered"]);
});

test("stopping during Android recovery prevents a delayed replay", async () => {
  const c=runtime(); c.useAudio(); c.audioManifest=manifest;
  let resolve;
  c.fetch=()=>new Promise(r=>{resolve=r;});
  const a=c.spriteAudio=new c.Audio(); a.readyState=1;
  c.speakSegments([c.STR.en.help],"en");
  a.error={code:2}; a.onerror();
  assert.equal(typeof c.speechSession.cancelCopy,"function");
  c.stopSpeech();
  resolve(null); await c.flush(); c.tick(30000);
  assert.equal(c.speechSession.active,false);
  assert.equal(a.paused,true);
  assert.equal(a.muted,true);
});

test("first start near the recording end remains muted and cannot succeed", () => {
  const c = runtime(); c.useAudio(); const results = [];
  c.playClip(["audio/test.mp3"], [10, 3], 1, c.speakToken, ok => results.push(ok));
  for (let n = 0; n < 3; n++) {
    c.spriteAudio.currentTime = 12.99; c.spriteAudio.onplaying();
    assert.equal(c.spriteAudio.muted, true);
  }
  assert.deepEqual(results, [false]);
});

test("pause and resume in the middle of a clip retain position", () => {
  const c = runtime(); c.useAudio(); const results = [];
  c.playClip(["audio/test.mp3"], [10, 3], 1, c.speakToken, ok => results.push(ok));
  c.spriteAudio.currentTime = 10.05; c.spriteAudio.onplaying();
  assert.equal(c.spriteAudio.muted, false);
  c.spriteAudio.currentTime = 11.4; c.speechSession.paused = true; c.tick(9000);
  assert.deepEqual(results, []);
  c.speechSession.paused = false; c.spriteAudio.onplaying();
  assert.equal(c.spriteAudio.currentTime, 11.4); assert.equal(c.spriteAudio.muted, false);
  c.spriteAudio.currentTime = 13.01; c.tick(300); assert.deepEqual(results, [true]);
});

test("a clip retains the complete onset guard and recorded final consonant", () => {
  const c=runtime(); c.useAudio(); const results=[];
  c.playClip(["audio/test.mp3"],[10,3],1,c.speakToken,ok=>results.push(ok));
  assert.equal(c.spriteAudio.currentTime,10,"do not skip the guard before the first syllable");
  c.spriteAudio.onplaying();
  c.spriteAudio.currentTime=12.94; c.tick(200);
  assert.deepEqual(results,[]);
  assert.equal(c.spriteAudio.muted,false);
  c.spriteAudio.currentTime=12.99; c.tick(100);
  assert.deepEqual(results,[]);
  c.spriteAudio.currentTime=13; c.tick(20);
  assert.deepEqual(results,[true]);
});

test("wrong initial seek retries without exposing the wrong phrase", () => {
  const c = runtime(); c.useAudio(); let result;
  c.playClip(["audio/test.mp3"], [10, 3], 1, c.speakToken, ok => { result = ok; });
  c.spriteAudio.currentTime = 11.5; c.spriteAudio.onplaying(); assert.equal(c.spriteAudio.muted, true);
  c.spriteAudio.onloadedmetadata(); c.spriteAudio.onplaying(); assert.equal(c.spriteAudio.muted, false);
  c.spriteAudio.currentTime = 13; c.tick(300); assert.equal(result, true);
});

test("a new sprite primes synchronously, seeks only at canplay and stays muted until seeked", () => {
  const c=runtime(); c.useAudio();
  const a=c.spriteAudio=new c.Audio(), played=[], results=[];
  Object.assign(a,{ oncanplay:null, readyState:0, seeking:false,
    play(){ played.push([this.currentTime,this.muted]); this.paused=false; return Promise.resolve(); } });
  c.playClip(["audio/ar.mp3"],[714.888,3.599],1,c.speakToken,ok=>results.push(ok));
  assert.deepEqual(played,[[0,true]]);
  if (a.onloadedmetadata) a.onloadedmetadata();
  a.onplaying();
  assert.equal(a.currentTime,0);
  assert.equal(a.muted,true);
  assert.notEqual(c.speechSession.ready,true,'priming does not announce audible playback');
  a.readyState=4; a.seeking=true; a.oncanplay();
  assert.equal(a.currentTime,714.888); // retain the complete leading guard
  assert.equal(a.oncanplay,null);
  a.onplaying();
  assert.equal(a.muted,true);
  a.seeking=false; a.onseeked();
  assert.equal(a.muted,false);
  assert.equal(c.speechSession.ready,true,'verified unmuted playback leaves the preparing state');
  a.currentTime=718.49; c.tick(300);
  assert.deepEqual(results,[true]);
});

test("a source can become ready while paused and stopped callbacks cannot revive it", () => {
  const c=runtime(); c.useAudio(); const a=c.spriteAudio=new c.Audio();
  Object.assign(a,{oncanplay:null,readyState:0,seeking:false});
  const results=[];
  c.playClip(["audio/en.mp3"],[24,2],1,c.speakToken,ok=>results.push(ok));
  const ready=a.oncanplay;
  c.speechSession.paused=true; a.pause(); a.readyState=4; ready();
  assert.equal(a.currentTime,24); assert.equal(a.paused,true); assert.equal(a.muted,true);
  c.speechSession.paused=false; a.play(); a.seeking=true; a.onplaying();
  const seeked=a.onseeked;
  c.stopSpeech();
  assert.equal(a.oncanplay,null); assert.equal(a.onseeked,null);
  a.seeking=false; ready(); seeked(); c.tick(20000);
  assert.equal(a.muted,true); assert.equal(a.paused,true); assert.deepEqual(results,[]);
});

test("continuous queued clip unmutes on seeked without a new playing event", () => {
  const c=runtime(); c.useAudio(); const a=c.spriteAudio=new c.Audio();
  // Previous queued clip is still playing (continuous handoff): seeking
  // while playing fires seeked but NOT playing on phones, so unmute must
  // not depend on a fresh playing event.
  Object.assign(a,{src:"https://test.invalid/audio/en-v49.mp3",readyState:4,seeking:false,paused:false,currentTime:12.9,muted:false});
  const results=[];
  c.playClip(["audio/en-v49.mp3"],[20,2],0.65,c.speakToken,ok=>results.push(ok),true);
  assert.equal(a.currentTime,20); assert.equal(a.muted,true); assert.equal(a.playbackRate,0.75);
  a.onseeked();
  assert.equal(a.muted,false);
  a.currentTime=22; c.tick(300); assert.deepEqual(results,[true]);
});

test("continuous queued clip unmutes via poll if seeked is dropped", () => {
  const c=runtime(); c.useAudio(); const a=c.spriteAudio=new c.Audio();
  Object.assign(a,{src:"https://test.invalid/audio/en-v49.mp3",readyState:4,seeking:false,paused:false,currentTime:12.9,muted:false});
  const results=[];
  c.playClip(["audio/en-v49.mp3"],[20,2],1,c.speakToken,ok=>results.push(ok),true);
  assert.equal(a.muted,true);
  c.tick(120);
  assert.equal(a.muted,false);
  a.currentTime=22; c.tick(300); assert.deepEqual(results,[true]);
});

test("permanent pending synthesis is canceled and reported as unspoken", () => {
  const c = runtime(); c.useSynth(); const results = [];
  c.speakDevice("An extra sentence", "en", 1, ok => results.push(ok));
  c.tick(30000);
  assert.deepEqual(results, [false]); assert.equal(c.window.speechSynthesis.pending, false);
});

test("active system speech is not cut off by the startup timeout", () => {
  const c = runtime(); c.useSynth(); const results = [];
  c.speakDevice("A longer sentence", "en", 1, ok => results.push(ok));
  const synth = c.window.speechSynthesis;
  synth.speaking = true; c.utterances[0].onstart();
  c.tick(120000); assert.deepEqual(results, []); assert.equal(synth.cancels || 0, 0);
  synth.pending = synth.speaking = false; c.utterances[0].onend(); assert.deepEqual(results, [true]);
});

test("intentional pause does not consume the pending startup deadline", () => {
  const c = runtime(); c.useSynth(); const results = [];
  c.speakDevice("An extra sentence", "en", 1, ok => results.push(ok));
  c.speechSession.paused = true; c.tick(120000); assert.deepEqual(results, []);
  c.speechSession.paused = false; c.tick(5000); assert.deepEqual(results, []);
  c.tick(10000); assert.deepEqual(results, [false]);
});

test("canceled pending callbacks cannot advance an old queue", () => {
  const c = runtime(); c.useSynth(); const results = [];
  c.speakDevice("An extra sentence", "en", 1, ok => results.push(ok));
  const stale = c.utterances[0].onend;
  c.stopSpeech(); stale(); c.tick(30000); assert.deepEqual(results, []);
});

test("stopping a hung index load lets the next tap request it again immediately", async () => {
  const c = runtime(); let requests = 0;
  c.fetch = () => { requests++; return new Promise(() => {}); };
  c.speak("Extra text", "en"); await c.flush();
  assert.equal(requests, 1);
  c.stopSpeech(); c.speak("Extra text", "en"); await c.flush();
  assert.equal(requests, 2);
  assert.equal(c.speechSession.active, true);
});

test("hidden pages stop sprite playback while visible lifecycle events retain it", () => {
  const c = runtime(); c.useAudio();
  c.speechSession.active = true;
  c.playClip(["audio/test.mp3"], [10, 3], 1, c.speakToken, () => {});
  c.spriteAudio.onplaying();
  c.document.hidden = false; c.handleSpeechVisibility();
  assert.equal(c.speechSession.active, true); assert.equal(c.spriteAudio.paused, false);
  c.document.hidden = true; c.handleSpeechVisibility();
  assert.equal(c.speechSession.active, false); assert.equal(c.spriteAudio.paused, true); assert.equal(c.spriteAudio.muted, true);
  assert.equal(c.spriteAudio.onplaying, null);
});

test("timing out one pending device utterance still permits a later recording", () => {
  const c = runtime(); c.useSynth(); c.audioManifest = manifest;
  const clips = [];
  c.playClip = (sources, clip, rate, token, done) => { clips.push(clip); done(true, sources[0]); };
  c.speakSegments(["Synthetic extra text", "Second unrecorded item", c.STR.en.help], "en");
  c.tick(30000);
  assert.equal(c.utterances.length, 1); assert.equal(clips.length, 1);
  assert.equal(c.speechSession.skipped.length, 2); assert.equal(c.speechSession.active, false);
});

test("a failed family attribution prevents the following first-person scene audio", () => {
  const c = runtime();
  const prefix = c.normalizeSpeechText(c.STR.en.familyWords);
  c.audioManifest = { ...manifest, en: { ...manifest.en, clips: { ...manifest.en.clips, [prefix]: [9000, 1] } } };
  Object.assign(c.state, { who: "child", scenario: "afraid" });
  const played = [];
  c.playClip = (sources, clip, rate, token, done) => {
    played.push(clip); done(clip !== c.audioManifest.en.clips[prefix], sources[0]);
  };
  c.speakSegments(c.buildMessage("en").speakParts, "en");
  const scene = manifest.en.clips[c.normalizeSpeechText(c.STR.en.scenarioPhrases.afraid)];
  assert.equal(played.includes(scene), false);
  assert.ok(c.speechSession.skipped.some(item => item.text.includes("I am afraid")));
  assert.equal(c.speechSession.active, false);
});

test("a successful family attribution allows the scene after an identity clip fails", () => {
  const c = runtime();
  const prefix = c.normalizeSpeechText(c.STR.en.familyWords);
  c.audioManifest = { ...manifest, en: { ...manifest.en, clips: { ...manifest.en.clips, [prefix]: [9000, 1] } } };
  Object.assign(c.state, { who: "child", scenario: "afraid" });
  const identity = manifest.en.clips[c.normalizeSpeechText(c.STR.en.whoPhrases.child)], played = [];
  c.playClip = (sources, clip, rate, token, done) => { played.push(clip); done(clip !== identity, sources[0]); };
  c.speakSegments(c.buildMessage("en").speakParts, "en");
  assert.equal(played.includes(manifest.en.clips[c.normalizeSpeechText(c.STR.en.scenarioPhrases.afraid)]), true);
  assert.equal(c.speechSession.skipped.length, 1);
});

test("a skipped final scene cannot leave the preceding recording playing", () => {
  const c = runtime(); c.useAudio(); c.audioManifest = manifest;
  Object.assign(c.state, { who: "child", scenario: "afraid" });
  const phrase = c.STR.en.questions.when, scene = c.STR.en.scenarioPhrases.afraid;
  c.speakSegments([phrase, scene], "en", undefined, "card");
  const audio = c.spriteAudio, [start, duration] = manifest.en.clips[c.normalizeSpeechText(phrase)];
  audio.onplaying();
  assert.equal(audio.muted, false);
  audio.currentTime = start + duration;
  c.tick(200);
  assert.equal(c.speechSession.active, false);
  assert.equal(c.speechSession.skipped[0].text, scene);
  assert.equal(audio.paused || audio.muted, true, "the audio sprite must not spill into another phrase");
});

test("the default patient can hear a first-person scene without family attribution", () => {
  const c = runtime(); c.audioManifest = manifest;
  c.state.scenario = "afraid";
  assert.equal(c.state.who, null);
  const played = [];
  c.playClip = (sources, clip, rate, token, done) => { played.push(clip); done(true, sources[0]); };
  c.speakSegments(c.buildMessage("en").speakParts, "en");
  const scene = manifest.en.clips[c.normalizeSpeechText(c.STR.en.scenarioPhrases.afraid)];
  assert.ok(played.some(clip => clip === scene));
  assert.equal(c.speechSession.skipped.length, 0);
  assert.equal(c.speechSession.active, false);
});

test("caregiver lists use exact neutral single-item recordings", () => {
  const c = runtime(); const dict = c.STR.en;
  const prefix = dict.sumAllergies + " · ";
  const clips = { [prefix + "penicillin"]: [1, 2], [prefix + "latex"]: [4, 2] };
  const queue = c.buildSpeechQueue([prefix + "penicillin, latex"], clips, "en");
  assert.equal(queue.length, 2); assert.ok(queue.every(item => item.clip));
  const mixed = c.buildSpeechQueue([prefix + "penicillin, synthetic-note"], clips, "en");
  assert.equal(mixed.length, 2); assert.ok(mixed[0].clip); assert.equal(mixed[1].text, "synthetic-note"); assert.equal(mixed[1].clip, undefined);
});

test("six-language caregiver lists read the category once, then each item (v44 recordings)", () => {
  const c = runtime();
  for (const [lang, dict] of Object.entries(c.STR)) {
    for (const [key, prefix] of [["allergyOptions", dict.sumAllergies], ["medOptions", dict.sumMeds],
      ["conditions", dict.sumConditions], ["needs", dict.sumNeeds]]) {
      const labels = Object.values(dict[key]);
      const phrase = prefix + " · " + c.listJoin(labels, lang);
      const queue = c.buildSpeechQueue([phrase], manifest[lang].clips, lang);
      assert.equal(queue.length, labels.length + 1, lang + " " + key + " prefix once + items");
      assert.ok(queue.every(item => item.clip), lang + " " + key + " missing " + queue.filter(item => !item.clip).map(item => item.text));
      const mixed = c.buildSpeechQueue([prefix + " · " + c.listJoin([labels[0], "synthetic-private-note"], lang)], manifest[lang].clips, lang);
      assert.equal(mixed.length, 2); assert.ok(mixed[0].clip); assert.equal(mixed[1].clip, undefined);
      assert.equal(mixed[1].text, "synthetic-private-note");
    }
  }
});

test("multi-item lists speak the prefix once, not per item", () => {
  const c = runtime();
  const queue = c.buildSpeechQueue(["过敏：青霉素、花生"], manifest.zh.clips, "zh");
  assert.equal(queue.map(item => item.text).join("|"), "过敏：|青霉素|花生");
  assert.ok(queue.every(item => item.clip));
  const needs = c.buildSpeechQueue(["I need: a doctor, water."], manifest.en.clips, "en");
  assert.equal(needs.length, 3);
  assert.ok(needs.every(item => item.clip));
});
