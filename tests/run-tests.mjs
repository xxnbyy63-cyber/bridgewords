// BridgeWords automated tests — node, no dependencies.
// Run: node tests/run-tests.mjs
import { createRequire } from "node:module";
import { readFileSync, readdirSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { collectSourceFiles } from "../tools/source-package.mjs";
import assert from "node:assert";
import {gzipSync} from "node:zlib";
import { audioHashes, siteFiles } from "../tools/site.mjs";
import { phrasesFor, supplementalPhrasesFor } from "../tools/phrases.mjs";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const bw = require(join(root, "app.js"));
const { STR, LANG_META, state, buildMessage } = bw;

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log("PASS " + name);
}

const langs = Object.keys(STR);

check("six languages registered with metadata", () => {
  assert.deepStrictEqual(langs.sort(), ["ar", "en", "es", "fr", "vi", "zh"]);
  for (const l of langs) {
    assert.ok(LANG_META[l], `LANG_META missing ${l}`);
    assert.ok(LANG_META[l].speech && LANG_META[l].dir, `metadata incomplete ${l}`);
  }
  assert.strictEqual(LANG_META.ar.dir, "rtl");
});

function keySet(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === "object") keys.push(...keySet(v, prefix + k + "."));
    else keys.push(prefix + k);
  }
  return keys.sort();
}

check("full phrase parity across all languages", () => {
  const reference = keySet(STR.en);
  for (const l of langs) {
    assert.deepStrictEqual(keySet(STR[l]), reference, `key mismatch in ${l}`);
    for (const path of reference) {
      const value = path.split(".").reduce((o, k) => o[k], STR[l]);
      assert.strictEqual(typeof value, "string", `${l}.${path} not a string`);
      assert.ok(value.trim().length > 0, `${l}.${path} is empty`);
    }
  }
  assert.strictEqual(Object.keys(STR.en.symptoms).length, 24);
  assert.strictEqual(Object.keys(STR.en.needs).length, 16);
  assert.strictEqual(Object.keys(STR.en.questions).length, 31);
  assert.strictEqual(Object.keys(STR.en.areas).length, 10);
  assert.strictEqual(Object.keys(STR.en.durations).length, 6);
  assert.strictEqual(Object.keys(STR.en.emergency).length, 8);
});

check("sentence generation samples in every language", () => {
  state.symptom = "chest_pain";
  state.area = "chest";
  state.pain = 7;
  state.needs = { doctor: true, interpreter: true };
  const notes = { allergies: "penicillin", medications: "metformin 500mg" };
  const expectedMain = {
    en: "I have chest pain.",
    zh: "我有胸痛。",
    es: "Tengo dolor en el pecho.",
    fr: "J’ai une douleur à la poitrine.",
    vi: "Tôi bị đau ngực."
  };
  for (const l of langs) {
    const msg = buildMessage(l, notes);
    assert.ok(msg.main.length > 3, `${l} main empty`);
    assert.ok(msg.detail.includes("7"), `${l} pain missing: ${msg.detail}`);
    assert.ok(msg.notes.includes("penicillin"), `${l} allergy missing`);
    assert.ok(msg.notes.includes("metformin"), `${l} medication missing`);
    if (expectedMain[l]) assert.strictEqual(msg.main, expectedMain[l]);
  }
  // Arabic main must contain the chest-pain phrase
  assert.ok(buildMessage("ar", notes).main.includes(STR.ar.symptoms.chest_pain));
});

check("default card with no symptom asks for help in every language", () => {
  state.symptom = null; state.area = null; state.pain = 0; state.needs = {};
  for (const l of langs) {
    const msg = buildMessage(l, {});
    assert.strictEqual(msg.main, STR[l].noSymptom);
    assert.strictEqual(msg.notes, "");
  }
});

check("no external URLs referenced in shipped files", () => {
  const files = ["index.html", "app.js", "styles.css", "sw.js", "manifest.webmanifest"];
  for (const f of files) {
    const text = readFileSync(join(root, f), "utf8");
    // The SVG XML namespace identifier in the inline favicon is not a network fetch.
    // No external origin allowed: voice sprites ship same-origin.
    const urls = (text.match(/https?:\/\/[^\s"'`)<]+/g) || [])
      .filter((u) => u !== "http://www.w3.org/2000/svg")
    assert.deepStrictEqual(urls, [], `${f} references external URLs: ${urls.join(", ")}`);
  }
});

check("index.html offers all six languages in both selectors", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  for (const l of langs) {
    const occurrences = html.split(`value="${l}"`).length - 1;
    assert.strictEqual(occurrences, 2, `${l} should appear in both selectors, found ${occurrences}`);
  }
});


check("every symptom/needs/emergency key has an icon", () => {
  for (const k of Object.keys(STR.en.symptoms)) assert.ok(bw.SYMPTOM_ICONS[k], `icon missing ${k}`);
  for (const k of Object.keys(STR.en.needs)) assert.ok(bw.NEED_ICONS[k], `icon missing ${k}`);
  for (const k of Object.keys(STR.en.emergency)) assert.ok(bw.EMERGENCY_ICONS[k], `icon missing ${k}`);
});

check("emergency phrase overrides main line in every language", () => {
  state.symptom = "fever"; state.emergency = "ambulance"; state.duration = null;
  state.area = null; state.pain = 0; state.needs = {};
  for (const l of langs) {
    assert.strictEqual(buildMessage(l, {}).main, STR[l].emergency.ambulance);
  }
  state.emergency = null;
});

check("duration sentence appears in every language", () => {
  state.symptom = "cough"; state.duration = "days"; state.emergency = null;
  for (const l of langs) {
    const msg = buildMessage(l, {});
    assert.ok(msg.detail.includes(STR[l].durations.days), `${l} duration missing: ${msg.detail}`);
    assert.ok(!msg.detail.includes("{duration}"), `${l} placeholder leaked`);
  }
  state.duration = null;
});

check("no placeholder leaks for any symptom in any language", () => {
  state.emergency = null; state.duration = "today"; state.area = "back"; state.pain = 3;
  state.needs = { wheelchair: true, insurance: true };
  for (const l of langs) {
    for (const sym of Object.keys(STR.en.symptoms)) {
      state.symptom = sym;
      const msg = buildMessage(l, { allergies: "x", medications: "y" });
      assert.ok(!/\{\w+\}/.test(msg.main + msg.detail + msg.notes), `${l}/${sym} placeholder leak`);
      assert.ok(msg.main.length > 2);
    }
  }
  state.symptom = null; state.needs = {}; state.pain = 0; state.area = null; state.duration = null;
});

check("snapshot validation rejects junk and clamps pain", () => {
  assert.strictEqual(bw.validSnapshot(null), null);
  assert.strictEqual(bw.validSnapshot("nope"), null);
  const v = bw.validSnapshot({ patientLang: "xx", clinicLang: "ar", symptom: "bogus",
    area: "chest", pain: 99, needs: ["doctor", "bogus", 42], duration: "days", emergency: "nope" });
  assert.strictEqual(v.patientLang, "zh");
  assert.strictEqual(v.clinicLang, "ar");
  assert.strictEqual(v.symptom, null);
  assert.strictEqual(v.pain, 10);
  assert.deepStrictEqual(v.needs, ["doctor"]);
  assert.strictEqual(v.duration, "days");
  assert.strictEqual(v.emergency, null);
  assert.strictEqual(bw.validSnapshot({ pain: -5 }).pain, 0);
  assert.strictEqual(bw.validSnapshot({ pain: "abc" }).pain, null);
});

check("snapshot round-trip through applySnapshot", () => {
  state.patientLang = "vi"; state.clinicLang = "fr"; state.symptom = "rash";
  state.area = "arm"; state.pain = 4; state.needs = { pharmacy: true };
  state.duration = "hours"; state.emergency = null;
  const snap = bw.snapshotState();
  state.symptom = null; state.pain = 0; state.needs = {};
  assert.strictEqual(bw.applySnapshot(JSON.parse(JSON.stringify(snap))), true);
  assert.strictEqual(state.symptom, "rash");
  assert.strictEqual(state.pain, 4);
  assert.strictEqual(state.needs.pharmacy, true);
  assert.strictEqual(state.duration, "hours");
});

check("favorites dedupe, cap at five, newest first", () => {
  let list = [];
  for (let i = 0; i < 7; i++) list = bw.addFavorite(list, { symptom: "s" + i }, 5);
  assert.strictEqual(list.length, 5);
  assert.strictEqual(list[0].symptom, "s6");
  list = bw.addFavorite(list, { symptom: "s6" }, 5);
  assert.strictEqual(list.length, 5);
  assert.strictEqual(list.filter((f) => f.symptom === "s6").length, 1);
  assert.deepStrictEqual(bw.addFavorite(null, { a: 1 }, 5), [{ a: 1 }]);
});

check("voice picking prefers exact locale, falls back to language", () => {
  const voices = [{ lang: "en-GB" }, { lang: "es-MX" }, { lang: "zh-TW" }];
  assert.strictEqual(bw.pickVoice(voices, "en").lang, "en-GB");
  assert.strictEqual(bw.pickVoice(voices, "es").lang, "es-MX");
  assert.strictEqual(bw.pickVoice(voices, "zh").lang, "zh-TW");
  assert.strictEqual(bw.pickVoice(voices, "ar"), null);
  assert.strictEqual(bw.pickVoice([], "en"), null);
  assert.strictEqual(bw.pickVoice(null, "en"), null);
  const exact = [{ lang: "fr-CA" }, { lang: "fr-FR" }];
  assert.strictEqual(bw.pickVoice(exact, "fr").lang, "fr-FR");
});

check("safeParse never throws on corrupt storage", () => {
  assert.deepStrictEqual(bw.safeParse("{broken", []), []);
  assert.deepStrictEqual(bw.safeParse(null, { a: 1 }), { a: 1 });
  assert.deepStrictEqual(bw.safeParse("[1,2]", []), [1, 2]);
  assert.strictEqual(bw.safeParse("null", "fb"), "fb");
});

check("deploy payload stays under performance budget", () => {
  const files = ["index.html", "styles.css", "app.js", "sw.js", "manifest.webmanifest", "icon.svg"];
  let total = 0;
  for (const f of files) total += readFileSync(join(root, f)).length;
  // Six-language shell including the communication and caregiver confirmations.
  const wire = files.reduce((n,f) => n + gzipSync(readFileSync(join(root,f))).length, 0);
  // v67 adds clarification recovery, special-answer forms and six-language filtering copy.
  // v72 uses 735 KiB source / 212 KiB gzip ceilings for six-language recovery,
  // draft and erase-scope copy. Measured shell ~729 KiB source / 209 KiB gzip.
  assert.ok(total < 735 * 1024 && wire < 212 * 1024, `shell ${total} bytes, gzip ${wire} bytes`);
});

check("service worker caches exactly the deploy shell", () => {
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const ver = (sw.match(/bridgewords-v(\d+)/) || [])[1];
  assert.ok(ver, "cache version present");
  for (const f of ["index.html", `styles.css?v=${ver}`, `app.js?v=${ver}`, `audio/manifest.json?v=${ver}`, "manifest.webmanifest", "icon.svg"]) {
    assert.ok(sw.includes(`"${f}"`), `sw.js does not cache ${f}`);
  }
  assert.ok(Number(ver) >= 20, "cache version not bumped");
});

// Exercise activation with actual callback scheduling and isolated cache names.
await (async () => {
  const listeners = {};
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const current = bw.CACHE_VERSION;
  const audio = sw.match(/var AUDIO_CACHE = "([^"]+)"/)[1];
  const old = ["bridgewords-v30", "bridgewords-v38", "bridgewords-audio-v30", "bridgewords-audio-v38"];
  const unrelated = ["another-app-v38", "bridgewords-settings", "bridgewords-audio-custom", "bridgewords-v38-extra"];
  const stored = new Set([...old, current, audio, ...unrelated]);
  let claimed = false;
  require("node:vm").runInNewContext(sw, {
    self: {
      addEventListener: (name, handler) => { listeners[name] = handler; },
      clients: { claim: async () => { claimed = true; } }
    },
    caches: { keys: async () => [...stored], delete: async key => stored.delete(key) }
  });
  let pending;
  listeners.activate({ waitUntil: promise => { pending = promise; } });
  await pending;
  check("service worker upgrade clears old shell and audio without touching unrelated caches", () => {
    assert.deepStrictEqual([...stored].sort(), [current, audio, ...unrelated].sort());
    assert.ok(claimed, "activation completes before controlling clients");
  });
})();

await (async () => {
  const previous = JSON.parse(readFileSync(join(root,"audio/v49-provenance.json"),"utf8"));
  const current = JSON.parse(readFileSync(join(root,"audio/manifest.json"),"utf8"));
  const pack = "bridgewords-audio-" + previous.release;
  const downloaded = new Map(Object.values(previous.voices).map(info => [info.file, info.sha256]));
  const caches = new Map([["bridgewords-" + previous.release,new Map()], [pack,downloaded], [bw.CACHE_VERSION,new Map()]]);
  const events = {};
  require("node:vm").runInNewContext(readFileSync(join(root,"sw.js"),"utf8"), {
    self:{addEventListener:(name,fn)=>{events[name]=fn;},clients:{claim:async()=>{}}},
    caches:{keys:async()=>[...caches.keys()],delete:async key=>caches.delete(key)}
  });
  let pending;
  events.activate({waitUntil:promise=>{pending=promise;}});
  await pending;
  check("voice update retains unchanged downloads and requires the new Chinese pack", () => {
    assert.ok(caches.has(pack),"existing offline language pack was deleted during interface update");
    for(const [lang,info] of Object.entries(current)) {
      if(lang==='zh') {
        assert.notEqual(info.file,previous.voices.zh.file);
        assert.equal(caches.get(pack).has(info.file),false,"old Chinese pack must not count as the new recording");
      } else assert.equal(caches.get(pack).get(info.file),info.sha256);
    }
    assert.ok(!caches.has("bridgewords-"+previous.release),"old page shell is removed");
  });
})();

check("manifest is valid and installable-shaped", () => {
  const m = JSON.parse(readFileSync(join(root, "manifest.webmanifest"), "utf8"));
  assert.ok(m.name && m.short_name && m.start_url && m.display === "standalone");
  assert.ok(m.theme_color && m.background_color);
  assert.ok(Array.isArray(m.icons) && m.icons.length >= 1 && m.icons[0].src === "icon.svg", "manifest icon");
});

check("every id app.js looks up exists in index.html", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  const ids = new Set([...js.matchAll(/\$\("([a-z-]+)"\)/g)].map((m) => m[1]));
  for (const id of ids) assert.ok(html.includes(`id="${id}"`), `index.html missing #${id}`);
});

