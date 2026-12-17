// Enumerate every fixed sentence BridgeWords can speak, per language.
// Used by tools/generate-audio.py to pre-generate built-in voice audio.
// Keep in sync with buildMessage()/notesText() sentence composition in app.js.
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { STR } = require(join(root, "app.js"));

function fill(t, vars) {
  return t.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ""));
}
export function normalizeSpeechText(text) {
  return String(text)
    .replace(/[⚠️\u2066\u2069]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?。！？:：]+$/u, "")
    .toLowerCase();
}

export function phrasesFor(lang) {
  const s = STR[lang];
  const out = new Map(); // normalized -> {text, core}
  const add = (text, core = false) => {
    if (!text) return;
    const clean = String(text).replace(/⚠/g, "").trim();
    const key = normalizeSpeechText(clean);
    if (key && !out.has(key)) out.set(key, { text: clean, core });
    else if (key && core) out.get(key).core = true;
  };
  const dict = (obj, core = false) => Object.values(obj || {}).forEach((v) => add(v, core));
  const filled = (template, dictObj, varName, core = false) =>
    Object.values(dictObj || {}).forEach((v) => add(fill(template, { [varName]: v }), core));

  dict(s.emergency, true);
  dict(s.answers, true);
  dict(s.questions);
  dict(s.scenarioPhrases);
  filled(s.symptomSentence, s.symptoms, "symptom");
  add(s.symptoms.fainted + (lang === "zh" ? "。" : "."));
  filled(s.areaSentence, s.areas, "area");
  filled(s.durationSentence, s.durations, "duration");
  for (let n = 0; n <= 10; n++) add(fill(s.painSentence, { n }));
  filled(s.painQualitySentence, s.painQuality, "quality");
  filled(s.needSentence, s.needs, "needs");
  filled(s.allergySentence, s.allergyOptions, "value");
  filled(s.medSentence, s.medOptions, "value");
  filled(s.conditionSentence, s.conditions, "value");
  for (const b of ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    add(fill(s.bloodSentence, { value: b }));
  dict(s.whoPhrases);
  filled(s.interpreterPhrase, s.langNames, "language");
  filled(s.capturedAnswer, s.answers, "answer");
  for (const k of ["help", "noSymptom", "redFlagPhrase", "trustLine", "handoverSentence",
    "typedDetail", "addressDetail", "spellDetail", "allergyNone", "allergyUnknown",
    "medsNone", "medsUnknown"])
    add(s[k], k === "help" || k === "noSymptom");
  return [...out.values()];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const all = {};
  for (const lang of Object.keys(STR)) {
    all[lang] = phrasesFor(lang);
    console.error(lang, all[lang].length, "core", all[lang].filter((p) => p.core).length);
  }
  console.log(JSON.stringify(all));
}
