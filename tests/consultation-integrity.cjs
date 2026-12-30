// Shared consultation rules: synthetic records, no browser or real patient data.
const assert=require('node:assert/strict'),bw=require('../app.js'),{state}=bw;
let failed=0,passed=0;
function check(name,run){bw.resetCardSelections();try{run();passed++;console.log('PASS',name);}catch(e){failed++;console.error('FAIL',name,e.message);}}
const keys=q=>state.qaLog.filter(e=>e.q===q).map(e=>e.a);
check('communication requests preserve facts, records and spoken warnings after restore',()=>{
 for(const [q,a,field,value] of [['allergy','allergy:penicillin','allergyPicks',{penicillin:true}],['meds','med:blood_thinner','medPicks',{blood_thinner:true}],['diabetes_bp','condition:diabetes','conditionPicks',{diabetes:true}],['pain_score','pain:8','pain',8],['pregnant','yes','pregnantAnswer',true],['when','duration:days','duration','days']]){
  bw.resetCardSelections();bw.recordAnswer(q,a);const original=JSON.parse(JSON.stringify(state.qaLog));
  for(const help of ['dont_understand','write_down','need_help','need_interpreter']){
   state.capturedQuestion=q;state.capturedAnswer=help;bw.recordAnswer(q,help);
   assert.deepEqual(state[field],value,q+' '+help);assert.deepEqual(state.qaLog,original,q+' keeps clinical record');assert.equal(state.questionHelp[q],help);assert.equal(bw.questionState(q),'clarify');assert.equal(state.capturedAnswer,a);
   bw.applySnapshot(JSON.parse(JSON.stringify(bw.snapshotState())));assert.deepEqual(state[field],value);assert.equal(state.questionHelp[q],help);
   assert.match(bw.chartText('en'),new RegExp(bw.STR.en.answers[help].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  }
  bw.recordAnswer(q,a);assert.equal(bw.questionState(q),'answered');assert.equal(state.questionHelp[q],undefined);
 }
});
check('a request without an answer is awaiting clarification, not a clinical record',()=>{
 bw.recordAnswer('where','write_down');assert.deepEqual(state.qaLog,[]);assert.equal(bw.questionState('where'),'clarify');assert.equal(bw.questionWasAsked('where'),true);assert.equal(state.area,null);
});
check('other medicine coexists in either order and survives corrections and restore',()=>{
 for(const order of [['med:insulin','med:inhaler','choice:other_med'],['choice:other_med','med:insulin','med:inhaler']]){
  bw.resetCardSelections();order.forEach(a=>bw.recordAnswer('meds',a));assert.deepEqual(state.medPicks,{insulin:true,inhaler:true});assert.deepEqual(keys('meds'),order);
  bw.applySnapshot(JSON.parse(JSON.stringify(bw.snapshotState())));assert.deepEqual(keys('meds'),order);
  bw.recordAnswer('meds','choice:other_med',null,true);assert.deepEqual(state.medPicks,{insulin:true,inhaler:true});assert.deepEqual(keys('meds'),order.filter(a=>a!=='choice:other_med'));
  bw.recordAnswer('meds','choice:other_med',null,true);assert.equal(keys('meds').length,3);
  bw.recordAnswer('meds','unknown');assert.deepEqual(state.medPicks,{});assert.deepEqual(keys('meds'),['unknown']);
  bw.recordAnswer('meds','choice:other_med');assert.equal(state.medStatus,null);assert.deepEqual(keys('meds'),['choice:other_med']);
  bw.recordAnswer('meds','none');assert.deepEqual(keys('meds'),['none']);assert.equal(state.medStatus,'none');
 }
});
check('supported local digits normalize without accepting malformed ages',()=>{
 for(const n of ['6','٦','۶','６']){assert.equal(bw.childAgeValue(n,'months'),'6 months');assert.equal(bw.childAgeValue(n,'years'),'6 years');}
 for(const n of ['','-1','6.5','٦٫٥','6x','1e2','1000'])assert.equal(bw.childAgeValue(n,'months'),'');
 assert.equal(bw.childAgeValue('٠','years'),'0 years');assert.equal(bw.childAgeValue('٢٤٠','months'),'240 months');assert.equal(bw.childAgeValue('241','months'),'');assert.equal(bw.childAgeValue('121','years'),'');assert.equal(bw.childAgeValue('6','unknown'),'');
});
check('other medicine remains present in the summary and six-language recorded speech',()=>{
 const manifest=require('../audio/manifest.json');
 for(const who of [null,'child'])for(const lang of Object.keys(manifest)){
  bw.resetCardSelections();state.who=who;bw.recordAnswer('meds','med:insulin');bw.recordAnswer('meds','choice:other_med');
  assert.ok(bw.staffSummary(lang).rows.find(r=>r.label===bw.STR[lang].sumMeds).value.includes(bw.STR[lang].choices.other_med));
  const message=bw.buildMessage(lang),queue=message.speakParts.flatMap(text=>bw.buildSpeechQueue(bw.splitSentences(text.replace(/⚠/g,'')),manifest[lang].clips,lang));
  assert.ok(message.notes.includes(bw.STR[lang].choices.other_med));assert.ok(queue.length&&queue.every(item=>item.clip),lang+' other medicine uses complete recordings');
 }
});
console.log(passed+' integrity groups passed, '+failed+' failed.');if(failed)process.exitCode=1;