check("key text colors meet WCAG AA contrast on white", () => {
  function lum(hex) {
    const c = hex.replace("#", "").match(/../g).map((h) => {
      const v = parseInt(h, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function ratio(a, b) {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }
  assert.ok(ratio("#14202b", "#ffffff") >= 7, "ink contrast");
  assert.ok(ratio("#42566a", "#ffffff") >= 4.5, "muted contrast");
  assert.ok(ratio("#0b5fa5", "#ffffff") >= 4.5, "blue on white");
  assert.ok(ratio("#ffffff", "#0b5fa5") >= 4.5, "white on blue");
  assert.ok(ratio("#8a2b0e", "#fff4ef") >= 4.5, "emergency text contrast");
});

check("RTL and accessibility hooks present", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(css.includes('[dir="rtl"]'), "RTL rules missing");
  assert.ok(css.includes("prefers-reduced-motion"), "reduced motion missing");
  assert.ok(css.includes(":focus-visible"), "focus states missing");
  assert.ok(html.includes('aria-live="polite"'), "aria-live missing");
  assert.ok(html.includes('id="emergency-grid"') && html.includes('id="favorites-list"'));
});


// --- Real-world rounds ---
function resetState() {
  state.symptom=null; state.otherSymptoms=[]; state.area=null; state.bodyView="front"; state.bodySide=null; state.pain=0; state.needs={};
  state.duration=null; state.emergency=null; state.answer=null;
  state.scenario=null; state.number=""; state.allergyPicks={}; state.medPicks={};
  state.who=null; state.painQuality=null; state.conditionPicks={}; state.appointment=""; state.temperature="";
  state.showText=""; state.showKind=""; state.redFlag=false; state.interpreterRequest=false; state.spellText="";
}
check("round1 answer board phrases in every language", () => {
  assert.strictEqual(Object.keys(STR.en.answers).length, 17);
  for (const k of Object.keys(STR.en.answers)) assert.ok(bw.ANSWER_ICONS[k], `answer icon ${k}`);
  resetState(); state.answer="dont_understand";
  for (const l of langs) assert.strictEqual(buildMessage(l, {}).main, STR[l].answers.dont_understand);
  state.answer="write_down";
  for (const l of langs) assert.ok(buildMessage(l, {}).main.length > 3);
});
check("round1 number pad message is digits-first", () => {
  resetState(); state.number="5550134";
  for (const l of langs) {
    const m=buildMessage(l,{});
    assert.strictEqual(m.main,"5550134");
    assert.ok(!m.detail.includes("5550134"), `${l} number not duplicated in detail`);
    assert.ok(!m.detail.includes("{n}"));
  }
});
check("round2 allergy/med quick-picks merge with free text and warn", () => {
  resetState();
  assert.strictEqual(Object.keys(STR.en.allergyOptions).length,6);
  assert.strictEqual(Object.keys(STR.en.medOptions).length,6);
  for (const l of langs) {
    const m=buildMessage(l,{allergies:"",medications:"",allergyPicks:{penicillin:true,peanuts:true},medPicks:{insulin:true,blood_thinner:true}});
    assert.ok(m.notes.includes(STR[l].allergyOptions.penicillin), `${l} penicillin`);
    assert.ok(m.notes.includes(STR[l].medOptions.insulin), `${l} insulin`);
    assert.strictEqual(m.hasWarning,true);
  }
  const free=buildMessage("en",{allergies:"custom dye",medications:"x",allergyPicks:{latex:true},medPicks:{}});
  assert.ok(free.notes.includes("latex") && free.notes.includes("custom dye"));
  assert.strictEqual(buildMessage("en",{}).hasWarning,false);
});
check("round3 scenario groups cover pharmacy discharge registration", () => {
  assert.deepStrictEqual(Object.keys(bw.SCENARIO_GROUPS).sort(),["discharge","family","feelings","followup","personas","pharmacy","practical","registration","rights","sensitive","special","tests","urgent"]);
  assert.strictEqual(Object.keys(STR.en.scenarioPhrases).length,78);
  for (const keys of Object.values(bw.SCENARIO_GROUPS)) assert.ok(keys.length>=4);
  resetState();
  for (const key of Object.keys(STR.en.scenarioPhrases)) {
    state.scenario=key;
    for (const l of langs) assert.strictEqual(buildMessage(l,{}).main,STR[l].scenarioPhrases[key]);
  }
});
check("round4 sunlight sticky offline hooks in html/css/js", () => {
  const html=readFileSync(join(root,"index.html"),"utf8");
  const css=readFileSync(join(root,"styles.css"),"utf8");
  const js=readFileSync(join(root,"app.js"),"utf8");
  for (const id of ["sunlight-mode","reduce-motion","offline-badge","sticky-show","answer-grid","number-display","scenario-groups","allergy-picks","med-picks","wallet-card","print-wallet","staff-tap-answer"])
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  assert.ok(css.includes("body.sunlight") && css.includes(".sticky-show") && css.includes("body.reduce-motion"));
  assert.ok(js.includes("updateOfflineBadge") && js.includes("navigator.onLine"));
  assert.ok(css.includes("min-height:64px"), "large touch target");
});
check("round5 staff point-to-hurt and wallet print hooks", () => {
  for (const l of langs) assert.ok(STR[l].questions.point_hurt.length>3);
  const css=readFileSync(join(root,"styles.css"),"utf8");
  assert.ok(css.includes("body.print-wallet") && css.includes("86mm"));
  assert.ok(css.includes(".warning-box"));
});
check("round6 offline shell and budget still hold", () => {
  const sw=readFileSync(join(root,"sw.js"),"utf8");
  assert.ok(sw.includes(bw.CACHE_VERSION) && sw.includes("caches.match"));
  const files=["index.html","styles.css","app.js","sw.js","manifest.webmanifest","icon.svg"];
  const total=files.reduce((a,f)=>a+readFileSync(join(root,f)).length,0);
  // Keep this aligned with the v72 735 KiB shell ceiling above.
  assert.ok(total<735*1024,`payload ${total}`);
});
check("round7 key medical terms present per language", () => {
  const terms={en:["penicillin","insulin","interpreter"],zh:["青霉素","胰岛素","翻译"],es:["penicilina","insulina","intérprete"],ar:["البنسلين","الأنسولين","مترجم"],fr:["pénicilline","insuline","interprète"],vi:["penicillin","insulin","thông dịch"]};
  for (const [l,words] of Object.entries(terms)) {
    const all=JSON.stringify(STR[l]);
    for (const w of words) assert.ok(all.includes(w),`${l} missing ${w}`);
  }
});
check("round8 accessibility labels and focus hooks", () => {
  const html=readFileSync(join(root,"index.html"),"utf8");
  const css=readFileSync(join(root,"styles.css"),"utf8");
  assert.ok(html.includes('data-i18n-aria="numberPad"'));
  assert.ok(html.includes('aria-live="polite"'));
  assert.ok(css.includes(":focus-visible") && css.includes("prefers-reduced-motion"));
  assert.ok((html.match(/aria-pressed/g)||[]).length>=4);
});
check("round9 snapshot validates real-world fields and fuzz junk", () => {
  const v=bw.validSnapshot({answer:"yes",scenario:"pharm_refill",number:"12a34-56789012345",allergyPicks:["penicillin","bogus"],medPicks:["insulin",42]});
  assert.strictEqual(v.answer,"yes"); assert.strictEqual(v.scenario,"pharm_refill");
  assert.strictEqual(v.number,"123456789012");
  assert.deepStrictEqual(v.allergyPicks,["penicillin"]);
  assert.deepStrictEqual(v.medPicks,["insulin"]);
  let seed=42; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
  const junk=[null,undefined,0,"x",[],{},true,NaN,{answer:[]},{number:{}},{allergyPicks:"penicillin"}];
  for(let i=0;i<300;i++){
    const snap=junk[Math.floor(rnd()*junk.length)];
    const out=bw.validSnapshot(snap);
    assert.ok(out===null || out.pain===null || (typeof out.pain==="number" && out.pain>=0 && out.pain<=10));
    resetState();
    state.answer=["yes","no",null][Math.floor(rnd()*3)];
    state.scenario=[null,"discharge_return","reg_no_insurance"][Math.floor(rnd()*3)];
    state.number=String(Math.floor(rnd()*100000));
    const m=buildMessage(langs[Math.floor(rnd()*langs.length)],{});
    assert.ok(m.main.length>0 && !/\{\w+\}/.test(m.main+m.detail+m.notes));
  }
  resetState();
});
check("round9b override priority emergency > number > scenario > answer", () => {
  resetState(); state.answer="yes"; state.scenario="pharm_refill";
  assert.strictEqual(buildMessage("en",{}).main,STR.en.scenarioPhrases.pharm_refill);
  state.number="42"; assert.strictEqual(buildMessage("en",{}).main,"42");
  state.emergency="ambulance"; assert.strictEqual(buildMessage("en",{}).main,STR.en.emergency.ambulance);
  resetState();
});

// --- Intent-audit additions ---
check("audit renderAll actually renders real-world panels (regression)", () => {
  const js=readFileSync(join(root,"app.js"),"utf8");
  const renderAll=js.slice(js.indexOf("function renderAll()"), js.indexOf("function summaryText()"));
  assert.ok(renderAll.includes("renderRealWorld"), "renderAll must render real-world panels or answer/scenario/pick panels stay empty");
});
check("audit who-for, pain quality, conditions on card in every language", () => {
  resetState(); state.who="child"; state.symptom="fever"; state.pain=6; state.painQuality="burning";
  for (const l of langs) {
    const m=buildMessage(l,{allergies:"",medications:"",allergyPicks:{},medPicks:{},conditionPicks:{diabetes:true,asthma:true}});
    assert.ok(m.main.startsWith(STR[l].whoPhrases.child), `${l} who`);
    assert.ok(m.detail.includes(STR[l].painQuality.burning), `${l} quality`);
    assert.ok(m.notes.includes(STR[l].conditions.diabetes), `${l} condition`);
    assert.ok(!/\{\w+\}/.test(m.main+m.detail+m.notes));
  }
  resetState();
});
check("audit family/rights/urgent/practical/special phrases fullscreen-ready", () => {
  resetState();
  for (const g of ["family","rights","urgent","practical","special"])
    for (const key of bw.SCENARIO_GROUPS[g]) {
      assert.ok(bw.SCENARIO_ICONS[key], `icon ${key}`);
      state.scenario=key;
      for (const l of langs) assert.strictEqual(buildMessage(l,{}).main, STR[l].scenarioPhrases[key]);
    }
  resetState();
});
check("audit temperature and appointment override with formatted detail", () => {
  resetState(); state.temperature="38.5°C";
  for (const l of langs) { const m=buildMessage(l,{}); assert.strictEqual(m.main,"38.5°C"); assert.ok(!m.detail.includes("38.5°C"), "temp not duplicated"); }
  state.temperature=""; state.appointment="2027-01-20T09:30";
  for (const l of langs) { const m=buildMessage(l,{}); assert.ok(m.main.length>8, `${l} appt main ${m.main}`); assert.ok(!m.detail.includes("{when}")); }
  assert.ok(bw.formatAppointment("junk","en")==="junk");
  resetState();
});
check("audit language auto-detect and snapshot validation of new fields", () => {
  assert.strictEqual(bw.detectLang(["de-DE","es-MX"]),"es");
  assert.strictEqual(bw.detectLang(["zh-TW"]),"zh");
  assert.strictEqual(bw.detectLang(["de","ja"]),null);
  assert.strictEqual(bw.detectLang(null),null);
  const v=bw.validSnapshot({who:"child",painQuality:"sharp",conditionPicks:["diabetes","bogus"],appointment:"2027-01-20T09:30",temperature:"38.5°C"});
  assert.strictEqual(v.who,"child"); assert.strictEqual(v.painQuality,"sharp");
  assert.deepStrictEqual(v.conditionPicks,["diabetes"]);
  assert.strictEqual(v.appointment,"2027-01-20T09:30"); assert.strictEqual(v.temperature,"38.5°C");
  const junk=bw.validSnapshot({who:"x",appointment:"tomorrow",temperature:"hot"});
  assert.strictEqual(junk.who,null); assert.strictEqual(junk.appointment,""); assert.strictEqual(junk.temperature,"");
});
check("audit onboarding, emergency strip, start-over, share, staff quick hooks", () => {
  const html=readFileSync(join(root,"index.html"),"utf8");
  const js=readFileSync(join(root,"app.js"),"utf8");
  for (const id of ["emergency-strip","who-chips","pain-quality-chips","condition-picks","appointment-input","appointment-show","temperature-input","temp-unit","temperature-show","share-card","start-over","speak-slow","staff-quick"])
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  assert.ok(js.includes("detectLang(navigator.languages"));
  assert.ok(js.includes("navigator.share"));
  assert.ok(!html.includes('id="onboarding"'), "dead onboarding UI removed");
  for (const l of langs) assert.ok(STR[l].staffQuick.length>10 && STR[l].onboarding.length>10);
});



// --- Smart alternatives to deliberate omissions ---
check("alt1 type-and-show shows exact words, never fake-translates", () => {
  resetState(); state.showText = "Mama yangu anaumwa."; state.showKind = "typed";
  for (const l of langs) {
    const m = buildMessage(l, {});
    assert.strictEqual(m.main, "Mama yangu anaumwa.");
    assert.ok(m.detail.includes(STR[l].typedDetail), `${l} typed detail`);
  }
  resetState();
});
check("alt1b phrase builder composes reviewed fragments", () => {
  resetState(); state.symptom = "chest_pain"; state.area = "chest";
  state.duration = "hours"; state.pain = 7; state.painQuality = "pressure";
  for (const l of langs) {
    const frags = bw.composeFragments(l);
    assert.strictEqual(frags.length, 5, `${l} fragments`);
    assert.ok(!/\{\w+\}/.test(frags.join(" ")));
  }
  assert.ok(bw.composeFragments("en")[0].includes("chest pain"));
  resetState();
});
check("alt2 red-flag card asks urgent assessment without diagnosing", () => {
  resetState(); state.redFlag = true;
  for (const l of langs) assert.strictEqual(buildMessage(l, {}).main, STR[l].redFlagPhrase);
  state.symptom = "fever";
  for (const l of langs) {
    const m = buildMessage(l, {});
    assert.ok(m.detail.includes(STR[l].redFlagPhrase), `${l} red flag detail`);
    assert.ok(!/diagnos/i.test(STR[l].redFlagPhrase) || l !== "en");
  }
  resetState();
});
check("alt3 interpreter card names language; phone sanitized to tel link", () => {
  resetState(); state.patientLang = "vi"; state.interpreterRequest = true;
  assert.ok(buildMessage("en", {}).main.includes("Vietnamese"));
  assert.ok(buildMessage("zh", {}).main.includes("越南语"));
  assert.strictEqual(bw.sanitizePhone("+1 (555) 013-4477"), "+15550134477");
  assert.strictEqual(bw.telHref("555 0134"), "tel:5550134");
  assert.strictEqual(bw.telHref("abc"), "");
  assert.strictEqual(bw.sanitizePhone("12"), "");
  state.patientLang = "zh"; resetState();
});
check("alt4 profile export/import validation round-trip", () => {
  const p = bw.makeProfile({ patientLang: "es", clinicLang: "en", allergies: "penicillin",
    medications: "insulin", allergyPicks: ["latex", "bogus"], medPicks: ["insulin"],
    conditionPicks: ["diabetes"], interpreterPhone: "+34 600 123 456", address: "Hotel Sol" });
  assert.deepStrictEqual(p.allergyPicks, ["latex"]);
  assert.strictEqual(p.interpreterPhone, "+34600123456");
  assert.deepStrictEqual(bw.validateProfile(JSON.parse(JSON.stringify(p))), p);
  assert.strictEqual(bw.validateProfile({ type: "other" }), null);
  assert.strictEqual(bw.validateProfile(null), null);
  assert.strictEqual(bw.validateProfile({ type: "bridgewords-profile", version: 2 }), null);
  resetState(); state.showText = "Hotel Sol, Room 412"; state.showKind = "address";
  for (const l of langs) assert.ok(buildMessage(l, {}).detail.includes(STR[l].addressDetail));
  resetState();
});
check("alt5 handoff link hash round-trips unicode card text", () => {
  const text = "I have chest pain. 我有胸痛。 ⚠ Allergies: penicillin";
  const hash = bw.encodeShareHash(text);
  assert.ok(hash.startsWith("#card=") && !/[+/=]/.test(hash.slice(6)));
  assert.strictEqual(bw.decodeShareHash(hash), text);
  assert.strictEqual(bw.decodeShareHash("#card=!!!"), "");
  assert.strictEqual(bw.decodeShareHash(""), "");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(html.includes('id="share-link"'));
});
check("alt6 deaf text-first mode, letter board, pictograms are SVG", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  for (const id of ["deaf-mode", "pictogram-mode", "letter-board", "spell-display", "pictogram-grid", "typed-input", "red-flag", "emergency-country", "langpack-input", "export-profile", "import-profile"])
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  assert.ok(css.includes("visual-alert") && css.includes("body.pictogram-mode"));
  assert.ok(js.includes("if (state.deafMode) { if (!handoffMode) showToStaff();"));
  assert.strictEqual(bw.PICTOGRAMS.length, 8);
  for (const pic of bw.PICTOGRAMS) {
    assert.ok(pic.svg.startsWith("<svg"), pic.key);
    assert.ok(STR.en.needs[pic.need], pic.need);
    assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(pic.svg), `emoji in pictogram ${pic.key}`);
  }
  resetState(); state.showText = "METFORMIN"; state.showKind = "spell";
  assert.strictEqual(buildMessage("en", {}).main, "METFORMIN");
  assert.ok(buildMessage("en", {}).detail.includes(STR.en.spellDetail));
  resetState();
});
check("alt7 community language pack parity-validated and labeled", () => {
  const pack = { code: "tl", name: "Tagalog", dir: "ltr", speech: "tl-PH",
    strings: JSON.parse(JSON.stringify(STR.en)) };
  assert.strictEqual(bw.validateLanguagePack(pack).ok, true);
  const broken = JSON.parse(JSON.stringify(pack));
  delete broken.strings.symptoms.fever;
  const bad = bw.validateLanguagePack(broken);
  assert.strictEqual(bad.ok, false);
  assert.ok(bad.errors.some((e) => e.includes("symptoms.fever")));
  const placeholder = JSON.parse(JSON.stringify(pack));
  placeholder.strings.painSentence = "Pain {x}";
  assert.strictEqual(bw.validateLanguagePack(placeholder).ok, false);
  assert.strictEqual(bw.registerLanguagePack(pack).ok, true);
  assert.strictEqual(bw.LANG_META.tl.unreviewed, true);
  delete bw.STR.tl; delete bw.LANG_META.tl;
});
check("alt8 emergency numbers confident set, confirm-before-call UI", () => {
  const byCountry = Object.fromEntries(bw.EMERGENCY_NUMBERS.map((e) => [e.country, e.number]));
  assert.strictEqual(byCountry["China 中国"], "120");
  assert.strictEqual(byCountry["United States / Canada"], "911");
  assert.strictEqual(byCountry["Australia"], "000");
  assert.strictEqual(byCountry["Japan 日本"], "119");
  for (const e of bw.EMERGENCY_NUMBERS) assert.ok(/^[0-9]{3,5}$/.test(e.number), e.country);
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(html.includes('id="emergency-confirm"') && html.includes('id="emergency-result"') && html.includes('class="emergency-result" hidden'));
  assert.ok(js.includes('link.href = "tel:" + entry.number'));
  assert.ok(!js.includes("emergency-call\").click"), "never auto-dial");
  for (const l of langs) assert.ok(STR[l].verifyLocally.length > 10);
});
check("alt9 snapshot validates smart-alternative fields", () => {
  const v = bw.validSnapshot({ showText: "x".repeat(400), showKind: "typed", redFlag: true, interpreterRequest: 1 });
  assert.strictEqual(v.showText.length, 300);
  assert.strictEqual(v.showKind, "typed");
  assert.strictEqual(v.redFlag, true);
  assert.strictEqual(v.interpreterRequest, false);
  assert.strictEqual(bw.validSnapshot({ showKind: "bogus" }).showKind, "");
});


// --- Deep review rounds ---
check("deep1 render coverage: every dynamic container is populated by a render fn", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  const renderAll = js.slice(js.indexOf("function renderAll()"), js.indexOf("function summaryText()"));
  for (const fn of ["renderChrome", "renderTiles", "renderRealWorld", "renderCard"])
    assert.ok(renderAll.includes(fn), `renderAll must call ${fn}`);
  const containers = ["symptom-grid","area-chips","need-chips","clinic-questions","emergency-grid",
    "duration-chips","favorites-list","answer-grid","number-display","scenario-groups",
    "allergy-picks","med-picks","who-chips","pain-quality-chips","condition-picks",
    "builder-preview","spell-display","letter-board","pictogram-grid","emergency-country",
    "wallet-card","offline-badge","clinic-main","patient-main","question-patient","staff-tap-answer"];
  for (const id of containers) {
    assert.ok(html.includes(`id="${id}"`), `html missing #${id}`);
    assert.ok(js.includes(`"${id}"`), `no render code touches #${id} (dead panel risk)`);
  }
  // every button in static html is wired or is a digit key
  const buttons = [...html.matchAll(/<button[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of buttons) assert.ok(js.includes(`"${id}"`), `button #${id} never referenced in app.js`);
  assert.ok(js.includes("data-focus-key"), "focus preservation across re-render");
  assert.ok(js.includes("openGroups"), "scenario group open-state preservation");
});
check("deep1b snapshot keeps question/spell; invalid date/temp rejected", () => {
  resetState(); state.question = "blood_thinners"; state.spellText = "INSULIN";
  const snap = bw.snapshotState();
  state.question = "where"; state.spellText = "";
  bw.applySnapshot(JSON.parse(JSON.stringify(snap)));
  assert.strictEqual(state.question, "blood_thinners");
  assert.strictEqual(state.spellText, "INSULIN");
  assert.strictEqual(bw.validAppointment("2027-02-30T09:30"), "");
  assert.strictEqual(bw.validAppointment("2027-13-01T09:30"), "");
  assert.strictEqual(bw.validAppointment("2027-01-20T25:30"), "");
  assert.strictEqual(bw.validAppointment("2027-01-20T09:30"), "2027-01-20T09:30");
  assert.strictEqual(bw.validTemperature("99°C"), "");
  assert.strictEqual(bw.validTemperature("38.5°C"), "38.5°C");
  assert.strictEqual(bw.validTemperature("101.3°F"), "101.3°F");
  assert.strictEqual(bw.validTemperature("60°F"), "");
  resetState();
});
check("deep2 language grammar traps fixed", () => {
  resetState(); state.symptom = "fainted";
  const mains = { en: "I fainted.", zh: "我晕倒过。", es: "Me desmayé.", fr: "Je me suis évanoui." };
  for (const [l, want] of Object.entries(mains)) assert.strictEqual(buildMessage(l, {}).main, want);
  assert.ok(!bw.composeFragments("en").join(" ").includes("I have I fainted"));
  state.symptom = "chest_pain"; state.pain = 5; state.painQuality = "comes_goes";
  for (const l of langs) {
    const m = buildMessage(l, {});
    assert.ok(m.detail.includes(STR[l].painQuality.comes_goes), `${l} quality label`);
    assert.ok(!/feels it comes|se siente va|يشبه يأتي|est elle va/.test(m.detail), `${l} quality grammar`);
  }
  assert.strictEqual(STR.zh.answers.yes, "是的");
  for (const l of langs) assert.ok(!/^[0-9]\. /.test(STR[l].languages), `${l} stale step number`);
  resetState();
});
check("deep3 stress UX: emergency first, clinic answers visible, erase needs two taps", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(html.indexOf('id="emergency-strip"') < html.indexOf('id="who-chips"'), "emergency before who");
  assert.ok(html.indexOf('id="who-chips"') < html.indexOf('id="builder"'), "identity before medical details");
  assert.ok(css.includes("body.clinic-mode .answer-panel{display:block"), "answer board in clinic view");
  assert.ok(js.includes("armErase"), "two-tap erase");
  assert.ok(js.includes("suppressRecentOnce"), "erase does not resurrect recent");
  assert.ok(js.includes('k.indexOf("bridgewords.") === 0'), "start over clears all keys");
  assert.ok(css.includes("@media (max-height:480px)"), "landscape rules");
  // The reading region now scrolls independently; enlarged-card.cjs checks
  // that its controls stay visible and receive real clicks.
});
check("deep4 import fuzz: profile/pack cannot crash or overwrite built-ins", () => {
  assert.strictEqual(bw.validateProfile({ type: "bridgewords-profile", version: 1, allergyPicks: "penicillin" }).allergyPicks.length, 0);
  assert.strictEqual(bw.validateProfile({ type: "bridgewords-profile", version: 1, allergies: { x: 1 } }).allergies, "");
  assert.strictEqual(bw.makeProfile(null).type, "bridgewords-profile");
  assert.strictEqual(bw.makeProfile([]).patientLang, "zh");
  const pack = { code: "en", name: "Evil", dir: "ltr", speech: "en-US",
    strings: JSON.parse(JSON.stringify(STR.en)) };
  assert.strictEqual(bw.validateLanguagePack(pack).ok, false, "built-in overwrite rejected");
  const long = { code: "tl", name: "x".repeat(200), dir: "ltr", speech: "tl-PH",
    strings: JSON.parse(JSON.stringify(STR.en)) };
  assert.strictEqual(bw.validateLanguagePack(long).ok, false, "oversized name rejected");
  const arr = { code: "tl", name: "Tagalog", dir: "ltr", speech: "tl-PH", strings: [] };
  assert.strictEqual(bw.validateLanguagePack(arr).ok, false);
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("file.size > 262144") && js.includes("file.size > 1048576"), "import size caps");
  assert.ok(!/\.innerHTML\s*=\s*[^"']*\+/.test(js.replace(/b\.innerHTML = '<span[^;]+;/, "").replace(/b\.innerHTML = pic\.svg[^;]+;/, "")),
    "no innerHTML with untrusted concatenation");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(html.includes("Content-Security-Policy"), "CSP meta");
  assert.ok(js.includes("history.replaceState"), "shared-card hash cleared");
  assert.ok(js.includes("controllerchange"), "SW update flow");
});
check("documentation retains safety limits and valid local links", () => {
  const readme=readFileSync(join(root,"README.md"),"utf8");
  const review=readFileSync(join(root,"LANGUAGE_REVIEW.md"),"utf8");
  assert.ok(!readme.includes("hand-checked"),"no unverifiable review claim");
  assert.ok(/Manual test|Try the patient and staff flow/.test(readme)&&/professional/i.test(readme)&&review.includes("Pending"),"manual checks and pending professional review stay visible");
  assert.ok(existsSync(join(root,"LICENSE"))&&existsSync(join(root,"audio/CREDITS.md")),"retain project and audio license information");
  const docs=collectSourceFiles(root).filter(file=>file.endsWith(".md"));
  for(const file of docs){
    const content=readFileSync(join(root,file),"utf8");
    assert.ok(!/\b[A-Za-z]:[\\/]/.test(content),file+" has no machine-specific absolute paths");
    for(const match of content.matchAll(/\[[^\]\n]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+"[^"]*")?\s*\)/g)){
      const target=match[1]||match[2];
      if(/^[a-z][a-z0-9+.-]*:/i.test(target)||target.startsWith("#"))continue;
      const path=decodeURIComponent(target.split(/[?#]/)[0]);
      const absolute=resolve(root,dirname(file),path);
      assert.ok(absolute.startsWith(resolve(root)+sep),file+" links stay inside the repository");
      assert.ok(existsSync(absolute),file+" missing link target "+path);
    }
  }
});

check("GitHub source includes maintained docs and excludes local artifacts", () => {
  const files=collectSourceFiles(root);
  assert.deepEqual(files.filter(f=>/^audio\/.*\.mp3$/.test(f)),siteFiles.filter(f=>f.endsWith(".mp3")).sort());
  for(const file of [".gitignore","README.md","LICENSE","DEPLOYMENT.md","LANGUAGE_REVIEW.md","docs/audits/AUDIT_V72.md","docs/releases/DEPLOYMENT_V72.md","docs/review/LANGUAGE_REVIEW_URGENT.md","audio/CREDITS.md","tools/source-package.mjs"]){
    assert.ok(files.includes(file),"source package includes "+file);
  }
  assert.ok(files.every(file=>!/(^|\/)(?:node_modules|dist|\.git|\.aws|bridgewords-github-update-v\d+)(?:\/|$)/.test(file)&&!file.endsWith(".zip")&&!/demo\/.*\.(srt|txt|mp4)$/.test(file)),"no dependencies, outdated demo media or nested source archives");
  for(const file of ["ARTICLE.md","SUBMISSION_CHECKLIST.md","AGENT-TOOLKIT-PROOF.md"]){
    assert.ok(files.includes(file)&&existsSync(join(root,file)),"current competition document retained "+file);
  }
});

check("source collector ignores extracted copies and credentials in fixtures", () => {
  const temporary=mkdtempSync(join(tmpdir(),"bridgewords-package-fixture-"));
  try{
    for(const directory of ["tests","docs","node_modules","dist","bridgewords-github-update-v40"]){mkdirSync(join(temporary,directory),{recursive:true});}
    for(const file of ["app.js","tests/fixture.cjs","docs/notes.md","tests/.env.local","tests/private.key","node_modules/dependency.js","dist/index.html","bridgewords-github-update-v40/index.html",".env","previous.zip"]){writeFileSync(join(temporary,file),"fixture");}
    assert.deepEqual(collectSourceFiles(temporary),["app.js","docs/notes.md","tests/fixture.cjs"]);
  }finally{
    const path=resolve(temporary);
    assert.ok(path.startsWith(resolve(tmpdir())+sep)&&path.split(sep).pop().startsWith("bridgewords-package-fixture-"));
    rmSync(path,{recursive:true,force:true});
  }
});


check("deep6 adversarial review regressions", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  // clinic question tap speaks (or shows in deaf mode), not just renders
  assert.ok(js.includes("askClinicQuestion()"), "question tap must ask aloud");
  // appointment show clears typed/interpreter overrides first
  assert.ok(/clearOverrides\(\); state\.appointment = v;/.test(js), "appointment clears overrides");
  // armed erase label survives re-render (no silent one-tap erase)
  assert.ok(js.includes('[data-armed="1"]'), "armed label kept in renderChrome");
  // start-over uses standard Storage enumeration, hides call links
  assert.ok(js.includes("localStorage.key(i)"), "storage enumeration via key(i)");
  assert.ok(!js.includes("Object.keys(localStorage)"), "no Object.keys(localStorage)");
  assert.ok(js.includes('callLink.removeAttribute("href")'), "start-over clears tel href");
  // SW first install must not reload the page
  assert.ok(js.includes("hadController"), "SW reload guard");
  // print: wallet hidden unless printing wallet; print button never prints
  assert.ok(css.includes("#wallet-card,#print-wallet{display:none !important}"), "print hides wallet");
  // accent buttons meet AA for normal text (white on #b33c17 = 5.87:1)
  assert.ok(css.includes(".sticky-show{background:#b33c17}"), "sticky contrast");
  assert.ok(css.includes(".emergency-chip.selected{background:#b33c17"), "emergency selected contrast");
  // language pack can be removed without erasing everything
  assert.ok(html.includes('id="langpack-remove"'), "pack remove button");
  for (const l of langs) assert.ok(STR[l].removeLangPack && STR[l].langPackRemoved, `${l} pack remove strings`);
  // share hash length capped before decode
  assert.ok(js.includes("[A-Za-z0-9_-]{1,4000}"), "share hash cap");
  assert.strictEqual(bw.decodeShareHash("#card=" + "A".repeat(5000)), "");
  // body zones get localized labels
  assert.ok(js.includes('zone.setAttribute("aria-label", (p.areas[area]'), "zone aria-labels");
  // number display cannot overflow 320px
  assert.ok(css.includes(".number-display{overflow-wrap:anywhere}"), "number wrap");
});

check("wallet card: no duplicate phrases, bilingual headings", () => {
  const same = bw.walletLines("en", "en");
  assert.strictEqual(same.title, "BridgeWords · Small paper card");
  assert.strictEqual(same.heading, "Emergency sentences");
  for (const line of same.phrases) assert.ok(!line.includes("·"), `duplicated phrase: ${line}`);
  const es = bw.walletLines("en", "es");
  assert.ok(es.title.includes("Tarjeta pequeña de papel"), es.title);
  assert.ok(es.heading.includes("Frases de emergencia"), es.heading);
  for (const line of es.phrases) assert.ok(line.includes("·"), `missing patient phrase: ${line}`);
});

check("friction1 emergency banner opens inline phrases with feedback", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(html.includes('id="emergency-inline"') && html.includes('id="emergency-inline-grid"'), "inline emergency panel");
  assert.ok(html.includes('aria-expanded="false"') && html.includes('aria-controls="emergency-inline"'), "banner aria wiring");
  assert.ok(js.includes('panel.hidden = !panel.hidden'), "banner toggles panel immediately");
  assert.ok(js.includes('"emergency-grid", "emergency-inline-grid"'), "both grids rendered");
});

check("friction2 anchored sections clear sticky header and quick-nav", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.ok(css.includes("--anchor-offset:158px"), "desktop anchor offset");
  assert.ok(css.includes("scroll-margin-top:var(--anchor-offset)"), "scroll margin applied");
  assert.ok(css.includes("--anchor-offset:88px"), "mobile anchor offset");
});

check("friction3 restored card is held for explicit continue; pain unset by default", () => {
  assert.strictEqual(bw.validSnapshot({}).pain, null, "missing pain stays unset");
  assert.strictEqual(bw.validSnapshot({ pain: null }).pain, null);
  assert.strictEqual(bw.hasCardSelections({ symptom: "fever", pain: 5 }), true);
  assert.strictEqual(bw.hasCardSelections({ patientLang: "es", clinicLang: "en" }), false);
  assert.strictEqual(bw.hasCardSelections(null), false);
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(html.includes('id="restored-banner"') && html.includes('id="restored-continue"') && html.includes('id="restored-clear"'), "restore prompt UI");
  assert.ok(js.includes("pendingRestore = recent"), "recent held, not silently applied");
  assert.ok(js.includes("else if (!pendingRestore) saveRecent()"), "held card not overwritten");
  assert.ok(js.includes("pain: null"), "initial pain unset");
  for (const l of langs) assert.ok(STR[l].restoredTitle && STR[l].continueCard && STR[l].painNotSet, `${l} restore strings`);
  resetState();
});

check("friction4 fullscreen verifies in own language; plain yes/no has no help tail", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(html.includes('id="staff-own"'), "own-language line in overlay");
  assert.ok(js.includes('own.textContent = STR[state.patientLang].inYourLang'), "own line populated");
  resetState();
  state.answer = "yes";
  for (const l of langs) {
    const msg = buildMessage(l, {});
    assert.strictEqual(msg.main, STR[l].answers.yes);
    assert.ok(!msg.detail.includes(STR[l].help), `${l} yes must not append help`);
  }
  state.answer = "no";
  assert.ok(!buildMessage("en", {}).detail.includes(STR.en.help), "no must not append help");
  state.answer = "need_interpreter";
  assert.ok(buildMessage("en", {}).detail.includes(STR.en.help), "other answers keep context");
  resetState();
});

