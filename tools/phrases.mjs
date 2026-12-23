// Enumerate every fixed sentence BridgeWords can speak, per language.
// Used by tools/generate-audio.py to pre-generate built-in voice audio.
// Keep in sync with buildMessage()/notesText() sentence composition in app.js.
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { STR, SPEECH_FRAGMENTS, COMMUNICATION_COPY, CAREGIVER_TEACHBACK_COPY, COMMON_SYMPTOMS,
  emergencyPhrase, templatePrefix, symptomSentence } = require(join(root, "app.js"));

function fill(t, vars) {
  return t.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ""));
}
export function normalizeSpeechText(text) {
  // Keep byte-identical with normalizeSpeechText in app.js.
  return String(text)
    .replace(/[⚠\u2066\u2069]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.!?。！？؟:：;؛,،])/g, "$1")
    .replace(/([:：])\s+/g, "$1")
    .trim()
    .replace(/[.!?。！？؟:：;؛,،\s]+$/, "")
    .toLowerCase();
}

/* Display keeps inclusive slash forms (seguro/a, اتصل/اتصلي,
   évanoui(e)); the recording reads ONE form, never both. */
export function spokenForm(text) {
  return String(text)
    // No-space slash forms are gender/pronoun variants: read one.
    .replace(/([\p{L}]+)\/([\p{L}]+)/gu, "$1")
    .replace(/\(e\)/g, "");
}
export function phrasesFor(lang) {
  const s = STR[lang];
  const out = new Map(); // normalized -> {text, core}
  const add = (text, core = false) => {
    if (!text) return;
    const clean = String(text).replace(/⚠/g, "").trim();
    const key = normalizeSpeechText(clean);
    if (key && !out.has(key)) {
      const item = { text: clean, core };
      const spoken = spokenForm(clean);
      if (spoken !== clean) item.spokenText = spoken;
      out.set(key, item);
    } else if (key && core) out.get(key).core = true;
  };
  const dict = (obj, core = false) => Object.values(obj || {}).forEach((v) => add(v, core));
  const filled = (template, dictObj, varName, core = false) =>
    Object.values(dictObj || {}).forEach((v) => add(fill(template, { [varName]: v }), core));

  dict(s.emergency, true);
  dict(s.answers, true);
  for (const key of Object.keys(s.emergency)) add(emergencyPhrase(lang, key, "child"), true);
  for (const key of ["repeat", "dont_understand", "check", "interpreter"])
    add(COMMUNICATION_COPY[lang][key], true);
  dict(s.questions, true);
  dict(s.choices);
  dict(s.scenarioPhrases);
  for (const key of Object.keys(s.symptoms)) add(symptomSentence(lang, key), COMMON_SYMPTOMS.includes(key));
  filled(s.areaSentence, s.areas, "area");
  filled(s.durationSentence, s.durations, "duration");
  for (let n = 0; n <= 10; n++) add(fill(s.painSentence, { n }));
  filled(s.painQualitySentence, s.painQuality, "quality");
  filled(s.needSentence, s.needs, "needs");
  filled(s.allergySentence, s.allergyOptions, "value", true);
  filled(s.medSentence, s.medOptions, "value", true);
  filled(s.conditionSentence, s.conditions, "value", true);
  // Item-only clips: multi-item lists speak the category prefix once
  // and then each item (see decompose() in app.js), instead of
  // repeating the whole single-item sentence per item.
  dict(s.needs);
  dict(s.allergyOptions, true);
  dict(s.medOptions, true);
  dict(s.conditions, true);
  dict(s.teachBackItems);
  // Caregiver list category labels, spoken once before the items.
  for (const k of ["sumAllergies", "sumMeds", "sumConditions", "sumNeeds"]) add(s[k], k !== "sumNeeds");
  for (const phrase of [...supplementalPhrasesFor(lang, "blood-types"),
    ...supplementalPhrasesFor(lang, "caregiver-clinical")]) {
    add(phrase.text, phrase.core ?? true);
    out.get(phrase.normalized).spokenText = phrase.spokenText;
  }
  for (const [who, text] of Object.entries(s.whoPhrases)) add(text, who !== "me");
  add(s.familyWords, true);
  filled(s.interpreterPhrase, s.langNames, "language");
  filled(s.capturedAnswer, s.answers, "answer");
  for (const k of ["help", "noSymptom", "redFlagPhrase", "trustLine", "handoverSentence",
    "typedDetail", "addressDetail", "spellDetail", "allergyNone", "allergyUnknown",
    "medsNone", "medsUnknown"])
    add(s[k], !["redFlagPhrase", "trustLine", "typedDetail", "addressDetail", "spellDetail"].includes(k));
  // Teach-back confirmation: single-item sentences (multi-item lists
  // decompose into these in buildSpeechQueue) + the thank-you tail.
  filled(s.teachBackConfirm.split(/[.!?。！？؟]/)[0] + ".", s.teachBackItems, "items");
  for (const phrase of supplementalPhrasesFor(lang, "caregiver-teachback")) add(phrase.text);
  const tail = s.teachBackConfirm.split(/[.!?。！？؟]/).map((x) => x.trim()).filter(Boolean).pop();
  if (tail && !tail.includes("{")) add(tail + ".");
  // Spoken template prefixes: announce the category before a
  // free-text item ("Allergies:" + typed name), and lead digit
  // composition for numbers/temperatures.
  for (const tpl of [s.needSentence, s.allergySentence, s.medSentence,
    s.conditionSentence, s.teachBackConfirm, s.numberSentence, s.tempSentence])
    add(templatePrefix(tpl).replace(/[:：]\s*$/, ""));
  // Digits + decimal point + temperature units, composed digit by
  // digit at playback (numbers, temperatures, phone-style digits).
  for (let d = 0; d <= 9; d++) add(String(d));
  // Child sentence fragments around {age}/{weight} for digit
  // composition ("My child is" + 5 + "weight" + 20 + "kg").
  for (const f of s.childSentence.split(/\{\w+\}/)) {
    const t = f.replace(/[.!?。！？؟,،]+\s*$/, "").trim();
    if (t) add(t);
  }
  const frag = SPEECH_FRAGMENTS[lang];
  if (frag) { add(frag.point); add(frag.celsius); add(frag.fahrenheit); }
  return [...out.values()];
}

