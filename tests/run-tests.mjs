// BridgeWords automated tests — node, no dependencies.
// Run: node tests/run-tests.mjs
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert";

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
  assert.strictEqual(Object.keys(STR.en.questions).length, 21);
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
    fr: "J'ai une douleur à la poitrine.",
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
    const urls = (text.match(/https?:\/\/[^\s"'`)<]+/g) || [])
      .filter((u) => u !== "http://www.w3.org/2000/svg");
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
  assert.strictEqual(bw.validSnapshot({ pain: "abc" }).pain, 0);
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
  assert.ok(total < 240 * 1024, `deploy payload ${total} bytes exceeds 240 KB budget`);
});

check("service worker caches exactly the deploy shell", () => {
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  for (const f of ["index.html", "styles.css", "app.js", "manifest.webmanifest", "icon.svg"]) {
    assert.ok(sw.includes(`"${f}"`), `sw.js does not cache ${f}`);
  }
  assert.ok(sw.includes("bridgewords-v7"), "cache version not bumped");
});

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
  state.symptom=null; state.area=null; state.pain=0; state.needs={};
  state.duration=null; state.emergency=null; state.answer=null;
  state.scenario=null; state.number=""; state.allergyPicks={}; state.medPicks={};
  state.who=null; state.painQuality=null; state.conditionPicks={}; state.appointment=""; state.temperature="";
  state.showText=""; state.showKind=""; state.redFlag=false; state.interpreterRequest=false; state.spellText="";
}
check("round1 answer board phrases in every language", () => {
  assert.strictEqual(Object.keys(STR.en.answers).length, 13);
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
    assert.ok(m.detail.includes("5550134"), `${l} number detail`);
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
  assert.deepStrictEqual(Object.keys(bw.SCENARIO_GROUPS).sort(),["discharge","family","pharmacy","practical","registration","rights","special","urgent"]);
  assert.strictEqual(Object.keys(STR.en.scenarioPhrases).length,43);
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
  assert.ok(sw.includes("bridgewords-v7") && sw.includes("caches.match"));
  const files=["index.html","styles.css","app.js","sw.js","manifest.webmanifest","icon.svg"];
  const total=files.reduce((a,f)=>a+readFileSync(join(root,f)).length,0);
  assert.ok(total<240*1024,`payload ${total}`);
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
  assert.ok(html.includes('aria-label="Number pad"'));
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
    assert.ok(out===null || (typeof out.pain==="number" && out.pain>=0 && out.pain<=10));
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
  assert.ok(renderAll.includes("renderRealWorld()"), "renderAll must call renderRealWorld or answer/scenario/pick panels stay empty");
});
check("audit who-for, pain quality, conditions on card in every language", () => {
  resetState(); state.who="child"; state.symptom="fever"; state.pain=6; state.painQuality="burning";
  for (const l of langs) {
    const m=buildMessage(l,{allergies:"",medications:"",allergyPicks:{},medPicks:{},conditionPicks:{diabetes:true,asthma:true}});
    assert.ok(m.detail.includes(STR[l].whoPhrases.child), `${l} who`);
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
  for (const l of langs) { const m=buildMessage(l,{}); assert.strictEqual(m.main,"38.5°C"); assert.ok(m.detail.includes("38.5°C")); }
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
  for (const id of ["emergency-strip","onboarding","onboarding-dismiss","who-chips","pain-quality-chips","condition-picks","appointment-input","appointment-show","temperature-input","temp-unit","temperature-show","share-card","start-over","speak-slow","staff-quick"])
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  assert.ok(js.includes("detectLang(navigator.languages"));
  assert.ok(js.includes("navigator.share"));
  assert.ok(js.includes("bridgewords.onboarded"));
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
  assert.ok(js.includes("if (state.deafMode) { showToStaff();"));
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
  for (const fn of ["renderChrome()", "renderTiles()", "renderRealWorld()", "renderCard()"])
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
  const mains = { en: "I fainted.", zh: "我晕倒过。", es: "Me desmayé.", fr: "Je me suis évanoui(e)." };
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
  assert.ok(html.indexOf('id="emergency-grid"') < html.indexOf('id="who-chips"'), "emergency before who");
  assert.ok(css.includes("body.clinic-mode .answer-panel{display:block"), "answer board in clinic view");
  assert.ok(js.includes("armErase"), "two-tap erase");
  assert.ok(js.includes("suppressRecentOnce"), "erase does not resurrect recent");
  assert.ok(js.includes('k.indexOf("bridgewords.") === 0'), "start over clears all keys");
  assert.ok(css.includes("@media (max-height:480px)"), "landscape rules");
  assert.ok(css.includes(".staff-overlay{overflow-y:auto}"), "overlay scrolls");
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
check("deep5 competition materials match reality", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  const article = readFileSync(join(root, "ARTICLE.md"), "utf8");
  const checklist = readFileSync(join(root, "SUBMISSION_CHECKLIST.md"), "utf8");
  assert.ok(!readme.includes("hand-checked"), "no unverifiable hand-checked claim");
  assert.ok(!article.includes("My first prototype used a translation API"), "no invented prototype history");
  assert.ok(!article.includes("Building with the AWS Amplify skill"), "no unproven Agent Toolkit claim");
  assert.ok(article.split(/\s+/).length > 500, "article 500+ words");
  assert.ok(checklist.includes("#social-good") && checklist.includes("2027-01-15"));
  assert.ok(readme.includes("Judge test"));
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
  assert.ok(js.includes('zone.setAttribute("aria-label", p.areas[area]'), "zone aria-labels");
  // number display cannot overflow 320px
  assert.ok(css.includes(".number-display{overflow-wrap:anywhere}"), "number wrap");
});

console.log(`\n${passed} tests passed.`);