check("friction5 sticky show button carries own-language summary", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.ok(html.includes('id="sticky-summary"'), "summary element");
  assert.ok(js.includes("hasCardSelections(snapshotState())") && js.includes("emptyHint"), "summary is patient language, empty state is a hint");
  assert.ok(css.includes(".sticky-summary"), "summary styled/truncated");
});

check("friction6-11 swap, nav, settings, targets, globe, plain language", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  // swap is labeled and large
  assert.ok(html.includes('data-i18n="swapLangs"'), "swap label");
  assert.ok(css.includes(".swap{width:auto;min-width:104px;min-height:56px"), "swap target");
  // nav names pharmacy in every language
  for (const l of langs) assert.ok(STR[l].navScenario.length > STR[l].navAnswer.length, `${l} navScenario clarifies`);
  assert.ok(STR.en.navScenario.includes("Pharmacy") && STR.zh.navScenario.includes("药房"));
  // settings disclosure holds secondary toggles
  const settingsAt = html.indexOf('id="settings-menu"');
  for (const id of ["install-app", "large-text", "sunlight-mode", "reduce-motion"])
    assert.ok(html.indexOf(`id="${id}"`) > settingsAt, `${id} inside settings`);
  assert.ok(html.indexOf('id="view-patient"') > html.indexOf('id="settings-menu"'), "view toggle stays visible");
  // minimum targets
  assert.ok(css.includes(".chip{min-height:48px"), "chip target");
  assert.ok(css.includes("::-webkit-slider-thumb") && css.includes("width:42px;height:42px"), "slider thumb target");
  // The compact toolbar targets are checked in the browser layout suite.
  assert.ok(css.includes(".toggle{min-height:48px}"), "toggle target");
  // globe on both language pickers
  assert.ok(html.split("🌐").length - 1 >= 2, "globe icons");
  // no jargon in user-facing strings
  for (const l of langs) {
    for (const k of ["notesPrivacy", "profileHint", "langPackHint", "importLangPack", "exportProfile", "importProfile"]) {
      assert.ok(!/localStorage|JSON/.test(STR[l][k]), `${l}.${k} jargon leak: ${STR[l][k]}`);
    }
    assert.ok(STR[l].settings && STR[l].swapLangs, `${l} settings/swap strings`);
  }
  assert.ok(!html.includes("(localStorage)"), "html fallback jargon");
  assert.ok(css.includes(".card-label{text-transform:none"), "staff label not shouted");
});


check("persona phrases parity and groups complete", () => {
  const groups = bw.SCENARIO_GROUPS;
  for (const g of ["tests","feelings","sensitive","followup","personas"]) assert.ok(groups[g] && groups[g].length >= 4, g);
  const grouped = Object.values(groups).flat();
  assert.strictEqual(new Set(grouped).size, grouped.length, "no duplicate grouped phrases");
  for (const k of grouped) for (const l of langs) assert.ok(STR[l].scenarioPhrases[k], `${l} ${k}`);
  for (const k of ["mri_metal","unsafe_home","fear_registration","baby_wet","labor_pain_options","hearing_aid","dementia_wander"])
    for (const l of langs) assert.ok(STR[l].scenarioPhrases[k].length > 8, `${l} ${k}`);
});
check("child info and blood type in card and snapshot", () => {
  state.childAge = "8 months"; state.childWeight = "9.5"; state.bloodType = "O+";
  const m = buildMessage("en", {});
  assert.ok(m.detail.includes("8 months") && m.detail.includes("9.5"), m.detail);
  assert.ok(m.notes.includes("O+"), m.notes);
  const v = bw.validSnapshot({ childAge: "x".repeat(40), childWeight: "999", bloodType: "Z+", teachBack: ["medicine","bogus"] });
  assert.strictEqual(v.childAge.length, 24); assert.strictEqual(v.childWeight, ""); assert.strictEqual(v.bloodType, "");
  assert.deepStrictEqual(v.teachBack, ["medicine"]);
  assert.strictEqual(bw.validChildWeight("9,5"), "9.5");
  state.childAge = ""; state.childWeight = ""; state.bloodType = "";
});
check("ics, family update, handover, teach-back helpers", () => {
  const ics = bw.icsText("2027-01-20T09:30", "Clinic; visit");
  assert.ok(ics.includes("BEGIN:VCALENDAR") && ics.includes("DTSTART:20270120T093000") && ics.includes("DTEND:20270120T103000"));
  assert.strictEqual(bw.icsText("2027-02-30T09:30"), "");
  state.symptom = "fever";
  assert.ok(bw.familyUpdateText("en").includes("clinic"));
  state.allergyPicks = { penicillin: true }; state.bloodType = "A-";
  assert.ok(bw.handoverText("en").includes("penicillin") && bw.handoverText("en").includes("A-"));
  state.teachBack = { medicine: true, cost: true };
  assert.ok(bw.teachBackText("zh").includes(STR.zh.teachBackItems.medicine));
  state.symptom = null; state.allergyPicks = {}; state.bloodType = ""; state.teachBack = {};
});
check("journey panel, privacy shield, one-hand wiring present", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  for (const id of ["journey-panel","child-age","child-weight","blood-type","show-handover","privacy-shield","privacy-overlay","teachback-grid","show-teachback","family-update","download-ics","one-hand-mode"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(js.includes("45000"), "fullscreen auto-blur");
  assert.ok(css.includes("body.one-hand") && css.includes(".privacy-overlay"));
  for (const l of langs) assert.ok(STR[l].journeyTitle && STR[l].privacyShield && STR[l].oneHandMode, l);
});

check("plain1 no professional jargon in patient-facing English strings", () => {
  const banned = ["discharge","handover","medication","profile","export","import","tremor",
    "pictogram","fragment","diagnose","assessment","consent","scenario","favorite",
    "template","quick-pick","fullscreen","offline","localstorage","triage","teach-back",
    "journey","impact","counter","shield","registration desk","dental","withdrawal","caregiver"];
  const flat = [];
  (function walk(o){ for (const k in o){ const v=o[k];
    if (typeof v==="string") flat.push([k,v]); else walk(v); } })(STR.en);
  for (const b of banned)
    for (const [k,v] of flat)
      assert.ok(!v.toLowerCase().includes(b), `jargon "${b}" in en.${k}: ${v}`);
  // everyday replacements are in place
  assert.ok(STR.en.myNotes.includes("medicines"));
  assert.ok(STR.en.showHandover.toLowerCase().includes("ambulance"));
  assert.ok(STR.en.navScenario.toLowerCase().includes("pharmacy"));
});

check("plain2 short sentences: English strings stay brief", () => {
  const flat = [];
  (function walk(o){ for (const k in o){ const v=o[k];
    if (typeof v==="string") flat.push([k,v]); else walk(v); } })(STR.en);
  const long = flat.filter(([,v]) => v.split(/\s+/).length > 14);
  assert.ok(long.length <= 11, `too many long strings: ${long.map(x=>x[0]).join(",")}`);
  const avg = flat.reduce((a,[,v]) => a + v.split(/\s+/).length, 0) / flat.length;
  assert.ok(avg < 6, `average words per string ${avg.toFixed(1)}`);
});

check("plain3 progressive disclosure: advanced tools start folded", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  for (const id of ["builder-more","number-fold","date-temp-fold","profile-fold",
                    "card-more-fold","saved-wallet-fold"])
    assert.ok(html.includes(`<details class="fold" id="${id}">`), id + " fold present and closed");
  for (const id of ["journey-panel","more-panel"])
    assert.ok(html.includes(`<details class="panel fold-panel" id="${id}">`), id + " starts closed");
  assert.ok(html.includes('<details class="panel fold-panel impact-panel">'), "impact starts closed");
  assert.ok(js.includes("SCENARIO_GROUPS[group].indexOf(state.scenario)"), "only the group holding the selection opens");
  // first screen budget: at most 6 always-visible panels in patient view
  const visiblePanels = (html.match(/<section class="panel/g) || []).length;
  assert.ok(visiblePanels <= 7, `visible panels ${visiblePanels} over budget`);
  // card keeps only Show + Speak as primary actions before the fold
  const cardFold = html.indexOf('id="card-more-fold"');
  const before = html.slice(html.indexOf('id="card-panel"'), cardFold);
  assert.ok(before.includes('id="show-staff"') && before.includes('id="speak"') && before.includes('id="give-phone"') && before.includes('id="start-again"'), "primary actions visible");
  assert.ok(!before.includes('id="start-over"') && !before.includes('id="share-link"'), "advanced actions folded");
});

check("plain4 fold labels exist in every language", () => {
  for (const l of langs)
    for (const k of ["moreDetail","cardMoreActions","savedAndWallet","showDateTemp"])
      assert.ok(STR[l][k] && STR[l][k].length > 3, `${l}.${k}`);
});

check("elderly1 first screen: trust, 3 steps, language buttons, easy mode", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(html.indexOf('id="lang-panel"') < html.indexOf('id="builder"') && html.indexOf('id="builder"') < html.indexOf('id="voice-notice"'), "language and symptoms precede optional voice preparation");
  for (const id of ["trustLine","stepLang","previewCard","easyMode"])
    assert.ok(html.includes(`data-i18n="${id}"`), id);
  assert.ok(html.includes('id="patient-lang-buttons"') && html.includes('id="easy-mode"') && html.includes('id="sunlight-quick"'));
  for (const l of langs) assert.ok(STR[l].trustLine.length > 8 && STR[l].easyMode.length > 3, l);
});

check("elderly2 common symptoms and core answers first, rest folded", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.strictEqual(bw.COMMON_SYMPTOMS.length, 8);
  assert.strictEqual(bw.CORE_ANSWERS.length, 6);
  assert.ok(html.indexOf('id="symptom-grid"') < html.indexOf('id="builder-more"'), "symptoms not buried in fold");
  assert.ok(html.includes('<details class="fold" id="symptom-more-fold">'));
  assert.ok(html.includes('<details class="fold" id="answer-more-fold">'));
  assert.ok(html.includes('<details class="panel fold-panel notes-panel" id="notes-panel">'), "notes folded");
});