function caregiverPhrasesFor(lang) {
  const s = STR[lang];
  const phrases = [];
  const end = lang === "zh" ? "。" : ".";
  const pause = { zh: "，", ar: "، " }[lang] || ", ";
  // Keep the exact card as the lookup key. Read separators as pauses and
  // pronounce signs and pain scores in words rather than as punctuation.
  const add = (key, text, core, spokenText) => {
    const spoken = spokenText || text.split(" · ").join(pause)
      .replace(/\s*\/\s*/g, pause).replace(/[.。]?$/, end);
    phrases.push({ key, text, core, normalized: normalizeSpeechText(text), spokenText: spoken });
  };
  const labels = { fainted: s.faintLabel, vision_change: s.sightLabel, urination_pain: s.urineLabel, nausea: s.nauseaLabel };
  for (const [key, value] of Object.entries(s.symptoms))
    add("symptom." + key, s.sumComplaint + " · " + (labels[key] || value) + end, COMMON_SYMPTOMS.includes(key));
  for (const [group, label, options] of [["allergy", s.sumAllergies, s.allergyOptions],
    ["med", s.sumMeds, s.medOptions], ["condition", s.sumConditions, s.conditions], ["need", s.sumNeeds, s.needs]])
    for (const [key, value] of Object.entries(options))
      add(group + "." + key, label + " · " + value, group !== "need");
  for (const phrase of supplementalPhrasesFor(lang, "caregiver-blood-types"))
    add("blood." + phrase.key, phrase.text, true, phrase.spokenText);
  const score = {
    en: "{n} out of ten", zh: "满分十分，{n}分", es: "{n} de diez",
    ar: "{n} من عشرة", fr: "{n} sur dix", vi: "{n} trên mười"
  }[lang];
  for (let n = 0; n <= 10; n++) {
    const spoken = fill(score, { n: lang === "zh" && n === 10 ? "十" : n });
    add("pain." + n, s.sumPain + " · " + n + "/10", false, s.sumPain + pause + spoken + end);
  }
  for (const [key, value] of Object.entries(s.areas)) {
    const area = s.sumArea + " · " + value;
    add("area." + key, area, false);
    for (const side of ["Left", "Right", "Both", "Unsure"])
      add("area." + key + "." + side, area + " · " + s["body" + side], false);
  }
  return phrases;
}

