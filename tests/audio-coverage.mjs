// Check the actual message and playback queue against both published audio maps.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import app from "../app.js";
import { phrasesFor, supplementalPhrasesFor } from "../tools/phrases.mjs";

const read = file => readFileSync(new URL("../" + file, import.meta.url));
const manifest = JSON.parse(read("audio/manifest.json"));
const release = app.CACHE_VERSION.replace("bridgewords-", "");
const provenance = JSON.parse(read("audio/" + release + "-provenance.json"));
const single = JSON.parse(read("bridgewords.html").toString().split("window.__BW_CORE_AUDIO__=")[1].split(";</script>")[0]);
const initial = JSON.stringify(app.state);
const groups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const bloodNames = {
  en: ["Blood type ", ", positive.", ", negative."],
  zh: ["血型", "型，阳性。", "型，阴性。"],
  es: ["Grupo de sangre ", ", positivo.", ", negativo."],
  ar: ["فَصِيلَةُ الدَّمِ ", "، مُوجَب.", "، سَالِب."],
  fr: ["Groupe sanguin ", ", positif.", ", négatif."],
  vi: ["Nhóm máu ", ", dương tính.", ", âm tính."]
};
let messages = 0;
for (const [lang, s] of Object.entries(app.STR)) {
  const info = manifest[lang];
  const audio = read("audio/" + info.file);
  assert.equal(audio.length, info.bytes);
  assert.equal(createHash("sha256").update(audio).digest("hex"), info.sha256);
  assert.equal(audio.subarray(0, 256).includes(Buffer.from("Info")), false,
    lang + " MP3 must not carry the inaccurate Xing duration index that truncated WebKit seeks");
  assert.equal(audio.subarray(0, 256).includes(Buffer.from("Xing")), false,
    lang + " MP3 duration must be scanned from its complete frame stream");
  assert.equal(provenance.voices[lang].file, info.file);
  assert.equal(provenance.voices[lang].sha256, info.sha256);
  const portable = single[lang].clips;
  const embedded = Buffer.from(single[lang].src.split(",")[1], "base64");
  assert.doesNotMatch(embedded.subarray(0,256).toString("latin1"), /Info|Xing/);
  for (const [data, map] of [[audio, info.clips], [embedded, portable]]) {
    // All published files are constant 24 kbps. Allow for leading ID3 metadata.
    const lastEnd = Math.max(...Object.values(map).map(([start,duration]) => start + duration));
    assert.ok(lastEnd <= (data.length - 46) / 3000, lang + " final clip must fit in the recording");
  }
  assert.deepEqual(Object.keys(portable).sort(), Object.keys(info.core).sort(), lang + " stale single-file audio");
  const verify = (parts, core) => {
    for (const [name, clips] of [["hosted", info.clips], ...(core ? [["single", portable]] : [])]) {
      const queue = parts.flatMap(text =>
        app.buildSpeechQueue(app.splitSentences(text.replace(/⚠/g, "")), clips, lang));
      assert.ok(queue.length, lang + " empty message");
      for (const item of queue)
        assert.ok(item.clip?.[0] >= 0 && item.clip[1] > 0, lang + " " + name + " missing " + item.text);
      messages++;
    }
  };
  for (const question of Object.values(s.questions)) verify([question], true);
  verify([s.familyWords], true);
  assert.equal(provenance.voices[lang].caregiverSpeaker, s.familyWords);
  for (const who of ["me", "child"]) {
    const check = (params, core = false) => {
      Object.assign(app.state, JSON.parse(initial), { who }, params);
      verify(app.buildMessage(lang).speakParts, core);
    };
    for (const symptom of Object.keys(s.symptoms)) check({ symptom }, app.COMMON_SYMPTOMS.includes(symptom));
    for (const bloodType of groups) check({ bloodType }, true);
    for (const [key, options] of [["allergyPicks", s.allergyOptions], ["medPicks", s.medOptions], ["conditionPicks", s.conditions]]) {
      for (const option of Object.keys(options)) check({ [key]: { [option]: true } }, true);
      check({ [key]: Object.fromEntries(Object.keys(options).map(option => [option, true])) }, true);
    }
    for (const need of Object.keys(s.needs)) check({ needs: { [need]: true } });
    for (const scenario of Object.keys(s.scenarioPhrases)) check({ scenario });
    for (const area of Object.keys(s.areas))
      for (const bodySide of [null, "left", "right", "both", "unsure"]) check({ area, bodySide });
    for (let pain = 0; pain <= 10; ++pain) check({ pain });
    const notes = { allergyPicks: { penicillin: true }, medPicks: { insulin: true, blood_thinner: true },
      conditionPicks: { diabetes: true }, bloodType: "AB-" };
    check({ ...notes, emergency: "cant_breathe" }, true);
    check({ ...notes, showKind: "handover" }, true);
  }
  const published = phrasesFor(lang);
  for (const phrase of published) {
    const key = app.normalizeSpeechText(phrase.text);
    assert.ok(info.clips[key], lang + " missing generated phrase " + key);
    if (phrase.core) assert.deepEqual(info.core[key], info.clips[key], lang + " mismatched core phrase " + key);
  }
  const blood = supplementalPhrasesFor(lang, "caregiver-clinical").filter(p => p.key.startsWith("blood."));
  assert.deepEqual(blood.map(p => p.key.slice(6)), groups);
  const [prefix, positive, negative] = bloodNames[lang];
  const expected = groups.map(group => ({
    lookup: s.sumBlood + " · " + group,
    spoken: prefix + group.slice(0, -1) + (group.endsWith("+") ? positive : negative)
  }));
  assert.deepEqual(blood.map(p => ({ lookup: p.text, spoken: p.spokenText })), expected);
  assert.deepEqual(provenance.voices[lang].caregiverBloodTypes, expected);
  assert.equal(new Set(blood.map(p => info.clips[p.normalized][0])).size, groups.length);
}
console.log("Verified " + messages + " recorded message queues across six languages.");