check("elderly3 motor: big targets, tremor guard, undo and start again", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.strictEqual(bw.shouldIgnoreRepeatTap("a", 1000, "a", 1200), true);
  assert.strictEqual(bw.shouldIgnoreRepeatTap("a", 1000, "a", 2000), false);
  assert.strictEqual(bw.shouldIgnoreRepeatTap("a", 1000, "b", 1200), false);
  for (const id of ["sticky-undo","start-again","saved-indicator"]) assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(js.includes("pushUndo") && js.includes("undoStack.pop()"));
  assert.ok(css.includes("body.easy-mode .chip") && css.includes("min-height:72px"));
  assert.ok(css.includes(".tile{min-height:112px"));
});

check("elderly4 vision: bigger base text, dark hints, sunlight discoverable", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(css.includes("body{font-size:1.125rem"));
  assert.ok(css.includes(".muted{color:#33475c;font-size:1rem}"));
  assert.ok(html.includes('id="sunlight-quick"') && html.includes('id="sunlight-mode"'), "sunlight remains available in tools and settings");
  assert.ok(css.includes("body.easy-mode .muted:not([role=\"status\"]){display:none}"));
});

check("elderly5 memory and sound: saved state, sticky speak, overlay repeat", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  for (const id of ["sticky-bar","sticky-speak","staff-speak","staff-speak-slow","saved-indicator"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(js.includes("savedOnPhone") && js.includes("listenAgain"));
  for (const l of langs) assert.ok(STR[l].savedOnPhone && STR[l].listenAgain, l);
});

check("elderly6 caregiver handoff locks to card plus answers, hold to exit", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  for (const id of ["give-phone","handoff-panel","handoff-answer-grid","handoff-title"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(js.includes("showToStaff(true)") && js.includes("handoffMode") && js.includes("1500"));
  assert.ok(js.includes("holdToExit") && js.includes("staffOpenedAt"));
  for (const l of langs) assert.ok(STR[l].givePhone && STR[l].holdToExit, l);
});


check("staff1 quick-look order, timestamp, flags", () => {
  Object.assign(state, { symptom:"chest_pain", area:"chest", pain:8, duration:"hours",
    painQuality:"pressure", who:null, childAge:"", childWeight:"", bloodType:"O+",
    needs:{doctor:true}, emergency:null, scenario:null, answer:null, number:"",
    temperature:"", appointment:"", showText:"", interpreterRequest:false,
    allergyStatus:null, medStatus:null, allergyPicks:{penicillin:true},
    medPicks:{blood_thinner:true}, conditionPicks:{diabetes:true} });
  const sum = bw.staffSummary("en", { allergies:"", medications:"" }, new Date(2026,11,16,9,5));
  const labels = sum.rows.map(r => r.label);
  assert.ok(labels[0].includes("09:05") || labels[0].includes("9:05"), labels[0]);
  assert.strictEqual(labels[1], STR.en.sumComplaint);
  assert.ok(sum.rows[1].value.includes("chest pain"));
  const idx = k => labels.indexOf(STR.en[k]);
  assert.ok(idx("sumOnset") < idx("sumPain") && idx("sumPain") < idx("sumAllergies"), labels.join("|"));
  assert.ok(idx("sumAllergies") < idx("sumMeds") && idx("sumMeds") < idx("sumConditions"));
  assert.ok(sum.rows[idx("sumAllergies")].warn && sum.rows[idx("sumAllergies")].value.includes("penicillin"));
  assert.ok(sum.flags.some(f => f.includes("blood-thinning")), sum.flags.join());
  assert.ok(sum.rows[idx("sumPain")].value.includes("8/10"));
});

check("staff2 unknown vs none for allergies and medicines", () => {
  state.allergyPicks = {}; state.medPicks = {}; state.conditionPicks = {};
  state.allergyStatus = null; state.medStatus = null;
  let sum = bw.staffSummary("en", { allergies:"", medications:"" });
  let byLabel = Object.fromEntries(sum.rows.map(r => [r.label, r]));
  assert.strictEqual(byLabel[STR.en.sumAllergies].value, STR.en.allergyNotAsked);
  assert.strictEqual(byLabel[STR.en.sumMeds].value, STR.en.medsNotAsked);
  state.allergyStatus = "none"; state.medStatus = "none";
  sum = bw.staffSummary("en", { allergies:"", medications:"" });
  byLabel = Object.fromEntries(sum.rows.map(r => [r.label, r]));
  assert.strictEqual(byLabel[STR.en.sumAllergies].value, STR.en.allergyNone);
  assert.strictEqual(byLabel[STR.en.sumAllergies].warn, false);
  assert.strictEqual(byLabel[STR.en.sumMeds].value, STR.en.medsNone);
  const msg = buildMessage("en", {});
  assert.ok(msg.notes.includes(STR.en.allergyNone) && msg.notes.includes(STR.en.medsNone));
  // snapshot round-trip keeps the distinction, junk is dropped
  const snap = bw.snapshotState();
  assert.strictEqual(bw.validSnapshot(snap).allergyStatus, "none");
  assert.strictEqual(bw.validSnapshot({ allergyStatus:"maybe" }).allergyStatus, null);
  for (const l of langs) assert.ok(STR[l].allergyNone !== STR[l].allergyUnknown, l);
});

check("staff3 question groups cover all 31 once, top-5 and search", () => {
  const grouped = Object.values(bw.QUESTION_GROUPS).flat();
  assert.strictEqual(grouped.length, 31);
  assert.deepStrictEqual([...grouped].sort(), Object.keys(STR.en.questions).sort());
  assert.strictEqual(bw.TOP_QUESTIONS.length, 5);
  for (const k of bw.TOP_QUESTIONS) assert.ok(STR.en.questions[k], k);
  state.clinicLang = "en"; state.patientLang = "zh";
  assert.ok(bw.filterQuestions("allerg").includes("allergy"));
  assert.ok(bw.filterQuestions("过敏").includes("allergy"), "search matches patient language too");
  assert.strictEqual(bw.filterQuestions("").length, 31);
  for (const k of ["cough_rash_travel","fall_risk","hurt_self_q","alone_home"])
    for (const l of langs) assert.ok(STR[l].questions[k].length > 8, `${l}.${k}`);
});

check("staff4 answer capture, Q&A log, chart copy text", () => {
  state.qaLog = [];
  bw.recordAnswer("allergy", "allergy:penicillin", new Date(2026,11,16,9,5));
  bw.recordAnswer("allergy", "allergy:penicillin"); // duplicate tap ignored
  bw.recordAnswer("pain_score", "pain:7");
  bw.recordAnswer("where", "pain:7"); // pain under a real question is rejected
  bw.recordAnswer("bogus", "yes");
  bw.recordAnswer("allergy", "yes"); // ambiguous generic yes rejected for allergy
  assert.strictEqual(state.qaLog.length, 2);
  const chart = bw.chartText("en", { allergies:"", medications:"" }, new Date(2026,11,16,9,5));
  assert.ok(chart.includes(STR.en.questions.allergy + " → penicillin · 09:05"), chart);
  assert.ok(chart.includes("Pain 7/10"), chart);
  assert.ok(chart.includes(STR.en.staffTrust), "trust line in chart copy");
  assert.ok(chart.indexOf(STR.en.sumComplaint) < chart.indexOf(STR.en.qaLogTitle));
});

check("staff5 next patient clears patient, keeps staff language", () => {
  Object.assign(state, { patientLang:"vi", clinicLang:"fr", symptom:"fever", pain:5,
    allergyPicks:{peanuts:true}, medPicks:{insulin:true}, allergyStatus:"none",
    qaLog:[{q:"where",a:"yes"}], capturedAnswer:"yes", bloodType:"A+" });
  const keep = bw.resetForNextPatient();
  assert.strictEqual(keep, "fr");
  assert.strictEqual(state.clinicLang, "fr");
  assert.strictEqual(state.patientLang, "fr");
  assert.strictEqual(state.symptom, null);
  assert.deepStrictEqual(state.allergyPicks, {});
  assert.strictEqual(state.allergyStatus, null);
  assert.deepStrictEqual(state.qaLog, []);
  assert.strictEqual(state.bloodType, "");
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  for (const id of ["next-patient","kiosk-mode","copy-chart","print-summary",
                    "staff-summary","top-questions","recent-questions","question-search",
                    "capture-answers","capture-pain","qa-log","staff-patient-langs","staff-clinic-langs"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(js.includes("180000"), "kiosk idle auto-clear 3 minutes");
});

check("staff6 trust note and safety flags in every language", () => {
  for (const l of langs) {
    assert.ok(STR[l].staffTrust.length > 10 && STR[l].staffTrust2.length > 10, l);
    assert.ok(STR[l].flagBloodThinner.includes("⚠") && STR[l].flagPregnant.includes("⚠"), l);
    for (const g of ["triage","history","safety","logistics"])
      assert.ok(STR[l].questionGroups[g].length > 2, `${l}.${g}`);
  }
  state.medPicks = {}; state.emergency = "pregnant_pain"; state.scenario = null;
  assert.ok(bw.safetyFlags("en").some(f => f.includes("Pregnant")));
  state.emergency = null;
});

check("corr1 question-answer coverage matrix: all 31 answerable", () => {
  const qs = Object.keys(STR.en.questions);
  assert.strictEqual(qs.length, 31);
  for (const q of qs) {
    assert.ok(bw.QUESTION_ANSWERS[q], `no answer type for ${q}`);
    const opts = bw.answerOptionsFor(q);
    // capture grid adds dont_understand; child question also has age/weight entry
    assert.ok(opts.length + 1 >= 2, `${q} needs options`);
    for (const o of opts) for (const l of langs) {
      const label = bw.answerLabel(l, o, q);
      assert.ok(label && label !== o, `${l} ${q} ${o} unlabeled`);
    }
  }
  // double-barreled questions get split choices, not bare yes/no
  assert.ok(bw.answerOptionsFor("diabetes_bp").includes("condition:diabetes"));
  assert.ok(bw.answerOptionsFor("cough_rash_travel").includes("choice:rash"));
  assert.ok(bw.answerOptionsFor("alone_home").includes("choice:alone"));
  assert.ok(bw.answerOptionsFor("when").includes("duration:hours"));
  assert.ok(bw.answerOptionsFor("blood_type_q").includes("blood:O+"));
  assert.ok(bw.answerOptionsFor("getting_worse").includes("same"));
});

check("corr2 answers sync summary state", () => {
  Object.assign(state, { qaLog:[], area:null, duration:null, symptom:null,
    allergyPicks:{}, medPicks:{}, conditionPicks:{}, allergyStatus:null,
    medStatus:null, bloodType:"", pregnantAnswer:false });
  bw.recordAnswer("where", "area:chest");
  bw.recordAnswer("when", "duration:days");
  bw.recordAnswer("allergy", "none");
  bw.recordAnswer("meds", "med:insulin");
  bw.recordAnswer("blood_thinners", "yes");
  bw.recordAnswer("diabetes_bp", "condition:hypertension");
  bw.recordAnswer("blood_type_q", "blood:A-");
  bw.recordAnswer("pregnant", "yes");
  assert.strictEqual(state.area, "chest");
  assert.strictEqual(state.duration, "days");
  assert.strictEqual(state.allergyStatus, "none");
  assert.ok(state.medPicks.insulin && state.medPicks.blood_thinner);
  assert.ok(state.conditionPicks.hypertension);
  assert.strictEqual(state.bloodType, "A-");
  assert.ok(bw.safetyFlags("en").includes(STR.en.pregnancyPossible));
  const sum = bw.staffSummary("en", { allergies:"", medications:"" });
  const byLabel = Object.fromEntries(sum.rows.map(r => [r.label, r]));
  assert.strictEqual(byLabel[STR.en.sumAllergies].value, STR.en.allergyNone);
  assert.ok(byLabel[STR.en.sumMeds].value.includes("insulin"));
  // negation clarity: none-labels differ by question, never bare "No"
  assert.strictEqual(bw.answerLabel("en", "none", "allergy"), STR.en.noAllergiesChip);
  assert.strictEqual(bw.answerLabel("en", "none", "meds"), STR.en.noMedsChip);
});

check("corr3 closed loop: log time, next suggested, consent/teach-back in chart", () => {
  state.qaLog = []; state.askedQuestions=[]; state.question = "where";
  assert.strictEqual(bw.nextSuggestedQuestion(), "when");
  bw.recordAnswer("when", "duration:hours", new Date(2026,11,16,10,15));
  assert.strictEqual(state.qaLog[0].t, "10:15");
  assert.ok(bw.nextSuggestedQuestion() !== "when");
  state.consent = { value:"no", time:"10:20" };
  state.teachBack = { medicine:true, warning:true }; state.teachBackAt = "10:25";
  state.temperature = "38.5°C"; state.childAge = "3"; state.childWeight = "14";
  const chart = bw.chartText("en", { allergies:"", medications:"" });
  assert.ok(chart.includes(STR.en.consentNo) && chart.includes("10:20"), chart);
  assert.ok(chart.includes(STR.en.sumTeachBack) && chart.includes("10:25"), chart);
  assert.ok(chart.includes("38.5°C (101.3°F)"), chart);
  assert.ok(chart.includes("31 lb"), chart);
  assert.strictEqual(bw.tempBoth("101.3°F"), "101.3°F (38.5°C)");
  const snap = bw.snapshotState();
  assert.strictEqual(bw.validSnapshot(snap).consent.value, "no");
  assert.strictEqual(bw.validSnapshot({ consent:{value:"maybe"} }).consent, null);
});

check("corr4 language pair symmetry, swap preserves log, same-lang dedupe", () => {
  state.qaLog = [{ q:"where", a:"area:chest", t:"09:00" }];
  Object.assign(state,{scenario:null,emergency:null,answer:null,number:"",temperature:"",appointment:"",showText:"",interpreterRequest:false});
  state.patientLang = "es"; state.clinicLang = "en"; state.symptom = "fever";
  const enMain = buildMessage("en", {}).main, esMain = buildMessage("es", {}).main;
  assert.ok(enMain.includes("fever") && esMain.length > 3 && enMain !== esMain);
  bw.swapLanguages();
  assert.strictEqual(state.patientLang, "en");
  assert.strictEqual(state.clinicLang, "es");
  assert.strictEqual(state.qaLog.length, 1, "swap keeps log");
  assert.strictEqual(state.symptom, "fever", "swap keeps state");
  state.patientLang = "ar"; state.clinicLang = "en";
  assert.strictEqual(LANG_META.ar.dir, "rtl");
  assert.ok(buildMessage("ar", {}).main.length > 3);
  state.patientLang = "en"; state.clinicLang = "en";
  const txt = bw.summaryText();
  assert.strictEqual(txt.split(enMain).length - 1, 1, "same language not duplicated");
});

check("corr5 handoff lock asks and logs inside lock", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  for (const id of ["handoff-questions","handoff-question","capture-child",
                    "capture-child-age","capture-child-weight","capture-child-unit",
                    "capture-child-save","next-question"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(js.includes("recordAnswer(state.question, key, null, true)"), "handoff answers logged");
  assert.ok(js.includes("answerOptionsFor(state.question)"), "specific options rendered");
  assert.ok(js.includes("nextSuggestedQuestion()"), "next question suggested");
});

check("corr6 orphan patient content reaches staff summary", () => {
  Object.assign(state, { symptom:"fever", scenario:null, emergency:null, answer:null,
    temperature:"39°C", appointment:"2027-01-05T09:30", deafMode:true,
    interpreterRequest:true, redFlag:true, consent:null, teachBack:{},
    needs:{}, allergyPicks:{}, medPicks:{}, conditionPicks:{} });
  const sum = bw.staffSummary("en", { allergies:"", medications:"" });
  const labels = sum.rows.map(r => r.label);
  assert.ok(labels.includes(STR.en.sumTemp) && labels.includes(STR.en.sumVisit));
  assert.ok(labels.includes(STR.en.sumModes));
  assert.ok(sum.flags.some(f => f === STR.en.redFlagPhrase), sum.flags.join());
  state.deafMode = false; state.interpreterRequest = false; state.redFlag = false;
  state.temperature = ""; state.appointment = "";
});



// --- Final-polish regression tests (H/M/low findings) ---
function fullReset() {
  resetState();
  Object.assign(state, { qaLog: [], askedQuestions: [], questionHelp: {}, capturedAnswer: null, capturedQuestion: null, trend: null,
    allergyText: "", medText: "", allergyStatus: null, medStatus: null, childAge: "",
    childWeight: "", bloodType: "", teachBack: {}, consent: null, sharedCard: false,
    deafMode: false, pictogram: false, recentQuestions: [], questionSearch: "" });
}

check("question progress keeps asked-only prompts, deduplicates and resets per conversation", () => {
  fullReset();
  assert.equal(bw.questionWasAsked("where"),false,"default selection is not a question asked");
  for(const key of ["when","allergy","meds","pregnant","pain_score","when"])bw.markQuestionAsked(key);
  assert.equal(state.askedQuestions.length,5,"reopening does not double count");
  assert.deepEqual(state.qaLog,[],"asking must never invent a patient answer");
  assert.equal(state.capturedAnswer,null);
  const summary=bw.staffSummary("en").rows;
  assert.match(summary.find(r=>r.label===STR.en.sumAllergies).value,/asked.*no clear answer/i);
  assert.match(summary.find(r=>r.label===STR.en.sumMeds).value,/asked.*no clear answer/i);
  assert.ok(bw.hasCardSelections(bw.snapshotState()),"asked-only progress is part of this conversation");
  const saved=JSON.parse(JSON.stringify(bw.snapshotState()));
  bw.resetCardSelections();assert.equal(bw.questionWasAsked("when"),false);
  bw.applySnapshot(saved);assert.equal(bw.questionWasAsked("when"),true);
  assert.equal(state.askedQuestions.length,5);assert.deepEqual(state.qaLog,[]);
  const legacy=bw.validSnapshot({askedQuestions:["bogus","__proto__",null,"when","when"],qaLog:[{q:"allergy",a:"none"}]});
  assert.deepEqual(legacy.askedQuestions,["when","allergy"]);
  bw.applySnapshot({qaLog:[{q:"allergy",a:"none"}]});
  assert.equal(bw.questionWasAsked("allergy"),true,"older answer records backfill asked markers");
  bw.resetCardSelections();assert.deepEqual(state.askedQuestions,[]);assert.equal(bw.questionWasAsked("allergy"),false);
  fullReset();
});
check("Q&A recovery distinguishes saved facts, help requests and unknown pain", () => {
  fullReset();state.allergyPicks.penicillin=true;
  assert.equal(bw.questionState('allergy'),'unasked','pre-filled details are not evidence the question was asked');
  bw.markQuestionAsked('allergy');assert.equal(bw.questionState('allergy'),'waiting','pre-filled picks are not yet a recorded answer');
  bw.recordAnswer('allergy','allergy:penicillin');assert.equal(bw.questionState('allergy'),'answered');
  state.questionHelp.allergy='dont_understand';assert.equal(bw.questionState('allergy'),'clarify');
  const saved=JSON.parse(JSON.stringify(bw.snapshotState()));bw.resetCardSelections();bw.applySnapshot(saved);
  assert.equal(state.questionHelp.allergy,'dont_understand');assert.equal(state.allergyPicks.penicillin,true);
  bw.recordAnswer('allergy','allergy:latex');assert.equal(state.questionHelp.allergy,undefined);assert.equal(state.allergyPicks.penicillin,true);
  state.allergyText='Original drug Ω';bw.recordAnswer('allergy','other_allergy');
  assert.equal(state.allergyPicks.penicillin,true);assert.equal(state.allergyPicks.latex,true);
  assert.ok(bw.chartText('en').includes('Original drug Ω'));
  bw.recordAnswer('allergy','unknown');assert.equal(state.allergyText,'');assert.deepEqual(state.allergyPicks,{});
  bw.recordAnswer('pain_score','pain:5');bw.recordAnswer('pain_score','not_sure');
  assert.equal(state.pain,null);assert.equal(bw.validSnapshot(bw.snapshotState()).pain,null);
  bw.recordAnswer('pain_score','pain:0');assert.equal(state.pain,0);
  const invalid=bw.validSnapshot({questionHelp:{bogus:'dont_understand',when:'bad',allergy:'other_allergy',pain_score:'write_down'}});
  assert.deepEqual(invalid.questionHelp,{allergy:'other_allergy',pain_score:'write_down'});
  bw.resetCardSelections();assert.deepEqual(state.questionHelp,{});fullReset();
});
check("fixH1 captured answers never overwrite the presenting complaint", () => {
  fullReset(); state.symptom = "chest_pain"; state.answer = null;
  bw.recordAnswer("getting_worse", "worse");
  assert.strictEqual(state.answer, null, "handover answer must not write state.answer");
  assert.strictEqual(state.trend, "worse");
  state.answer = "worse"; // even a stale answer cannot hide the complaint
  assert.strictEqual(buildMessage("en", {}).main, "I have chest pain.");
  const sum = bw.staffSummary("en", { allergies: "", medications: "" });
  assert.ok(sum.rows[1].value.includes("chest pain"), sum.rows[1].value);
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(!js.includes("if (STR.en.answers[key]) state.answer = key"), "handoff must not set answer");
  assert.ok(js.includes('id="staff-captured"') || readFileSync(join(root, "index.html"), "utf8").includes('id="staff-captured"'),
    "captured answer has its own overlay line");
  fullReset();
});
check("fixH2 one wipe clears patient data on every path", () => {
  fullReset();
  Object.assign(state, { patientLang: "vi", clinicLang: "fr", symptom: "fever",
    allergyText: "penicillin", medText: "insulin", allergyPicks: { latex: true },
    recentQuestions: ["where"], deafMode: true, childAge: "3", bloodType: "O+",
    qaLog: [{ q: "where", a: "area:chest", t: "09:00" }] });
  bw.wipePatientData({ keepClinicLang: true });
  assert.strictEqual(state.clinicLang, "fr");
  assert.strictEqual(state.patientLang, "fr");
  assert.strictEqual(state.allergyText, ""); assert.strictEqual(state.medText, "");
  assert.deepStrictEqual(state.allergyPicks, {}); assert.deepStrictEqual(state.recentQuestions, []);
  assert.strictEqual(state.deafMode, false); assert.strictEqual(state.childAge, "");
  assert.strictEqual(state.bloodType, ""); assert.deepStrictEqual(state.qaLog, []);
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("restoredClear.addEventListener") && js.includes("openVisitChoice();"), "restore offers explicit same/new person choice");
  assert.ok(js.includes("eraseAllStorage: true"), "start-over wipes");
  assert.ok(js.includes('"bridgewords.favorites"') && js.includes('"bridgewords.emergencyCountry"'), "favorites + country wiped");
  fullReset();
});
check("fixH3 capture grid offers only recordable answers; pain is its own question", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(!js.includes("CAPTURE_ANSWERS.filter"), "no generic answers appended to capture grid");
  assert.ok(js.includes('specific.push("dont_understand")'));
  fullReset();
  for (const q of Object.keys(STR.en.questions)) {
    const opts = bw.answerOptionsFor(q).concat(["dont_understand"]);
    for (const o of opts) {
      const before = state.qaLog.length;
      bw.recordAnswer(q, o);
      if(["dont_understand","write_down","need_help","need_interpreter"].includes(o)){
        assert.equal(state.qaLog.length,before,`${q}/${o} preserves clinical records`);
        assert.equal(state.questionHelp[q],o);continue;
      }
      assert.ok(state.qaLog.length > before || state.qaLog[state.qaLog.length - 1]?.a === o,
        `${q}/${o} offered but not recorded`);
    }
    state.qaLog = [];
  }
  bw.recordAnswer("where", "pain:5");
  assert.strictEqual(state.qaLog.length, 0, "pain not logged under another question");
  bw.recordAnswer("pain_score", "pain:5");
  assert.strictEqual(state.qaLog[0].q, "pain_score");
  assert.strictEqual(state.pain, 5);
  fullReset();
});
check("fixH4 qaLog and captured answer survive snapshot round-trip, capped and validated", () => {
  fullReset();
  state.qaLog = Array.from({ length: 135 }, (_, i) => ({ q: "where", a: "area:chest", t: "09:0" + (i % 10) }));
  state.capturedAnswer = "pain:7"; state.capturedQuestion = "pain_score";
  const snap = bw.snapshotState();
  assert.strictEqual(snap.qaLog.length, 128);
  state.qaLog = []; state.capturedAnswer = null;
  bw.applySnapshot(JSON.parse(JSON.stringify(snap)));
  assert.strictEqual(state.qaLog.length, 128);
  assert.strictEqual(state.capturedAnswer, "pain:7");
  const junk = bw.validSnapshot({ qaLog: [{ q: "bogus", a: "yes" }, { q: "where", a: "yes" }, "x", null],
    capturedAnswer: "yes", capturedQuestion: "allergy" });
  assert.deepStrictEqual(junk.qaLog, []);
  assert.strictEqual(junk.capturedAnswer, null);
  fullReset();
});
check("fixH5 share link caps by encoded bytes, carries languages, suppresses local notes", () => {
  const long = "胸痛需要帮助".repeat(600);
  assert.strictEqual(bw.encodeShareHash(long, "zh", "ar"), null, "never truncate a card to fit the link");
  const short = "胸痛需要帮助".repeat(90) + " 🚑 مساعدة";
  const hash = bw.encodeShareHash(short, "zh", "ar");
  assert.ok(hash.length <= 4006, `hash ${hash.length}`);
  const payload = bw.decodeSharePayload(hash);
  assert.strictEqual(payload.patientLang, "zh");
  assert.strictEqual(payload.clinicLang, "ar");
  assert.strictEqual(payload.text, short, "complete UTF-8 text");
  fullReset(); state.sharedCard = true; state.allergyText = "recipient-secret";
  state.allergyPicks = { penicillin: true }; state.showText = payload.text; state.showKind = "typed";
  const msg = buildMessage("en");
  assert.ok(!msg.notes.includes("recipient-secret") && !msg.notes.includes("penicillin"),
    "recipient local notes suppressed on shared card");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("if (state.sharedCard) return false"), "shared card never saved as recent");
  fullReset();
});
check("fixH6 print shows staff summary and wallet inside its fold", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.ok(css.includes("body.clinic-mode #clinic-panel #staff-summary"), "staff print summary");
  assert.ok(css.includes("body.clinic-mode #clinic-panel #qa-box"), "staff print qa log");
  assert.ok(css.includes("body.print-wallet #saved-wallet-fold #wallet-card"), "wallet print unfolds");
  assert.ok(css.includes("body:not(.clinic-mode) #card-panel #card"), "patient print card");
});
check("fixH7 escape cannot exit handover lock; focus trap; keyboard hold", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes('e.key === "Escape" && !$("staff-overlay").hidden && !handoffMode'));
  assert.ok(js.includes("trapTab(e, $(\"staff-overlay\"))") && js.includes("trapTab(e, $(\"privacy-overlay\"))"));
  assert.ok(js.includes('e.key !== "Enter" && e.key !== " "'), "keyboard hold-to-exit");
  assert.ok(js.includes("privacyReturnFocus"), "privacy reveal restores focus");
  assert.ok(js.includes('overlay.setAttribute("aria-label", STR[state.patientLang].privacyBlurred)'));
});
check("fixH8 index fallbacks match STR.en and carry no banned jargon", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const banned = ["discharge","handover","medication","profile","export","import","tremor",
    "pictogram","fragment","diagnose","assessment","consent","scenario","favorite",
    "template","quick-pick","fullscreen","offline","localstorage","triage","teach-back",
    "journey","impact","counter","shield","registration desk","dental","withdrawal","caregiver"];
  const visible = html.replace(/<[^>]+>/g, " ").toLowerCase();
  for (const b of banned) assert.ok(!visible.includes(b), `jargon "${b}" in index.html`);
  for (const m of html.matchAll(/data-i18n="(\w+)"[^>]*>([^<]*)</g)) {
    const key = m[1];
    if (typeof STR.en[key] === "string")
      assert.strictEqual(m[2].replace(/&amp;/g, "&"), STR.en[key], `fallback drift ${key}`);
  }
});
check("fixH9 focus outline uses the strong color everywhere", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.ok(!css.includes("outline:3px solid #9fd0f5"), "light focus outline gone");
  assert.ok(css.includes("button:focus-visible{outline:3px solid #084a82"));
  assert.ok(css.includes(".zone:focus-visible"), "body zone focus style");
});
check("fixH10 every static aria-label is localized", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const tags = html.match(/<[^>]*aria-label="[^"]*"[^>]*>/g) || [];
  assert.ok(tags.length >= 40, `aria labels ${tags.length}`);
  for (const tag of tags) {
    const m = tag.match(/data-i18n-aria(?:-clinic)?="(\w+)"/);
    assert.ok(m, `unlocalized aria-label: ${tag.slice(0, 100)}`);
    for (const l of langs) assert.ok(STR[l][m[1]], `${l}.${m[1]}`);
  }
});
check("fixM1 handover/teach-back recompute per language with free-text notes once", () => {
  fullReset();
  state.allergyText = "custom dye"; state.medText = "metformin"; state.bloodType = "A-";
  state.showKind = "handover";
  for (const l of langs) {
    const m = buildMessage(l);
    assert.ok(m.main.includes("custom dye") && m.main.includes("metformin"), `${l} free text in handover`);
    assert.strictEqual(m.notes, "", `${l} notes not duplicated below handover`);
    assert.strictEqual(m.main.split("custom dye").length - 1, 1, `${l} allergy once`);
  }
  assert.ok(buildMessage("zh").main.includes(STR.zh.handoverSentence));
  state.showKind = "teachback"; state.teachBack = { medicine: true };
  assert.ok(buildMessage("es").main.includes(STR.es.teachBackItems.medicine));
  assert.strictEqual(bw.validSnapshot({ showKind: "handover" }).showKind, "handover");
  fullReset();
});
check("fixM2 status answers clear contradictions", () => {
  fullReset();
  state.allergyPicks = { penicillin: true }; state.allergyText = "dye";
  bw.recordAnswer("allergy", "unknown");
  assert.deepStrictEqual(state.allergyPicks, {}); assert.strictEqual(state.allergyText, "");
  state.medPicks = { insulin: true }; state.medText = "x";
  bw.recordAnswer("meds", "none");
  assert.deepStrictEqual(state.medPicks, {}); assert.strictEqual(state.medText, "");
  state.bloodType = "O+"; bw.recordAnswer("blood_type_q", "unknown");
  assert.strictEqual(state.bloodType, "");
  state.conditionPicks = { diabetes: true };
  bw.recordAnswer("diabetes_bp", "choice:neither");
  assert.deepStrictEqual(state.conditionPicks, {});
  state.answer = "worse"; bw.recordAnswer("getting_worse", "same");
  assert.strictEqual(state.answer, null); assert.strictEqual(state.trend, "same");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("state.allergyStatus = null; state.medStatus = null;"), "clear-notes clears status");
  fullReset();
});
check("fixM3 pending restore survives non-card controls", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(!js.includes("if (pendingRestore && hasCardSelections(snapshotState())) dismissRestore()"),
    "pending restore requires explicit choice; browser coverage is in usability-v72.cjs");
  assert.ok(js.includes("pendingRestore.patientLang = state.patientLang"), "held card follows language change");
});
check("fixM4 hasCardSelections covers picks, child, blood, teach-back, consent, status", () => {
  for (const snap of [{ allergyPicks: ["latex"] }, { medPicks: ["insulin"] },
      { conditionPicks: ["asthma"] }, { childAge: "3" }, { childWeight: "14" },
      { bloodType: "O+" }, { teachBack: ["medicine"] }, { consent: { value: "no", time: "10:00" } },
      { allergyStatus: "none" }, { medStatus: "unknown" }, { allergyText: "dye" }])
    assert.strictEqual(bw.hasCardSelections(snap), true, JSON.stringify(snap));
});
check("fixM5 undo persists picks; syncInputs clears and runs in renderAll", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  const renderAll = js.slice(js.indexOf("function renderAll()"), js.indexOf("function summaryText()"));
  assert.ok(renderAll.includes("syncInputsFromState") && renderAll.includes("saveRecent()"));
  // Draft and undo behavior is exercised through real input/view/clear actions
  // in draft-and-read-consistency.cjs, including edits to an already shown card.
  assert.ok(js.includes("document.activeElement !== el"), "focused field not clobbered");
});
check("fixM6 favorites and profile carry free text, status, blood, child; import replaces", () => {
  fullReset();
  state.allergyText = "dye"; state.medText = "metformin"; state.allergyStatus = null;
  const snap = bw.snapshotState();
  assert.strictEqual(snap.allergyText, "dye"); assert.strictEqual(snap.medText, "metformin");
  const p = bw.makeProfile({ allergies: "", allergyStatus: "unknown", medStatus: "none",
    bloodType: "B-", childAge: "3 years", childWeight: "14" });
  assert.strictEqual(p.allergyStatus, "unknown"); assert.strictEqual(p.bloodType, "B-");
  assert.strictEqual(p.childAge, "3 years"); assert.strictEqual(p.childWeight, "14");
  assert.deepStrictEqual(bw.validateProfile(JSON.parse(JSON.stringify(p))), p);
  const js = readFileSync(join(root, "app.js"), "utf8");
  const apply = js.slice(js.indexOf("var profile = validateProfile"), js.indexOf("state.patientLang = profile.patientLang"));
  const wipe = js.slice(js.indexOf("function wipePatientData("), js.indexOf("function clinicLanguage("));
  assert.ok(apply.includes("wipePatientData(") && wipe.includes("resetCardSelections()") &&
    wipe.includes("undoStack = []") && wipe.includes("publishPatientClear()"),
    "profile import replaces previous answers and undo history");
  fullReset();
});
check("fixM7 child capture validates and logs actual age/weight", () => {
  fullReset();
  bw.recordAnswer("child_weight_q", "child:8 months|9.5");
  assert.strictEqual(state.qaLog.length, 1);
  assert.ok(bw.answerLabel("en", "child:8 months|9.5", "child_weight_q").includes("8 months"));
  bw.recordAnswer("child_weight_q", "child:|999");
  assert.strictEqual(state.qaLog.length, 1, "invalid child answer rejected");
  const js = readFileSync(join(root, "app.js"), "utf8");
  for(const lang of langs){
    assert.deepEqual((STR[lang].childAgeInvalid.match(/\{\w+\}/g)||[]).sort(),['{max}','{unit}']);
    assert.deepEqual((STR[lang].childWeightInvalid.match(/\{\w+\}/g)||[]).sort(),['{max}','{unit}']);
  }
  assert.ok(!js.includes('recordAnswer("child_weight_q", "choice:call_number")'), "no fake child answer");
  fullReset();
});
check("fixM8 handoff lock has escape answers, pain row, more questions", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(js.includes('["dont_understand", "write_down", "not_sure"]'));
  assert.ok(html.includes('id="handoff-pain"') && html.includes('id="handoff-more-questions"'));
  assert.ok(html.includes('id="handoff-all-questions"'));
  fullReset();
  bw.recordAnswer("where", "write_down");
  assert.strictEqual(state.qaLog.length, 0, "write_down stays outside clinical answers");
  assert.strictEqual(state.questionHelp.where, "write_down", "write_down is saved as a communication request");
  fullReset();
});
check("fixM9 kiosk warns, counts scroll/pointer, blurs in handoff too", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("Date.now() + 180000") && js.includes("setTimeout(showKioskWarning, remaining - 30000)") && js.includes("kioskWarning"), "warn before clear");
  assert.ok(js.includes('"pointerdown", "touchstart", "scroll"'), "scroll/pointer are activity");
  assert.ok(js.includes("function armBlurTimer()") && !js.includes("!handoffMode) $(\"privacy-overlay\")"),
    "auto-blur applies in handoff too");
});
check("fixM10 service worker reload guard keyed by cache version", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  assert.ok(js.includes('"bridgewords.swReloaded." + CACHE_VERSION'));
  assert.ok(sw.includes('"' + bw.CACHE_VERSION + '"'), "app and sw cache versions match");
});
check("fixM11 card detail always carries area, duration, pain, needs", () => {
  fullReset();
  Object.assign(state, { scenario: "pharm_refill", area: "chest", duration: "days",
    pain: 6, needs: { doctor: true } });
  const m = buildMessage("en", {});
  assert.ok(m.detail.includes(STR.en.areas.chest), m.detail);
  assert.ok(m.detail.includes(STR.en.durations.days), m.detail);
  assert.ok(m.detail.includes("6"), m.detail);
  assert.ok(m.detail.includes(STR.en.needs.doctor), m.detail);
  fullReset();
});
check("fixM12 folds auto-open for selections; dead onboarding gone", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(js.includes("function openFoldsForSelections()"));
  assert.ok((js.match(/openFoldsForSelections\(\)/g) || []).length >= 5, "restore/favorite/undo/staff paths");
  assert.ok(!html.includes('id="onboarding"'));
});
check("fixM13-M15 pain valuetext, reduced motion, lang/dir everywhere", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.ok(js.includes('painEl.setAttribute("aria-valuetext", state.pain == null ? p.painNotSet'));
  assert.ok(js.includes("function scrollBehavior()") && js.includes("prefers-reduced-motion: reduce"));
  assert.ok(!js.includes('behavior: "smooth"'), "no hard-coded smooth scroll");
  assert.ok(css.includes("html:has(body.reduce-motion){scroll-behavior:auto}"));
  assert.ok(css.includes(".staff-overlay.visual-alert{animation:none;outline:8px solid #ffd400}"));
  assert.ok((js.match(/setLangDir\(/g) || []).length >= 15, "lang/dir set alongside each other");
});
check("fixLow snapshot junk types, dedupe, consent deselect, CSP, sunlight chips", () => {
  const v = bw.validSnapshot({ pain: true, showText: { x: 1 }, childAge: ["3"],
    needs: ["doctor", "doctor", "nurse"], number: { n: 1 }, teachBackAt: 42 });
  assert.strictEqual(v.pain, null);
  assert.strictEqual(v.showText, ""); assert.strictEqual(v.childAge, "");
  assert.deepStrictEqual(v.needs, ["doctor", "nurse"]);
  assert.strictEqual(v.number, ""); assert.strictEqual(v.teachBackAt, "");
  const html = readFileSync(join(root, "index.html"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(html.includes("object-src 'none'") && html.includes("font-src 'self'"));
  assert.ok(!html.includes("aria-haspopup"), "settings summary has no aria-haspopup");
  assert.ok(html.includes('aria-labelledby="staff-summary-heading"'));
  assert.ok(css.includes("body.sunlight .chip.selected"), "sunlight selected chip distinct");
  assert.ok(js.includes("state.consent = null;"), "consent cleared on deselect");
  assert.ok(js.includes("armErase(nextBtn, clearForNextPatient, state.clinicLang)"),
    "armed next-patient label in staff language");
  assert.ok(js.includes("savedFailed"), "saved indicator honest on storage failure");
  assert.ok(html.includes('id="staff-speech-status"'), "speech status visible in overlay/clinic");
  assert.ok(js.includes("appointmentPast"), "past appointment warned");
});
check("fixLow plain2 per-sentence length and zh register", () => {
  const flat = [];
  (function walk(o) { for (const k in o) { const v = o[k];
    if (typeof v === "string") flat.push([k, v]); else walk(v); } })(STR.en);
  for (const [k, v] of flat)
    for (const sent of v.split(/[.!?]+/))
      assert.ok(sent.trim().split(/\s+/).filter(Boolean).length <= 14, `${k}: ${sent}`);
  const zh = JSON.stringify(STR.zh);
  assert.ok(!zh.includes("你"), "zh uses 您 consistently");
});



check("resp1 breakpoints for phone/tablet/desktop/landscape present", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  for (const q of ["max-width:360px","max-width:560px","max-width:640px",
    "min-width:600px","min-width:901px","min-width:1600px",
    "max-height:480px","pointer:coarse","100dvh","overflow-x:clip",
    "env(safe-area-inset-bottom)","scroll-margin-top"])
    assert.ok(css.includes(q), q);
});
check("resp2 no fixed width over 320px except max-width caps", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8").split("\n").filter(l=>!l.includes("@media")).join("\n");
  for (const m of css.matchAll(/(?<![-\w])width:\s*(\d+)px/g))
    assert.ok(+m[1] <= 320, "fixed width " + m[0]);
  for (const m of css.matchAll(/min-width:\s*(\d+)px/g))
    assert.ok(+m[1] <= 320, "min-width " + m[0]);
});
check("resp3 touch targets at least 48px in base rules", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.ok(/\.chip\{min-height:56px/.test(css));
  assert.ok(/\.tile\{min-height:112px/.test(css));
  assert.ok(/\.quick-nav a\{min-height:60px/.test(css));
  assert.ok(css.includes("overflow-wrap:break-word"), "long words wrap");
});

check("deploy1 single-file build is self-contained", () => {
  const single = readFileSync(join(root, "bridgewords.html"), "utf8");
  // Embedded core audio wins, file:// skips manifest, CSP blocks net.
  for (const bad of ['href="styles.css"','src="app.js"','href="manifest.webmanifest"','href="icon.svg"',"src=\"http"])
    assert.ok(!single.includes(bad), "no external ref " + bad);
  assert.ok(single.includes("connect-src 'none'"), "CSP blocks network");
  assert.ok(single.includes("<style>") && single.includes("emergencyStrip"), "css+js inlined");
  // 167–168 core recordings in each language, including caregiver scenarios.
  assert.ok(Buffer.byteLength(single) < 12000000, "single file size sane");
  assert.ok(single.includes("__BW_CORE_AUDIO__"), "core voice embedded");
});
check("deploy2 clinic poster + deployment doc", () => {
  const poster = readFileSync(join(root, "clinic-kit/poster.html"), "utf8");
  assert.ok(poster.includes("bridgewords.amplify.app") && poster.includes("@page"), "poster url+A4");
  for (const w of ["English","中文","Español","العربية","Français","Tiếng Việt"])
    assert.ok(poster.includes(w), "poster " + w);
  const doc = readFileSync(join(root, "DEPLOYMENT.md"), "utf8");
  for (const w of ["Portable edition","Amplify","--prebuilt dist","test:deployment","airplane mode","file://"])
    assert.ok(doc.includes(w), "doc " + w);
});
check("deploy3 build script reproducible outputs", () => {
  const b = readFileSync(join(root, "tools/build.mjs"), "utf8");
  assert.ok(b.includes("bridgewords.html") && b.includes("bridgewords-amplify-") && b.includes("package-lock.json"), "build outputs");
});

check("regression mixed-version shell cannot blank panels", () => {
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  // Network-first SW: no stale-while-revalidate mixed shell.
  assert.ok(!sw.includes("return hit || network"), "SWR mixed-version risk removed");
  // Shell stays network-first; only immutable audio sprites are
  // cache-first (they are versioned with the cache name).
  const shell = sw.slice(sw.indexOf("Network-first"));
  assert.ok(shell.indexOf("fetch(e.request") > 0 &&
    shell.indexOf("caches.match(e.request") > shell.indexOf("fetch(e.request"),
    "network tried before cache for shell");
  // Versioned asset URLs match the cache version, so old/new never mix.
  const v = bw.CACHE_VERSION.replace("bridgewords-v", "");
  assert.ok(html.includes(`app.js?v=${v}`) && html.includes(`styles.css?v=${v}`), "versioned assets");
  assert.ok(sw.includes(`"app.js?v=${v}"`) && sw.includes(`"styles.css?v=${v}"`), "sw caches versioned assets");
  // One failing panel / init step must not blank the page.
  assert.ok(js.includes("[renderChrome, renderTiles, renderRealWorld, renderClinic, renderCard,"), "renderAll guards each panel");
  assert.ok(js.includes('console.error("BridgeWords init:"'), "init failure still renders");
  // Saved values never build CSS selectors (Invalid selector crash).
  assert.ok(!js.includes("querySelector('option[value=\"' +"), "no selector built from saved value");
  assert.ok(js.includes("/^\\d+$/.test(savedCountry)"), "saved country validated");
});

check("audit1 badge single check, paired toggles sync, easy preset exits", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(!js.includes('"✓ " + p.offlineReady'), "badge must not double the check");
  // settings sunlight toggle re-renders chrome so the quick button follows
  const gAt = js.indexOf('[["sunlight-mode", "sunlight"');
  const generic = js.slice(gAt, gAt + 700);
  assert.ok(generic.includes("renderChrome()"), "paired sunlight buttons sync both ways");
  assert.ok(js.includes("function exitEasyPreset()"), "part-off exits easy preset");
  assert.ok(js.includes("if (level === 0) exitEasyPreset();"), "text back to normal exits easy");
  assert.ok(js.includes("if (!state.oneHand) exitEasyPreset();"), "one-hand off exits easy");
});

check("audit2 clinic chrome in clinic language, handoff fewer label", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  const clinic = html.slice(html.indexOf('id="clinic-panel"'), html.indexOf("</main>"));
  assert.ok((clinic.match(/data-i18n-clinic=/g) || []).length >= 15, "clinic headings/buttons clinic-lang");
  assert.ok(!/data-i18n="(staffSummaryTitle|nextPatient|kioskMode)"/.test(clinic),
    "no patient-lang chrome left in clinic panel");
  assert.ok(clinic.includes('data-i18n-placeholder-clinic="searchQuestions"'), "search placeholder clinic-lang");
  assert.ok(js.includes('expanded ? "fewerQuestions" : "moreQuestions"'), "more/fewer toggles");
  for (const l of langs) assert.ok(STR[l].fewerQuestions && STR[l].chooseCountry &&
    STR[l].writeFirst && STR[l].noQuestionsFound && STR[l].clearPain, l + " audit keys");
});