export function supplementalPhrasesFor(lang, group) {
  const s = STR[lang];
  if (group === "caregiver-clinical") return caregiverPhrasesFor(lang);
  if (group === "blood-types" || group === "caregiver-blood-types") {
    // The displayed label must remain the lookup key. Many speech engines
    // drop a trailing minus sign, so explicitly say the Rh result.
    const signs = {
      en: ["positive", "negative"], zh: ["阳性", "阴性"],
      es: ["positivo", "negativo"], ar: ["موجب", "سالب"],
      fr: ["positif", "négatif"], vi: ["dương tính", "âm tính"]
    }[lang];
    return ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(key => {
      const letters = key.slice(0, -1);
      const sign = signs[key.endsWith("+") ? 0 : 1];
      const caregiver = group === "caregiver-blood-types";
      const text = caregiver ? s.sumBlood + " · " + key : fill(s.bloodSentence, { value: key });
      const value = lang === "zh" ? letters + "型，" + sign : letters + ", " + sign;
      const spokenText = lang === "ar"
        ? (caregiver ? "فَصِيلَةُ الدَّمِ " : "فَصِيلَةُ دَمِي ") + letters + "، " + (key.endsWith("+") ? "مُوجَب." : "سَالِب.")
        : caregiver ? s.sumBlood + (lang === "zh" ? value + "。" : " " + value + ".")
          : fill(s.bloodSentence, { value });
      return { key, text, normalized: normalizeSpeechText(text), spokenText, replace: !caregiver };
    });
  }
  const keys = {
    "caregiver-urgent": ["urgentPatient", "patientBreath", "patientFaint", "patientPregnancy",
      "patientStroke", "patientSeizure", "patientRisk"],
    communication: ["repeat", "dont_understand", "check", "interpreter"],
    "current-copy": ["trustLine", "allergyUnknown", "medsUnknown"],
    "caregiver-speaker": ["familyWords"],
    "caregiver-teachback": ["medicine", "warning", "followup", "cost"]
  }[group];
  if (!keys) throw new Error("Unknown supplemental phrase group " + group);
  if (group === "caregiver-teachback") {
    const copy = CAREGIVER_TEACHBACK_COPY[lang];
    return keys.map(key => {
      const text = fill(copy.template.split(/[.!?。！？؟]/)[0] + (lang === "zh" ? "。" : "."),
        { items: copy.items[key] });
      return { key, text, normalized: normalizeSpeechText(text) };
    });
  }
  const copy = group === "communication" ? COMMUNICATION_COPY[lang] : s;
  return keys.map(key => ({ key, text: copy[key], normalized: normalizeSpeechText(copy[key]) }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = {};
  const supplement = process.argv.indexOf("--supplement");
  for (const lang of Object.keys(STR)) {
    all[lang] = supplement < 0 ? phrasesFor(lang) : supplementalPhrasesFor(lang, process.argv[supplement + 1]);
    console.error(lang, all[lang].length, "core", all[lang].filter((p) => p.core).length);
  }
  console.log(JSON.stringify(all));
}
