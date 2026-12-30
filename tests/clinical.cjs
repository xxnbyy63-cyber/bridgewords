// Clinical-answer regression checks. Run with node tests/clinical.cjs.
const assert = require("node:assert/strict");
const bw = require("../app.js");
const { state, STR } = bw;
const langs = Object.keys(STR);
let passed = 0;
function check(name, run) {
  bw.resetCardSelections();
  run();
  passed++;
  console.log("PASS " + name);
}
function summaryRow(lang, label) {
  return bw.staffSummary(lang).rows.find(row => row.label === label);
}
function answerKeys(q) { return state.qaLog.filter(entry => entry.q === q).map(entry => entry.a); }

check("history distinguishes not asked, unsure, no history and unclear answers in every language", () => {
  for (const lang of langs) {
    bw.resetCardSelections();
    assert.equal(summaryRow(lang, STR[lang].sumAllergies).value, STR[lang].allergyNotAsked);
    assert.equal(summaryRow(lang, STR[lang].sumMeds).value, STR[lang].medsNotAsked);
    assert.equal(summaryRow(lang, STR[lang].conditionsLabel).value, STR[lang].conditionsNotAsked);
    bw.recordAnswer("allergy", "unknown");
    bw.recordAnswer("meds", "unknown");
    bw.recordAnswer("diabetes_bp", "not_sure");
    assert.equal(summaryRow(lang, STR[lang].sumAllergies).value, STR[lang].allergyUnknown);
    assert.equal(summaryRow(lang, STR[lang].sumMeds).value, STR[lang].medsUnknown);
    assert.equal(summaryRow(lang, STR[lang].conditionsLabel).value, STR[lang].conditionsUnknown);
    assert.ok(bw.notesText(lang).notes.includes(STR[lang].allergyUnknown));
    assert.ok(bw.notesText(lang).notes.includes(STR[lang].medsUnknown));
    bw.recordAnswer("allergy", "none");
    bw.recordAnswer("meds", "none");
    bw.recordAnswer("diabetes_bp", "choice:neither");
    assert.equal(summaryRow(lang, STR[lang].sumAllergies).value, STR[lang].allergyNone);
    assert.equal(summaryRow(lang, STR[lang].sumMeds).value, STR[lang].medsNone);
    assert.equal(summaryRow(lang, STR[lang].conditionsLabel).value, STR[lang].conditionsNeither);
    bw.recordAnswer("allergy", "dont_understand");
    bw.recordAnswer("meds", "dont_understand");
    bw.recordAnswer("diabetes_bp", "dont_understand");
    assert.equal(summaryRow(lang, STR[lang].sumAllergies).value, STR[lang].allergyNone);
    assert.equal(summaryRow(lang, STR[lang].sumMeds).value, STR[lang].medsNone);
    assert.equal(summaryRow(lang, STR[lang].conditionsLabel).value, STR[lang].conditionsNeither);
    for(const q of ["allergy","meds","diabetes_bp"])assert.equal(bw.questionState(q),"clarify");
  }
});

check("allergies, medicines and chronic illnesses retain multiple choices after restore", () => {
  const cases = [
    ["allergy", "allergy:penicillin", "allergy:latex", "allergyPicks", "penicillin", "latex"],
    ["meds", "med:insulin", "med:inhaler", "medPicks", "insulin", "inhaler"],
    ["diabetes_bp", "condition:diabetes", "condition:hypertension", "conditionPicks", "diabetes", "hypertension"]
  ];
  for (const [q, first, second, field, a, b] of cases) {
    bw.recordAnswer(q, first);
    bw.recordAnswer(q, second);
    bw.recordAnswer(q, first);
    assert.deepEqual(answerKeys(q), [first, second]);
    bw.applySnapshot(JSON.parse(JSON.stringify(bw.snapshotState())));
    assert.ok(state[field][a] && state[field][b]);
    bw.recordAnswer(q, first, null, true);
    assert.ok(!state[field][a] && state[field][b]);
    assert.deepEqual(answerKeys(q), [second]);
    bw.recordAnswer(q, second, null, true);
    assert.ok(!state[field][b]);
    assert.deepEqual(answerKeys(q), []);
  }
});

check("none and unknown exclude selected histories while unrelated illnesses survive", () => {
  state.conditionPicks = { asthma: true, epilepsy: true };
  bw.recordAnswer("diabetes_bp", "condition:diabetes");
  bw.recordAnswer("diabetes_bp", "condition:hypertension");
  bw.recordAnswer("diabetes_bp", "not_sure");
  assert.deepEqual(state.conditionPicks, { asthma: true, epilepsy: true });
  assert.deepEqual(answerKeys("diabetes_bp"), ["not_sure"]);
  bw.recordAnswer("diabetes_bp", "condition:diabetes");
  assert.deepEqual(answerKeys("diabetes_bp"), ["condition:diabetes"]);
  for (const [q, field, a, b] of [
    ["allergy", "allergyPicks", "allergy:latex", "allergy:penicillin"],
    ["meds", "medPicks", "med:insulin", "med:inhaler"]
  ]) {
    bw.recordAnswer(q, a); bw.recordAnswer(q, b);
    bw.recordAnswer(q, "none");
    assert.deepEqual(state[field], {});
    assert.deepEqual(answerKeys(q), ["none"]);
    bw.recordAnswer(q, a);
    assert.deepEqual(answerKeys(q), [a]);
    bw.recordAnswer(q, "unknown");
    assert.deepEqual(state[field], {});
    assert.deepEqual(answerKeys(q), ["unknown"]);
  }
});

check("explicitly removing a displayed patient selection updates the history and chart", () => {
  state.allergyPicks = { latex: true };
  bw.recordAnswer("allergy", "allergy:latex", null, true);
  assert.deepEqual(state.allergyPicks, {});
  assert.deepEqual(answerKeys("allergy"), []);
  for (const lang of langs) assert.ok(!summaryRow(lang, STR[lang].sumAllergies).value.includes(STR[lang].allergyOptions.latex));
});

check("pregnancy answers remain possible and corrected answers remove that warning", () => {
  bw.recordAnswer("pregnant", "yes");
  for (const lang of langs) {
    assert.ok(bw.safetyFlags(lang).includes(STR[lang].pregnancyPossible));
    assert.ok(!bw.safetyFlags(lang).includes(STR[lang].flagPregnant));
  }
  bw.applySnapshot(JSON.parse(JSON.stringify(bw.snapshotState())));
  bw.recordAnswer("pregnant", "not_sure");
  for (const lang of langs) assert.ok(!bw.safetyFlags(lang).includes(STR[lang].pregnancyPossible));
  state.emergency = "pregnant_pain";
  for (const lang of langs) assert.ok(bw.safetyFlags(lang).includes(STR[lang].flagPregnant));
});

console.log(`\n${passed} clinical regression groups passed.`);