check("audit3 empty/invalid inputs give feedback, show buttons disable-sync", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(js.includes("function syncShowButtons()"), "disabled state sync exists");
  for (const id of ["typed-show", "address-show", "spell-show", "number-show", "pain-clear"])
    assert.ok(html.includes(`id="${id}"`) && js.includes(`set("${id}"`), id + " disable-sync");
  assert.ok(js.includes('STR[state.patientLang].writeFirst'), "empty write feedback");
  assert.ok(js.includes('STR[state.patientLang].checkNumber'), "invalid temperature feedback");
  assert.ok(js.includes('STR[state.patientLang].pickDateFirst'), "empty date feedback");
  assert.ok(js.includes('STR[state.patientLang].chooseCountry'), "no-country feedback");
  assert.ok(js.includes("/^\\d+$/.test(countrySel.value)"), "country index validated, no default guess");
  assert.ok((js.match(/aria-invalid/g) || []).length >= 8, "invalid fields marked");
  assert.ok(html.includes('id="pain-clear"'), "pain can return to unset");
});

check("audit4 answer visible with complaint, fold dots, search empty state", () => {
  fullReset();
  state.symptom = "chest_pain"; state.answer = "yes";
  const m = buildMessage("en", {});
  assert.ok(m.main.includes("chest pain"), "complaint stays main");
  assert.ok(m.detail.includes("Answer: Yes"), "answer still visible in detail: " + m.detail);
  const js = readFileSync(join(root, "app.js"), "utf8");
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.ok(js.includes('"has-selection"') && css.includes(".has-selection>summary::before"),
    "fold selection dot");
  assert.ok(js.includes("noQuestionsFound"), "search empty state");
  assert.ok(js.includes('classList.add("armed")') && css.includes("button.armed"),
    "armed erase is visibly armed");
});

check("audit5 input system: sizes, fonts, file keyboard, states", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(css.includes('input[type="tel"],input[type="number"],input[type="search"]'),
    "tel/number/search share the input system");
  assert.ok(css.includes("min-height:56px;padding:12px 14px;font-size:1.0625rem"),
    "fields 56px / 17px (no iOS focus zoom)");
  assert.ok(css.includes("::placeholder{color:#5a6b7a"), "placeholder styled");
  assert.ok(css.includes('[aria-invalid="true"]'), "error state styled");
  assert.ok(css.includes("button:disabled{opacity:.45"), "disabled state styled");
  assert.ok(css.includes(".file-label:focus-within"), "file label focus visible");
  assert.ok(!html.includes('type="file" accept="application/json,.json" hidden'),
    "file inputs keyboard reachable");
  assert.ok(html.includes('class="file-input"'), "visually-hidden file input");
  assert.ok(css.includes(".scenario-group>summary{list-style:none;min-height:64px"),
    "scenario summary matches fold summaries");
  assert.ok(css.includes("width:min(952px,calc(100% - 2*var(--page-pad)))"),
    "top strips align with content column");
});

check("fullscreen allergy notes use real newlines, no literal \\n", () => {
  fullReset();
  state.allergyPicks = { penicillin: true }; state.medPicks = { insulin: true };
  state.conditionPicks = { diabetes: true }; state.bloodType = "A+";
  const m = buildMessage("en", {});
  assert.ok(m.notes.includes("\n"), "notes separated by real newline: " + JSON.stringify(m.notes));
  assert.ok(!m.notes.includes("\\n"), "no literal backslash-n shown: " + JSON.stringify(m.notes));
  assert.strictEqual(m.notes.split("\n").length, 4, "allergy/meds/condition/blood each own line");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(!js.includes('join("\\\\n")'), "no double-escaped join in source");
});

check("review1 language consistency: safety strings, register, apostrophes", () => {
  assert.ok(STR.vi.allergyNone.startsWith("Không có dị ứng"), "vi allergyNone means none known");
  assert.ok(STR.ar.handoverSentence.includes("أمراضي"), "ar illnesses not my affairs");
  assert.ok(!STR.zh.help.includes("您们"), "zh no 您们");
  assert.ok(!STR.vi.help.includes("của bạn"), "vi staff not bạn");
  assert.ok(STR.ar.scenarioPhrases.deaf_write.includes("أصم/صماء"), "ar gender-dual self");
  assert.ok(STR.es.ariaBodyMap.startsWith("Toca"), "es patient UI tú");
  assert.ok(STR.es.clinicAsk.includes("toque"), "es staff UI usted");
  assert.ok(STR.es.emergency.suicidal_help.includes("Por favor") &&
    STR.es.emergency.suicidal_help.endsWith("!"), "es suicidal please+!");
  for (const l of ["en","fr"]) {
    const flat = JSON.stringify(STR[l]);
    assert.ok(!flat.includes("J'ai") && !flat.includes("don't"), l + " curly apostrophes");
  }
  for (const l of langs) for (const k of ["appTitle","allergyPlaceholder","medPlaceholder",
    "emptyHint","holdHint","staffAskEntry","kioskKeep","closePanel","speakLabel"])
    assert.ok(STR[l][k], `${l}.${k} present`);
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("COUNTRY_NAMES") && js.includes("countryName(e, i, state.patientLang)"),
    "emergency countries localized");
  assert.ok(js.includes("document.title = p.appTitle"), "title follows language");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(html.includes('data-i18n-placeholder="allergyPlaceholder"'), "allergy placeholder localized");
});

check("review2 flow: answer correction, entries, kiosk scope, restore notes", () => {
  fullReset();
  bw.recordAnswer("allergy", "allergy:penicillin");
  assert.ok(state.allergyPicks.penicillin, "allergy pick applied");
  bw.recordAnswer("allergy", "none");
  assert.strictEqual(state.qaLog.filter(e => e.q === "allergy").length, 1,
    "one record per question after correction");
  assert.ok(!state.allergyPicks.penicillin, "old side effect rolled back");
  assert.strictEqual(state.allergyStatus, "none");
  bw.recordAnswer("pain_score", "pain:7");
  bw.recordAnswer("pain_score", "pain:3");
  assert.strictEqual(state.pain, 3);
  assert.strictEqual(state.qaLog.filter(e => e.q === "pain_score").length, 1);
  const js = readFileSync(join(root, "app.js"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  for (const id of ["staff-ask-entry","clinic-give-phone","emergency-close","kiosk-warning"])
    assert.ok(html.includes(`id="${id}"`), `entry #${id}`);
  assert.ok(js.includes('exitBtn.focus({ preventScroll: true })'), "overlay focus no scroll jump");
  assert.ok(js.includes("pendingRestore.patientLang = code"), "big lang buttons sync restore");
  assert.ok(js.includes("heldNotes"), "previous notes held until continue");
  assert.ok(js.includes('state.patientLang = detected || "en"'), "detect fallback English");
  assert.ok(js.includes("checkKioskDeadline"), "shared-device deadline checked in every view");
  assert.ok(js.includes("popstate"), "back gesture closes overlay first");
  assert.ok(js.includes("pulseShowButton()"), "symptom pick points to Show");
  fullReset();
});

check("review3 alignment: grid chips, fold inset, edges, RTL", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  assert.ok(css.includes("grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))"),
    "scenario grid tracks, no orphan stretch");
  assert.ok(css.includes(".fold{padding-inline:0}"), "fold content aligns with panel");
  assert.ok(css.includes("--page-pad"), "page pad token aligns edges");
  assert.ok(!css.includes("flex-direction:row-reverse"), "no RTL double reverse");
  assert.ok(css.includes('[dir="rtl"] .fold>summary::after'), "RTL arrow mirrored");
  // The presentation grid reserves separate toolbar, reading and action rows.
  // Its placement and target geometry are exercised by enlarged-card.cjs.
  assert.ok(css.includes("grid-template-columns:1fr auto 1fr"), "lang row equal selects");
});

check("shot1 screenshot matrix: settings panel in-bounds, opaque guard, chip radius", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  // Settings panel anchors to full-width topbar on phones: anchoring to the
  // summary pill pushed it off-screen in zh/ar/es (panel left -160px @390).
  assert.ok(css.includes(".settings-menu{position:static}"), "settings menu static on phones");
  assert.ok(css.includes(".settings-panel{position:absolute;inset-inline:12px;top:calc(100% + 8px)"),
    "settings panel spans topbar width");
  assert.ok(!css.includes("min-width:min(280px,88vw)"), "old off-screen anchor gone");
  // Sticky handover exit must stay opaque while guarding.
  assert.ok(css.includes(".staff-exit.guarding{background:#d7e3ee"), "guarding exit opaque");
  assert.ok(!css.includes(".staff-exit.guarding{opacity"), "no translucent guard");
  // Multiline grid chips / wrapped nav pills are rounded rects, not ovals.
  assert.ok(css.includes(".emergency-chip,.answer-chip,.scenario-chip{border-radius:18px}"),
    "multiline chips not ovals");
  assert.ok(css.includes(".quick-nav a{border-radius:20px}"), "nav pills not eggs");
  // Staff summary stacks at phone widths instead of squeezing two columns.
  assert.ok(/@media \(max-width:560px\)\{\s*\.staff-summary-list\{grid-template-columns:1fr/.test(css),
    "staff summary stacks <=560px");
});

check("shot2 adjacent chip groups keep row gap (allergy/med status rows)", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  // #allergy-status / #med-status are separate .chips grids directly after
  // the picks grids; grid gap does not apply between groups (was 0px,
  // rows touched). Adjacent groups must carry the same 12px row gap.
  assert.ok(css.includes(".chips+.chips{margin-top:12px}"), "adjacent chip groups spaced");
  assert.ok(css.includes("body.easy-mode .chips+.chips{margin-top:16px}"), "easy mode gap matches");
  assert.ok(css.includes(".chips+.field{margin-top:16px}"), "field after chips spaced");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(/id="allergy-picks"[\s\S]*?id="allergy-status"/.test(html), "allergy groups adjacent in DOM");
  assert.ok(/id="med-picks"[\s\S]*?id="med-status"/.test(html), "med groups adjacent in DOM");
});

check("mobile1 phone chrome compact, anchors clear sticky nav, speech never silent", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  // Quick-nav is one scrollable row on phones (was 2 rows/157px sticky,
  // anchor offset 88px -> targets landed under it).
  assert.ok(css.includes(".quick-nav{display:flex;flex-wrap:nowrap;overflow-x:auto"),
    "quick-nav single scrollable row on phones");
  assert.ok(css.includes("--anchor-offset:76px"), "mobile anchor offset clears compact nav");
  assert.ok(css.includes("scroll-padding-bottom:124px"), "focused fields clear sticky bar");
  // safe-area insets only work with viewport-fit=cover.
  assert.ok(html.includes("viewport-fit=cover"), "viewport-fit cover for safe-area");
  // Speech: synchronous in tap handler, no voiceschanged wait loop
  // (lost iOS gesture + infinite silent loop when voice list empty).
  assert.ok(!js.includes("pendingSpeech"), "no pending-speech wait loop");
  assert.ok(js.includes("showSpeechStatus"), "speech status helper");
  assert.ok(html.includes('id="speech-toast"'), "visible speech toast");
  assert.ok(js.includes('ev.error === "interrupted"'), "own cancel not reported as failure");
});

check("longpress1 no system callout/selection, hold-to-exit progress", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  // App chrome: no iOS callout, no selection, no double-tap zoom delay.
  assert.ok(css.includes("-webkit-touch-callout:none"), "touch callout off");
  assert.ok(css.includes("-webkit-user-select:none; user-select:none"), "selection off on chrome");
  assert.ok(css.includes("touch-action:manipulation"), "buttons manipulation");
  assert.ok(css.includes("-webkit-tap-highlight-color:transparent"), "no tap flash");
  // Typed/copyable text keeps selection + callout.
  assert.ok(/input,textarea,select,\[contenteditable="true"\],\.selectable/.test(css),
    "inputs stay selectable");
  assert.ok(css.includes("-webkit-touch-callout:default"), "inputs keep callout");
  // Handover lock: nothing copyable except its inputs.
  assert.ok(css.includes(".staff-overlay input,.staff-overlay textarea"), "overlay inputs selectable");
  // Slider keeps horizontal drag; hold button cannot scroll/gesture away.
  assert.ok(css.includes('input[type="range"]{touch-action:pan-y}'), "slider pan-y");
  assert.ok(css.includes(".staff-exit{touch-action:none"), "hold button touch-action none");
  assert.ok(css.includes("calc(var(--hold)*100%)"), "hold progress fill");
  // Android long-press context menu blocked outside editable text.
  assert.ok(js.includes('"contextmenu", "selectstart", "dragstart"'), "menu/selection/drag guarded");
  assert.ok(js.includes("isEditableTarget"), "editable targets exempt");
  // Hold uses pointer capture + rAF progress, cancels on slide-off.
  assert.ok(js.includes("setPointerCapture"), "pointer capture");
  assert.ok(js.includes("requestAnimationFrame(tick)"), "progress ticks");
  assert.ok(js.includes("lostpointercapture"), "capture loss cancels");
  assert.ok(js.includes("holdDoneAt"), "trailing click ignored");
});

check("speech1 system voices match the requested language", () => {
  // Exact -> base -> related language code -> unavailable.
  let plan = bw.resolveSpeechPlan([{ lang: "zh-CN" }, { lang: "en-US" }], "zh");
  assert.strictEqual(plan.tier, "exact");
  plan = bw.resolveSpeechPlan([{ lang: "en_GB" }], "en");
  assert.strictEqual(plan.tier, "base"); assert.strictEqual(plan.utterLang, "en_GB");
  plan = bw.resolveSpeechPlan([{ lang: "cmn-CN" }], "zh");
  assert.strictEqual(plan.tier, "related");
  for (const lang of ["yue-HK","zh-HK","zh-Hant-HK","zh-MO"]) {
    assert.strictEqual(bw.resolveSpeechPlan([{lang}], "zh").tier, "none");
  }
  // An unrelated default voice must never read the requested text.
  plan = bw.resolveSpeechPlan([{ lang: "zh-CN", default: true }, { lang: "zh-TW" }], "en");
  assert.strictEqual(plan.tier, "none");
  assert.strictEqual(plan.voice, null);
  plan = bw.resolveSpeechPlan([{ lang: "zh-CN" }], "ar");
  assert.strictEqual(plan.tier, "none"); assert.strictEqual(plan.voice, null);
  // Empty voice list cannot safely fall back to the phone's default voice.
  plan = bw.resolveSpeechPlan([], "zh");
  assert.strictEqual(plan.tier, "none"); assert.strictEqual(plan.utterLang, "zh");
  plan = bw.resolveSpeechPlan(null, "vi");
  assert.strictEqual(plan.tier, "none"); assert.strictEqual(plan.utterLang, "vi");
  // Diagnostic summary for settings.
  const d = bw.voiceDiagnostic([{ lang: "zh-CN" }, { lang: "en-US" }]);
  assert.strictEqual(d.count, 2);
  assert.ok(d.list.includes("✓") && d.list.includes("✗"), d.list);
  const js = readFileSync(join(root, "app.js"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(js.includes("current.volume = 1"), "explicit volume");
  assert.ok(js.includes("Watchdog"), "silent-drop watchdog retry");
  assert.ok(html.includes('id="voice-diagnostic"') && html.includes('id="voice-test"'),
    "settings voice diagnostic + test");
  for (const l of langs) {
    assert.ok(STR[l].voiceTest && STR[l].voiceDiag.includes("{n}"), l);
    assert.ok(STR[l].speechUnavailable.length > 40, l + " guidance");
  }
});

check("textsize1 three levels scale all rem text", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  // No fixed-px font-size left: html scaling must reach every element.
  assert.ok(!/font-size\s*:[^;}]*\dpx/.test(css.replace(/html\{font-size:100%[^}]*\}/g,"")), "px font-size remains");
  assert.ok(css.includes("html{font-size:100%}"), "html base size");
  assert.ok(js.includes("TEXT_SCALES = [100, 125, 150]"), "3 levels");
  assert.ok(js.includes('document.documentElement.style.fontSize'), "html scale applied");
  assert.ok(js.includes("(textLevel() + 1) % 3"), "button cycles levels");
  assert.ok(js.includes("bridgewords.textLevel"), "level persisted");
  for (const l of langs)
    assert.ok(STR[l].textNormal && STR[l].textLarge && STR[l].textXLarge, l);
});


check("device1 broad device adaptation, no old-browser killers", () => {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const js = readFileSync(join(root, "app.js"), "utf8");
  const html = readFileSync(join(root, "index.html"), "utf8");
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  // Lookbehind regex cannot even parse on Safari < 16.4 (old iPhones).
  assert.ok(!js.includes("(?<="), "no lookbehind regex");
  assert.deepStrictEqual(bw.splitSentences("One. Two! 三。Four?"),
    ["One.", "Two!", "三。", "Four?"]);
  assert.deepStrictEqual(bw.splitSentences("no punctuation"), ["no punctuation"]);
  // An empty language tag is not a safe fallback, even with a matching voice name.
  for (const [name, lang] of [["Chinese (China)", "zh"],["English US","en"]])
    assert.strictEqual(bw.resolveSpeechPlan([{ lang:"", name }], lang).tier, "none");
  // Dark mode, low-power, forced-colors, dvh fallback.
  assert.ok(css.includes("prefers-color-scheme: dark"), "dark mode");
  assert.ok(css.includes("body.low-power"), "low-power mode");
  assert.ok(css.includes("forced-colors: active"), "forced colors");
  assert.ok(css.includes("height:100vh;height:100dvh"), "dvh fallback");
  assert.ok(html.includes('name="color-scheme"'), "color-scheme meta");
  // Low-end / save-data / battery / WeChat detection + hint strings.
  assert.ok(js.includes("deviceMemory") && js.includes("saveData"), "low-end detect");
  assert.ok(js.includes("MicroMessenger"), "wechat detect");
  for (const l of langs) assert.ok(STR[l].wechatHint.length > 8, l);
  // Weak network: SW fetch times out to cache instead of hanging.
  assert.ok(sw.includes("AbortController") && sw.includes("3500"), "sw weak-net timeout");
});

check("builtin1 built-in voice sprites cover fixed phrases", () => {
  const { existsSync, statSync } = require("node:fs");
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  for (const l of langs) {
    assert.ok(manifest[l], "manifest " + l);
    assert.ok(existsSync(join(root, "audio", manifest[l].file)), "sprite " + l);
    assert.ok(Object.keys(manifest[l].clips).length >= 260, l + " clip count");
    assert.equal(Object.keys(manifest[l].core).length, ["en", "zh"].includes(l) ? 168 : 167, l + " core count");
    // Every emergency/answer sentence must have a built-in clip.
    for (const v of [...Object.values(STR[l].emergency), ...Object.values(STR[l].answers)])
      assert.ok(manifest[l].clips[bw.normalizeSpeechText(v)], l + " missing " + v);
    for (const [start, dur] of Object.values(manifest[l].clips))
      assert.ok(start >= 0 && dur > 0.1 && dur < 30, l + " clip timing");
  }
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("builtinClips") && js.includes("audio/manifest.json"), "builtin playback");
  assert.ok(js.includes("__BW_CORE_AUDIO__"), "single-file core audio");
  // Hosted voice assets ship same-origin; no third-party CDN.
  assert.ok(!js.includes("cdn.jsdelivr.net"), "no audio CDN");
  assert.ok(js.includes("audioSrcs") && js.includes("attempt(i + 1)"),
    "audio source fallback chain");
  const html2 = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(html2.includes("media-src 'self' data: blob:;"), "CSP allows local audio recovery");
  const build = readFileSync(join(root, "tools/build.mjs"), "utf8");
  assert.ok(build.includes("const deployFiles = [...siteFiles,") && siteFiles.includes("audio/manifest.json") &&
    siteFiles.includes("audio/CREDITS.md"), "deploy contains local voices, manifest and credits");
  assert.ok(langs.every(l => {
    const file = "audio/" + manifest[l].file;
    return siteFiles.includes(file) && /^[0-9a-f]{64}$/.test(audioHashes[file]);
  }), "the hosting build includes and verifies all six voice sprites");
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  assert.ok(sw.includes("Content-Range"), "sw audio range from cache");
  assert.strictEqual(bw.normalizeSpeechText("⚠ Allergies: penicillin"),
    bw.normalizeSpeechText("allergies: penicillin."));
});

check("builtin2 multi-sentence phrases match whole clips", () => {
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  // Default card + help line are two-sentence phrases with ONE clip;
  // splitting first found nothing and fell back to silent device TTS.
  for (const l of langs) {
    const q = bw.buildSpeechQueue(
      bw.splitSentences(STR[l].noSymptom + " " + STR[l].help), manifest[l].clips);
    assert.ok(q.length >= 1 && q.every((x) => x.clip),
      l + " default card fully covered: " + JSON.stringify(q));
    const t = bw.buildSpeechQueue(
      bw.splitSentences(STR[l].trustLine), manifest[l].clips);
    if (manifest[l].clips[bw.normalizeSpeechText(STR[l].trustLine)])
      assert.ok(t.every((x) => x.clip), l + " trustLine covered");
  }
  // Stop timer must start on "playing", not at seek (slow-network
  // buffering paused clips before any sound came out).
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("a.onplaying"), "timer starts on playing event");
  assert.ok(js.includes("buildSpeechQueue(parts, builtin.clips, lang)"),
    "speak uses greedy whole-phrase matching");
});

check("symptom and pain phrases retain matching complete recordings", () => {
  const audio=JSON.parse(readFileSync(join(root,"audio/manifest.json"),"utf8"));
  const release=bw.CACHE_VERSION.replace("bridgewords-", "");
  const provenance=JSON.parse(readFileSync(join(root,"audio/"+release+"-provenance.json"),"utf8"));
  for(const lang of langs) {
    assert.equal(provenance.release,release);
    assert.equal(provenance.voices[lang].file,audio[lang].file);
    assert.equal(provenance.voices[lang].sha256,audio[lang].sha256);
    assert.equal(provenance.voices[lang].clips,Object.keys(audio[lang].clips).length);
    assert.equal(provenance.voices[lang].core,Object.keys(audio[lang].core).length);
    for(const key of Object.keys(STR[lang].symptoms)) {
      const phrase=bw.symptomSentence(lang,key);
      assert.ok(audio[lang].clips[bw.normalizeSpeechText(phrase)],lang+" "+key+" has no complete voice clip");
    }
    for(let n=0;n<=10;n++) {
      const phrase=bw.fill(STR[lang].painSentence,{n});
      assert.ok(audio[lang].clips[bw.normalizeSpeechText(phrase)],lang+" pain "+n+" has no complete voice clip");
    }
  }
});

check("builtin3 sw range miss slices 206, seek guard present", () => {
  // Regression: SW answered the media element's Range request with a
  // plain 200 on cache miss; Chrome then reset every sprite seek to
  // 0 and played the file's first phrase ("Call an ambulance…")
  // whatever was tapped — heard as "voice doesn't match my language".
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  assert.ok(sw.includes("slice206"), "sw slices range responses");
  assert.ok(sw.includes("return res.blob().then"),
    "cache miss fetches full file then slices 206, never 200 to Range");
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("seekRetries") && js.includes("a.volume = 0"),
    "app reloads sprite once if seek reset to 0");
  // Language routing: card speaks clinic language, question/trust
  // speak patient language — never swapped.
  assert.ok(js.includes("buildMessage(state.clinicLang);\n    speakSegments(msg.speakParts, state.clinicLang)"),
    "card speak uses clinicLang");
  assert.ok(js.includes('speakSegments([questionText(state.patientLang,state.question)], state.patientLang, undefined, "question")'),
    "question speak uses patientLang");
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  for (const l of langs)
    assert.strictEqual(manifest[l].file, l + (l==='zh'?"-v65.mp3":"-v49.mp3"), l + " sprite file mapping");
});

check("builtin4 segments, decomposition, no wrong-voice fallback", () => {
  // Regression (v29 user report): card text was joined flat, so
  // phrases without terminal punctuation glued onto the next
  // sentence ("I don't know I need help."), no clip matched, and
  // device TTS read English in a Chinese voice + "no voice" toast.
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  const queueFor = (segments, lang) => {
    const q = [];
    for (const seg of segments.filter(Boolean))
      q.push(...bw.buildSpeechQueue(
        bw.splitSentences(String(seg).replace(/⚠/g, "")), manifest[lang].clips, lang));
    return q;
  };
  const covered = (segments, lang, label) => {
    const q = queueFor(segments, lang);
    assert.ok(q.length && q.every((x) => x.clip),
      label + " " + lang + " uncovered: " + JSON.stringify(q.filter((x) => !x.clip)));
  };
  for (const l of langs) {
    const st = bw.state;
    const reset = () => Object.assign(st, {
      patientLang: "zh", clinicLang: l, symptom: null, area: null, pain: null,
      needs: {}, duration: null, emergency: null, answer: null, scenario: null,
      number: null, allergyPicks: {}, medPicks: {}, who: null, painQuality: null,
      conditionPicks: {}, appointment: null, temperature: null, showText: null,
      showKind: null, redFlag: false, interpreterRequest: false,
      childAge: null, childWeight: null, bloodType: null, teachBack: {},
      allergyStatus: null, medStatus: null, sharedCard: false,
      allergyText: "", medText: "" });
    reset(); covered(bw.buildMessage(l).speakParts, l, "default");
    for (const k of Object.keys(STR[l].answers)) {
      reset(); st.answer = k; covered(bw.buildMessage(l).speakParts, l, "answer " + k);
    }
    for (const k of Object.keys(STR[l].questions))
      covered([STR[l].questions[k]], l, "question " + k);
    for (const k of Object.keys(STR[l].emergency)) {
      reset(); st.emergency = k; covered(bw.buildMessage(l).speakParts, l, "emergency " + k);
    }
    for (const k of Object.keys(STR[l].scenarioPhrases)) {
      reset(); st.scenario = k; covered(bw.buildMessage(l).speakParts, l, "scenario " + k);
    }
    // Multi-item lists decompose into single-item clips.
    reset(); st.symptom = Object.keys(STR[l].symptoms)[0];
    st.needs = Object.fromEntries(Object.keys(STR[l].needs).map((k) => [k, true]));
    covered(bw.buildMessage(l).speakParts, l, "needs all");
    reset();
    st.allergyPicks = Object.fromEntries(Object.keys(STR[l].allergyOptions).map((k) => [k, true]));
    st.medPicks = Object.fromEntries(Object.keys(STR[l].medOptions).map((k) => [k, true]));
    st.conditionPicks = Object.fromEntries(Object.keys(STR[l].conditions).map((k) => [k, true]));
    covered(bw.buildMessage(l).speakParts, l, "notes all");
    for (const status of ["none", "unknown"]) {
      reset(); st.allergyStatus = status; st.medStatus = status;
      covered(bw.buildMessage(l).speakParts, l, "status " + status);
    }
    // Teach-back, numbers, temperature, child digits.
    reset(); st.showKind = "teachback";
    st.teachBack = Object.fromEntries(Object.keys(STR[l].teachBackItems).map((k) => [k, true]));
    covered(bw.buildMessage(l).speakParts, l, "teachback all");
    reset(); st.number = "13800138000"; covered(bw.buildMessage(l).speakParts, l, "number");
    reset(); st.temperature = "38.5°C"; covered(bw.buildMessage(l).speakParts, l, "temp");
    reset(); st.symptom = Object.keys(STR[l].symptoms)[0];
    st.childAge = "5"; st.childWeight = "20";
    covered(bw.buildMessage(l).speakParts, l, "child");
    reset(); st.showKind = "handover";
    st.allergyPicks = Object.fromEntries(Object.keys(STR[l].allergyOptions).slice(0, 2).map((k) => [k, true]));
    covered(bw.buildMessage(l).speakParts, l, "handover");
  }
  // Normalize is idempotent/symmetric (French space before ? !).
  for (const t of ["Où avez-vous mal ?", "Appelez une ambulance, s’il vous plaît !",
                   "I need: a doctor.", "我需要：医生。"])
    assert.strictEqual(bw.normalizeSpeechText(bw.normalizeSpeechText(t)),
      bw.normalizeSpeechText(t), "normalize idempotent " + t);
  assert.deepStrictEqual(bw.splitSentences("38.5°C\nNo allergies\nTakes no medicines"),
    ["38.5°C", "No allergies", "Takes no medicines"]);
  const js = readFileSync(join(root, "app.js"), "utf8");
  assert.ok(js.includes("speakSegments(msg.speakParts"), "card speaks segments");
  assert.ok(js.includes("if (!voice)"), "uncovered sentences require a matching voice");
  assert.ok(js.includes("if(!playedAny && failedAny && !speechSession.hadAudio)"), "retry is limited to playback that never started");
  for (const lang of langs) {
    const other = lang === "zh" ? "en-US" : "zh-CN";
    assert.equal(bw.pickVoice([{ lang: other, default: true }], lang), null, lang);
    assert.equal(bw.pickVoice([], lang), null, lang + " empty voice list");
  }
});

check("onset survives corrections to medication and fasting times", () => {
  for (const q of ["last_medicine", "last_dose_q", "fasting_q"]) {
    bw.resetCardSelections();
    bw.recordAnswer("when", "duration:today");
    bw.recordAnswer(q, "duration:today");
    bw.recordAnswer(q, "choice:yesterday");
    assert.strictEqual(state.duration, "today");
    bw.recordAnswer("when", "not_sure");
    assert.strictEqual(state.duration, null);
  }
});

check("neither diabetes nor hypertension keeps unrelated medical history", () => {
  bw.resetCardSelections();
  state.conditionPicks = { asthma: true, diabetes: true, epilepsy: true, hypertension: true };
  bw.recordAnswer("diabetes_bp", "choice:neither");
  assert.deepStrictEqual(state.conditionPicks, { asthma: true, epilepsy: true });
});

check("answers cannot erase an independent selection after save and restore", () => {
  bw.resetCardSelections();
  state.symptom = "cough";
  state.allergyPicks = { latex: true };
  bw.recordAnswer("cough_rash_travel", "choice:cough");
  bw.recordAnswer("allergy", "allergy:latex");
  bw.applySnapshot(JSON.parse(JSON.stringify(bw.snapshotState())));
  bw.recordAnswer("cough_rash_travel", "choice:recent_travel");
  bw.recordAnswer("allergy", "allergy:penicillin");
  assert.strictEqual(state.symptom, "cough");
  assert.deepStrictEqual(state.allergyPicks, { latex: true, penicillin: true });
  bw.recordAnswer("allergy", "none");
  assert.deepStrictEqual(state.allergyPicks, {});
});

check("blood thinner flag and chart follow corrected answers", () => {
  bw.resetCardSelections();
  bw.recordAnswer("meds", "med:blood_thinner");
  bw.recordAnswer("blood_thinners", "yes");
  bw.recordAnswer("meds", "med:insulin");
  assert.ok(bw.safetyFlags("en").includes(STR.en.flagBloodThinner));
  bw.recordAnswer("blood_thinners", "no");
  assert.ok(!state.medPicks.blood_thinner && state.medPicks.insulin);
  assert.ok(state.qaLog.some(e => e.q === "meds" && e.a === "med:insulin"));
  bw.recordAnswer("meds", "none");
  bw.recordAnswer("blood_thinners", "yes");
  assert.ok(!state.qaLog.some(e => e.q === "meds" && e.a === "none"));
});

check("recording and correcting child measurements keeps the chart in sync", () => {
  bw.resetCardSelections();
  bw.recordAnswer("child_weight_q", "child:5|20");
  assert.strictEqual(state.childWeight, "20");
  bw.recordAnswer("child_weight_q", "child:6|23.5");
  assert.strictEqual(state.childAge, "6");
  assert.match(bw.chartText("en"), /23\.5 kg/);
  bw.recordAnswer("child_weight_q", "not_sure");
  assert.strictEqual(state.childWeight + state.childAge, "");
  assert.doesNotMatch(bw.chartText("en"), /23\.5 kg/);
});

check("invalid child measurements and dates stay out of snapshots", () => {
  for (const weight of ["12kg", "0.01", "0", "151", "-1", "9..5"]) {
    assert.strictEqual(bw.validChildWeight(weight), "");
    assert.deepStrictEqual(bw.validSnapshot({ qaLog: [{q:"child_weight_q", a:"child:5|" + weight}] }).qaLog, []);
  }
  assert.strictEqual(bw.validAppointment("2028-02-29T23:59junk"), "");
  assert.strictEqual(bw.validAppointment("2028-02-29T23:59"), "2028-02-29T23:59");
});

check("zero pain is an explicit selection in previews and saved cards", () => {
  bw.resetCardSelections();
  assert.ok(!bw.hasCardSelections(bw.snapshotState()));
  state.pain = 0;
  assert.ok(bw.hasCardSelections(bw.snapshotState()));
  for (const lang of langs) assert.ok(bw.composeFragments(lang).includes(bw.fill(STR[lang].painSentence, { n: 0 })));
});

check("chart, copied summary and card share the same current notes", () => {
  bw.resetCardSelections();
  state.allergyText = "sample-A";
  state.medText = "sample-B";
  for (const lang of langs) {
    state.clinicLang = lang;
    for (const text of [bw.summaryText(), bw.chartText(lang), buildMessage(lang).notes]) {
      assert.ok(text.includes("sample-A") && text.includes("sample-B"));
    }
  }
  bw.recordAnswer("allergy", "none");
  assert.doesNotMatch(bw.chartText("en"), /sample-A/);
  assert.match(bw.summaryText(), /sample-B/);
});

check("spoken child measurements never substitute part of an age for weight", () => {
  const audio = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  for (const lang of langs) {
    const text = bw.fill(STR[lang].childSentence, { age: "1 year 2 months", weight: "9" });
    const queue = bw.buildSpeechQueue([text], audio[lang].clips, lang);
    assert.deepStrictEqual(queue, [{ text }], lang);
  }
});

check("regional language share headers decode without leaking into card text", () => {
  const pack = { code:"pt-br", name:"test", dir:"ltr", speech:"pt-BR", strings:STR.en };
  assert.ok(bw.registerLanguagePack(pack).ok);
  const hash = bw.encodeShareHash("hello", "pt-br", "en");
  assert.deepStrictEqual(bw.decodeSharePayload(hash), { patientLang:"pt-br", clinicLang:"en", text:"hello" });
  delete STR["pt-br"]; delete LANG_META["pt-br"];
  assert.strictEqual(bw.decodeShareHash(hash), "hello");
});

check("v33 proxy cards, multiple symptoms, translated age units and urgent context", () => {
  bw.resetCardSelections();
  Object.assign(state,{who:"child", childAge:"8个月", area:"arm", duration:"hours", pain:6});
  bw.toggleSymptom("fever"); bw.toggleSymptom("cough");
  const saved = bw.snapshotState();
  for (const l of langs) {
    const msg = buildMessage(l);
    assert.equal(msg.speakParts[0], STR[l].whoPhrases.child);
    for (const symptom of ["fever","cough"]) assert.ok(msg.main.includes(STR[l].symptoms[symptom]));
    assert.ok(msg.detail.includes(STR[l].ageMonths) && !msg.detail.includes("—"));
  }
  assert.doesNotMatch(buildMessage("en").detail, /my arm|my pain/i);
  bw.toggleSymptom("fever"); assert.equal(state.symptom,"cough");
  bw.applySnapshot(saved); assert.deepEqual(state.otherSymptoms, ["cough"]);
  state.emergency = "cant_breathe";
  assert.equal(buildMessage("en").detail,"");
  assert.ok(!bw.staffSummary("en").rows.some(r=>r.label===STR.en.sumPain));
  bw.resetCardSelections();
  assert.deepEqual(state.otherSymptoms,[]);
});
check("v33 concurrent symptoms and devices survive individual edits", () => {
  fullReset();
  for (const a of ["cough", "rash", "recent_travel"]) bw.recordAnswer("cough_rash_travel","choice:" + a);
  bw.recordAnswer("metal_q", "choice:metal_implant");
  bw.recordAnswer("metal_q", "choice:pacemaker");
  assert.equal(state.qaLog.length, 5);
  bw.recordAnswer("cough_rash_travel","choice:cough",null,true);
  assert.equal(state.symptom, "rash");
  assert.equal(state.qaLog.length, 4);
  bw.recordAnswer("cough_rash_travel","choice:neither");
  assert.equal(state.symptom, null);
  fullReset();
});

check("v34 body side survives snapshots and appears in staff summary", () => {
  fullReset(); Object.assign(state,{area:"arm",bodySide:"left",bodyView:"back"});
  const snapshot=bw.snapshotState(); fullReset(); bw.applySnapshot(snapshot);
  assert.equal(state.bodySide,"left"); assert.equal(state.bodyView,"back");
  assert.match(bw.buildMessage("en").detail,/Patient’s left/);
  assert.match(bw.staffSummary("zh").rows.find(r=>r.label===STR.zh.sumArea).value,/患者左侧/);
  assert.equal(bw.validSnapshot({area:"arm",bodySide:"bad"}).bodySide,null);
  bw.resetCardSelections(); assert.equal(state.bodySide,null);
});

check("v33 clinical selections survive corrections and do not diagnose pregnancy", () => {
  bw.resetCardSelections();
  for (const [q,a,b] of [["allergy","allergy:peanuts","allergy:penicillin"],["meds","med:insulin","med:inhaler"],["diabetes_bp","condition:diabetes","condition:hypertension"]]) {
    bw.recordAnswer(q,a); bw.recordAnswer(q,b);
    assert.deepEqual(state.qaLog.filter(e=>e.q===q).map(e=>e.a),[a,b]);
    bw.recordAnswer(q,b,null,true);
    assert.deepEqual(state.qaLog.filter(e=>e.q===q).map(e=>e.a),[a]);
  }
  bw.recordAnswer("allergy","unknown"); bw.recordAnswer("pregnant","yes");
  for (const l of langs) {
    assert.ok(buildMessage(l).notes.includes(STR[l].allergyUnknown));
    assert.ok(bw.safetyFlags(l).includes(STR[l].pregnancyPossible));
    assert.ok(!bw.safetyFlags(l).includes(STR[l].flagPregnant));
  }
  bw.resetCardSelections();
});

check("v35 integrity metadata and complete slow speech", () => {
  const manifest=JSON.parse(readFileSync(join(root,"audio/manifest.json"),"utf8"));
  const sw=readFileSync(join(root,"sw.js"),"utf8");
  bw.resetForNextPatient();
  state.medText="test-note";
  for(const lang of langs){
    const info=manifest[lang];
    assert.equal(info.bytes,readFileSync(join(root,"audio",info.file)).length);
    assert.ok(sw.includes(info.sha256));
    const msg=buildMessage(lang);
    assert.ok(msg.speakParts.join(" ").includes("test-note"));
    assert.deepEqual(msg.speakPartsShort,msg.speakParts);
  }
  bw.resetForNextPatient();
});

const caregiverRoles = ["child", "parent", "spouse", "family"];

function assertRecordedSegments(segments, clips, lang, context) {
  assert.ok(segments.length, context + " empty playback");
  for (const segment of segments) {
    const queue = bw.buildSpeechQueue(bw.splitSentences(segment), clips, lang);
    assert.ok(queue.length, context + " empty queue for " + segment);
    for (const part of queue) assert.ok(part.clip, context + " needs device speech for " + part.text);
  }
}

check("core speech covers caregiver identity and seven urgent reports in every language", () => {
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  const reports = {
    help_now: "urgentPatient", cant_breathe: "patientBreath", faint: "patientFaint",
    pregnant_pain: "patientPregnancy", stroke_signs: "patientStroke",
    seizure_now: "patientSeizure", suicidal_help: "patientRisk"
  };
  bw.resetCardSelections();
  for (const lang of langs) {
    const s = STR[lang];
    for (const [key, field] of Object.entries(reports)) {
      state.emergency = key;
      state.who = "me";
      assert.deepStrictEqual(buildMessage(lang).speakParts, [s.emergency[key]], lang + " self " + key);
      for (const who of caregiverRoles) {
        state.who = who;
        const msg = buildMessage(lang), context = [lang, who, key].join(" ");
        assert.deepStrictEqual(msg.speakParts, [s.whoPhrases[who], s[field]], context);
        assert.strictEqual(msg.main, msg.speakParts.join(" "), context);
        for (const part of msg.speakParts) {
          assert.ok(manifest[lang].core[bw.normalizeSpeechText(part)], context + " missing " + part);
        }
        assertRecordedSegments(msg.speakParts, manifest[lang].core, lang, context);
      }
    }
  }
  bw.resetCardSelections();
});

check("all four communication requests have core audio in the displayed language", () => {
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  for (const lang of langs) {
    const copy = bw.COMMUNICATION_COPY[lang];
    for (const key of ["repeat", "dont_understand", "check", "interpreter"]) {
      assert.ok(manifest[lang].core[bw.normalizeSpeechText(copy[key])], lang + " missing " + key);
      assertRecordedSegments([copy[key]], manifest[lang].core, lang, lang + " " + key);
    }
  }
});

check("eight blood types in six languages explicitly speak the Rh sign and use distinct recordings", () => {
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  const provenance = JSON.parse(readFileSync(join(root, "audio/v44-provenance.json"), "utf8"));
  const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  const spokenTemplates = {
    en: ["My blood type is {letters}, {sign}.", "positive", "negative"],
    zh: ["我的血型是{letters}型，{sign}。", "阳性", "阴性"],
    es: ["Mi grupo sanguíneo es {letters}, {sign}.", "positivo", "negativo"],
    ar: ["فَصِيلَةُ دَمِي {letters}، {sign}.", "مُوجَب", "سَالِب"],
    fr: ["Mon groupe sanguin est {letters}, {sign}.", "positif", "négatif"],
    vi: ["Nhóm máu của tôi là {letters}, {sign}.", "dương tính", "âm tính"]
  };
  bw.resetCardSelections();
  for (const lang of langs) {
    const replacements = supplementalPhrasesFor(lang, "blood-types");
    const generatedPhrases = phrasesFor(lang);
    const recorded = provenance.voices[lang].bloodTypeReplacements;
    const normalizedKeys = new Set();
    let previousEnd = 0;
    assert.deepStrictEqual(replacements.map(phrase => phrase.key), bloodTypes, lang);
    assert.strictEqual(recorded.length, bloodTypes.length, lang);
    for (const [i, key] of bloodTypes.entries()) {
      const context = lang + " " + key;
      const phrase = replacements[i];
      const [template, positive, negative] = spokenTemplates[lang];
      const expectedSpoken = template.replace("{letters}", key.slice(0, -1))
        .replace("{sign}", key.endsWith("+") ? positive : negative);
      const displayed = bw.fill(STR[lang].bloodSentence, { value: key });
      const normalized = bw.normalizeSpeechText(displayed);
      assert.strictEqual(phrase.normalized, normalized, context);
      assert.strictEqual(phrase.spokenText, expectedSpoken, context);
      assert.strictEqual(phrase.replace, true, context);
      assert.strictEqual(generatedPhrases.find(item => bw.normalizeSpeechText(item.text) === normalized)?.spokenText,
        expectedSpoken, context + " full audio generation");
      assert.deepStrictEqual(recorded[i], { lookup: phrase.text, spoken: expectedSpoken }, context + " recording source");
      const clip = manifest[lang].clips[normalized];
      assert.ok(clip && clip[0] >= 0 && clip[1] > 0, context + " missing recording");
      assert.ok(clip[0] >= previousEnd, context + " overlaps or reorders blood type recordings");
      previousEnd = clip[0] + clip[1];
      normalizedKeys.add(normalized);
      const queue = bw.buildSpeechQueue(bw.splitSentences(displayed), manifest[lang].clips, lang);
      assert.strictEqual(queue.length, 1, context + " must use one complete blood type recording");
      assert.deepStrictEqual(queue[0].clip, clip, context + " playback mapping");
      state.bloodType = key;
      const message = buildMessage(lang);
      assert.strictEqual(message.notes, displayed, context + " displayed card");
      assert.ok(message.speakParts.includes(displayed), context + " spoken card");
    }
    assert.strictEqual(normalizedKeys.size, bloodTypes.length, lang + " preserves both Rh signs");
  }
  bw.resetCardSelections();
});

check("every discharge topic combination uses the right speaker, confirmation label and full audio", () => {
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  const topics = ["medicine", "warning", "followup", "cost"];
  const selfPossessives = {
    en: /\bmy (?:medicine|next visit)\b/i, zh: /我(?:的)?(?:下次就诊|药)/,
    es: /\bmi (?:medicina|próxima visita)\b/i, ar: /دوائي|زيارتي/,
    fr: /\b(?:mon médicament|ma prochaine visite)\b/i, vi: /của tôi/i
  };
  for (const lang of langs) {
    const s = STR[lang], caregiver = bw.CAREGIVER_TEACHBACK_COPY[lang];
    assert.notStrictEqual(caregiver.summaryLabel, s.sumTeachBack, lang);
    const separator = lang === "zh" ? "、" : lang === "ar" ? "، " : ", ";
    for (const who of ["me", ...caregiverRoles]) {
      const proxy = who !== "me";
      const labels = proxy ? caregiver.items : s.teachBackItems;
      const template = proxy ? caregiver.template : s.teachBackConfirm;
      const summaryLabel = proxy ? caregiver.summaryLabel : s.sumTeachBack;
      for (let mask = 1; mask < (1 << topics.length); mask++) {
        bw.resetCardSelections();
        const selected = topics.filter((key, i) => mask & (1 << i));
        const context = [lang, who, ...selected].join(" ");
        state.who = who;
        state.teachBack = Object.fromEntries(selected.map(key => [key, true]));
        const isConfirmation = row => [s.sumTeachBack, caregiver.summaryLabel].includes(row.label);
        assert.ok(!bw.staffSummary(lang).rows.some(isConfirmation), context + " before confirmation");
        state.teachBackAt = "10:25";
        state.showKind = "teachback";
        const expected = template.replace("{items}", selected.map(key => labels[key]).join(separator));
        assert.strictEqual(bw.teachBackText(lang), expected, context);
        if (proxy) assert.doesNotMatch(expected, selfPossessives[lang], context);
        const parts = buildMessage(lang).speakParts;
        assert.deepStrictEqual(parts, proxy ? [s.whoPhrases[who], expected] : [expected], context);
        assertRecordedSegments(parts, manifest[lang].clips, lang, context);
        const confirmed = bw.staffSummary(lang).rows.filter(isConfirmation);
        assert.deepStrictEqual(confirmed.map(row => row.label), [summaryLabel], context);
        assert.strictEqual(confirmed[0].value, expected + " · 10:25", context);
        assert.strictEqual(state.consent, null, context);
      }
    }
  }
  bw.resetCardSelections();
});

check("single file includes the current app code, styles and cache revision", () => {
  const single = readFileSync(join(root, "bridgewords.html"), "utf8").replace(/\r\n/g, "\n");
  for (const f of ["styles.css", "app.js"]) {
    const source = readFileSync(join(root, f), "utf8").replace(/\r\n/g, "\n").trim();
    assert.ok(single.includes(source), "refresh bridgewords.html with node tools/build.mjs --single");
  }
  assert.ok(single.slice(0, 180).includes(bw.CACHE_VERSION));
});

check("discharge and handover cards keep confirmation wording out of the complaint", () => {
  for (const lang of langs) for (const who of ["me", ...caregiverRoles]) {
    for (const showKind of ["teachback", "handover"]) {
      bw.resetCardSelections();
      Object.assign(state, { who, showKind, teachBack: { followup: true }, teachBackAt: "10:30" });
      const rows = () => bw.staffSummary(lang).rows.filter(row => row.label === STR[lang].sumComplaint);
      assert.deepStrictEqual(rows(), [], [lang, who, showKind].join(" "));
      assert.ok(!bw.chartText(lang).includes(STR[lang].sumComplaint + ":"));
      state.symptom = "fever";
      assert.deepStrictEqual(rows().map(row => row.value), [bw.complaintText(lang)]);
    }
  }
  bw.resetCardSelections();
});

check("v42 review fixes: privacy, grammar, granularity, no CDN", () => {
  const js = readFileSync(join(root, "app.js"), "utf8");
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const index = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(js.includes("var privateSegment = true;"), "device TTS fallback always local-only");
  assert.ok(!js.includes("cdn.jsdelivr.net") && !index.includes("cdn.jsdelivr.net"), "no third-party audio CDN");
  assert.ok(js.includes("hasPatientDetails())"), "SW update never reloads away a card");
  assert.ok(js.includes("langPackShared"), "shared device blocks language-pack import");
  assert.strictEqual(bw.symptomSentence("en", "dizziness"), "I feel dizzy.");
  assert.strictEqual(bw.symptomSentence("en", "vision_change"), "My eyesight has changed.");
  assert.ok(!STR.en.scenarioPhrases.last_period.includes("two weeks"), "no invented period timing");
  assert.ok(!STR.en.scenarioPhrases.fasting.includes("since last night"), "no invented fasting timing");
  assert.ok(bw.answerOptionsFor("fasting_q").includes("duration:hours"), "hours-ago answer exists");
  assert.ok(bw.answerOptionsFor("pain_spread_q").includes("choice:jaw"), "jaw answer exists");
  assert.ok(bw.answerOptionsFor("meds").includes("choice:other_med"), "other-medicine answer exists");
  assert.ok(bw.answerOptionsFor("wait").includes("need_help"), "need-help answer exists");
  assert.ok(sw.includes('res.status === 206'), "range passthrough for first play");
  assert.ok(sw.includes("res.status === 404"), "404 shell fallback");
});

check("customHttp security headers ship in dist with matchable patterns", () => {
  const yml = readFileSync(join(root, "customHttp.yml"), "utf8");
  assert.ok(siteFiles.includes("customHttp.yml"), "customHttp.yml copied to dist root");
  assert.ok(yml.includes('pattern: "**/*"'), "security headers on all paths");
  assert.ok(yml.includes('pattern: "index.html"') && yml.includes('pattern: "sw.js"'),
    "no-cache patterns without leading slash");
  assert.ok(!yml.includes('pattern: "/'), "Amplify patterns match paths without leading slash");
  for (const h of ["X-Frame-Options", "Referrer-Policy", "X-Content-Type-Options"])
    assert.ok(yml.includes(h), h);
});

console.log(`\n${passed} tests passed.`);
