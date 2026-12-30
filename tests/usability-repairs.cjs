// Isolated regression journeys for the five v67 audit findings. Silent media only.
const assert=require('node:assert/strict'),{resolve}=require('node:path'),{mkdirSync}=require('node:fs'),engines=require('playwright-core');
const root=resolve(__dirname,'..'),baseline=process.argv.includes('--baseline'),source=baseline?resolve(root,'proof/v68/baseline'):root;
const release=require('node:fs').readFileSync(resolve(root,'sw.js'),'utf8').match(/bridgewords-v(\d+)/)[1];
const proof=resolve(root,'proof',baseline?'v68':'v'+release);mkdirSync(proof,{recursive:true});
async function setup(b,{width=390,height=844}={}){
 const c=await b.newContext({viewport:{width,height},locale:'zh-CN',hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(6500);const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('BridgeWords'))errors.push(m.text());});
 await p.route('**/*',r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html';return ['index.html','app.js','styles.css','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(f)?r.fulfill({path:resolve(f.startsWith('audio/')||!['index.html','app.js','styles.css'].includes(f)?root:source,f)}):r.abort();});
 await p.addInitScript(()=>{HTMLElement.prototype.requestFullscreen=()=>Promise.resolve();HTMLMediaElement.prototype.play=()=>{throw Error('Unexpected real playback');};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});document.addEventListener('DOMContentLoaded',()=>{window.playClip=(s,c,r,t,done)=>{window.completeRepairClip=done;speechStarted();};});});
 await p.goto('http://127.0.0.1/');await p.waitForFunction(()=>audioManifest&&document.querySelector('#symptom-grid').children.length);await p.evaluate(()=>{window.playClip=(s,c,r,t,done)=>{window.completeRepairClip=done;speechStarted();};});return{c,p,errors};
}
async function question(p,q){await p.evaluate(()=>document.querySelectorAll('#clinic-questions details').forEach(d=>d.open=true));await p.locator('#clinic-questions [data-focus-key="question-'+q+'"]').click();}
const answer=(p,key)=>p.locator('[data-focus-key="capture-'+key+'"]');
async function ordinaryIntegrity(b){const{c,p,errors}=await setup(b);try{
 await p.locator('#view-clinic').click();await question(p,'allergy');await answer(p,'allergy:penicillin').click();const log=await p.evaluate(()=>JSON.stringify(state.qaLog));await answer(p,'dont_understand').click();
 assert.equal(await p.evaluate(()=>state.allergyPicks.penicillin),true,'asking for help must preserve the recorded allergy');assert.equal(await p.evaluate(()=>JSON.stringify(state.qaLog)),log);assert.equal(await p.locator('#clinic-question-help').isVisible(),true);assert.match(await p.locator('#clinic-question-help').innerText(),/听不懂/);assert.equal(await p.evaluate(()=>questionState('allergy')),'clarify');
 await question(p,'meds');await answer(p,'med:insulin').click();await answer(p,'med:inhaler').click();await answer(p,'choice:other_med').click();
 assert.deepEqual(await p.evaluate(()=>Object.keys(state.medPicks).sort()),['inhaler','insulin']);assert.equal(await answer(p,'choice:other_med').getAttribute('aria-pressed'),'true');
 const summary=await p.evaluate(()=>staffSummary('en').rows.find(r=>r.label===STR.en.sumMeds).value);assert.match(summary,/insulin/);assert.match(summary,/Another medicine/);
 await p.reload();await p.waitForFunction(()=>document.querySelector('#symptom-grid').children.length);await p.locator('#restored-continue').click();assert.deepEqual(await p.evaluate(()=>[state.allergyPicks.penicillin,state.questionHelp.allergy,Object.keys(state.medPicks).sort(),state.qaLog.some(e=>e.a==='choice:other_med')]),[true,'dont_understand',['inhaler','insulin'],true]);
 await p.locator('#view-clinic').click();await question(p,'allergy');assert.equal(await p.locator('#clinic-question-help').isVisible(),true);await answer(p,'unknown').click();assert.deepEqual(await p.evaluate(()=>state.allergyPicks),{});assert.equal(await p.evaluate(()=>state.questionHelp.allergy),undefined);assert.equal(await p.locator('#clinic-question-help').isVisible(),false);
 await question(p,'meds');await answer(p,'none').click();assert.deepEqual(await p.evaluate(()=>state.medPicks),{});assert.equal(await p.evaluate(()=>state.qaLog.some(e=>e.a==='choice:other_med')),false);assert.deepEqual(errors,[]);
 }finally{await c.close();}}
async function hiddenControls(b){const{c,p,errors}=await setup(b);try{
 await p.locator('#settings-menu>summary').click();for(const id of ['install-app','voice-test'])if(await p.locator('#'+id).evaluate(e=>e.hidden))assert.equal(await p.locator('#'+id).isVisible(),false,id+' honors hidden');await p.locator('#settings-menu>summary').click();
 await p.locator('#view-clinic').click();for(const q of ['allergy','meds','where']){await question(p,q);assert.equal(await p.locator('#capture-child').isVisible(),false,'child form only belongs to child question');}
 await question(p,'child_weight_q');assert.equal(await p.locator('#capture-child').isVisible(),true);await p.locator('#view-patient').click();
 await p.evaluate(()=>{document.querySelector('#date-temp-fold').open=true;document.querySelector('#more-panel').open=true;});
 for(const id of ['appointment-clear','temperature-clear','interpreter-call','langpack-remove'])assert.equal(await p.locator('#'+id).isVisible(),false,id+' empty state stays hidden');
 await p.locator('#interpreter-phone').fill('5550123');assert.equal(await p.locator('#interpreter-call').isVisible(),true);assert.equal(await p.locator('#interpreter-call').getAttribute('href'),'tel:5550123');await p.locator('#interpreter-phone').fill('');assert.equal(await p.locator('#interpreter-call').isVisible(),false);
 assert.deepEqual(errors,[]);
 }finally{await c.close();}}
async function enlargedIntegrityAndDigits(b){const{c,p,errors}=await setup(b);try{
 await p.locator('#sticky-show').click();await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));await p.locator('#staff-ask-entry').click();await p.locator('#handoff-more-questions').click();await p.locator('#handoff-all-questions [data-question-key="meds"]').click();
 const a=key=>p.locator('[data-focus-key="handoff-'+key+'"]');for(const key of ['choice:other_med','med:insulin','med:inhaler'])await a(key).click();assert.deepEqual(await p.evaluate(()=>Object.keys(state.medPicks).sort()),['inhaler','insulin']);assert.equal(await a('choice:other_med').getAttribute('aria-pressed'),'true');await p.locator('#handoff-help-request').click();assert.deepEqual(await p.evaluate(()=>Object.keys(state.medPicks).sort()),['inhaler','insulin']);
 await p.locator('#staff-speak-slow').click();await p.locator('#handoff-more-questions').click();await p.locator('#handoff-all-questions [data-question-key="child_weight_q"]').click();
 for(const [lang,n] of [['ar','٦'],['ar','۶'],['zh','６'],['en','6']]){
  if(await p.locator('#staff-overlay').getAttribute('data-handoff-stage')==='review')await p.locator('#handoff-ask-again').click();await p.evaluate(lang=>{state.patientLang=lang;fillStaffOverlay();},lang);await p.selectOption('#handoff-child-age-unit','months');await p.fill('#handoff-child-age',n);await p.fill('#handoff-child-weight','10');await p.locator('#staff-speak').click();assert.equal(await p.locator('#staff-overlay').getAttribute('data-handoff-stage'),'review',n+' saves');assert.equal(await p.evaluate(()=>state.childAge),'6 months');
 }
 await p.locator('#handoff-ask-again').click();await p.fill('#handoff-child-age','6.5');await p.locator('#staff-speak').click();assert.equal(await p.locator('#handoff-child-age').getAttribute('aria-invalid'),'true');assert.match(await p.locator('#handoff-child-error').innerText(),/240/);assert.equal(await p.inputValue('#handoff-child-weight'),'10');assert.equal(await p.evaluate(()=>state.childAge),'6 months');
 await p.fill('#handoff-child-age','٦');await p.fill('#handoff-child-weight','151');await p.locator('#staff-speak').click();assert.equal(await p.locator('#handoff-child-weight').getAttribute('aria-invalid'),'true');assert.equal(await p.locator('#handoff-child-age').getAttribute('aria-invalid'),'false');assert.match(await p.locator('#handoff-child-error').innerText(),/150/);assert.equal(await p.inputValue('#handoff-child-age'),'٦');
 await p.fill('#handoff-child-weight','10');await p.locator('#staff-speak').click();assert.equal(await p.locator('#handoff-child-error').isVisible(),false);await p.evaluate(()=>hideStaff());await p.locator('#view-clinic').click();await question(p,'child_weight_q');await p.fill('#capture-child-age','۶');await p.selectOption('#capture-child-age-unit','years');await p.fill('#capture-child-weight','10');await p.locator('#capture-child-save').click();assert.equal(await p.evaluate(()=>state.childAge),'6 years');assert.equal(await p.locator('#capture-child-age').evaluate(e=>e.validity.patternMismatch),false);assert.deepEqual(errors,[]);
 }finally{await c.close();}}
async function narrowToolbar(b){const{c,p,errors}=await setup(b,{width:320,height:568});try{
 for(const lang of ['ar','fr','es','vi','en','zh']){
  await p.evaluate(lang=>{document.documentElement.style.fontSize='200%';state.patientLang=lang;state.clinicLang=lang==='en'?'fr':'en';renderAll();showToStaff(true);},lang);await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));
  for(const key of [null,'when']){
   if(key)await p.locator('#handoff-questions [data-question-key="when"]').click();
   const m=await p.locator('#staff-overlay>.staff-toolbar button').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return{id:e.id,r:r.toJSON(),over:e.scrollWidth-e.clientWidth,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};}));
   for(const e of m)assert.ok(e.r.top>=0&&e.r.bottom<=568&&e.r.left>=0&&e.r.right<=320&&e.r.height>=44&&e.over<=1&&e.hit,lang+' toolbar '+JSON.stringify(m));
  }
  await p.evaluate(()=>hideStaff());
 }
 assert.deepEqual(errors,[]);
 }finally{await c.close();}}
async function readableAnswer(p){const scroll=await p.locator('#staff-scroll').boundingBox();assert.ok(scroll.height>=96,'answer area keeps useful height: '+JSON.stringify(scroll));const button=p.locator('[data-focus-key="handoff-area:chest"]');await button.scrollIntoViewIfNeeded();const m=await button.evaluate(e=>{const r=e.getBoundingClientRect(),s=document.querySelector('#staff-scroll').getBoundingClientRect();return{r:r.toJSON(),s:s.toJSON(),hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};});assert.ok(m.r.top>=m.s.top-1&&m.r.bottom<=m.s.bottom+1&&m.hit,'complete answer button receives taps '+JSON.stringify(m));
 const controls=await p.locator('.staff-controls>button,#staff-overlay>.staff-toolbar button').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return{id:e.id,r:r.toJSON(),hit:[[.12,.5],[.5,.5],[.88,.5],[.5,.12],[.5,.88]].every(([x,y])=>e.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y)))};}));for(const e of controls)assert.ok(e.r.height>=44&&e.r.bottom<=320+1&&e.r.top>=0&&e.hit,JSON.stringify(e));}
async function shortLandscape(b,name){const{c,p,errors}=await setup(b,{width:568,height:320});try{
 for(const [patient,clinic] of [['fr','es'],['es','fr'],['ar','fr'],['vi','es'],['zh','en'],['en','ar']])for(const scale of [100,200,400]){
  await p.evaluate(({patient,clinic,scale})=>{state.patientLang=patient;state.clinicLang=clinic;state.question='where';document.documentElement.style.fontSize=scale+'%';renderAll();showToStaff(true);openHandoffQuestion('where');},{patient,clinic,scale});await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));await readableAnswer(p);
  await p.evaluate(()=>toggleSpeechPause());await readableAnswer(p);await p.evaluate(()=>toggleSpeechPause());await p.evaluate(()=>completeRepairClip(true));await readableAnswer(p);
  if(patient==='fr'&&scale===400)await p.screenshot({path:resolve(proof,name+'-'+(baseline?'before':'after')+'-landscape.png')});
  await p.evaluate(()=>{speechSession.active=false;speechSession.paused=false;speechSession.status='Audio unavailable';speechSession.retry=()=>{};renderSpeechPlayer();});await readableAnswer(p);
  await p.locator('[data-focus-key="handoff-area:chest"]').click();assert.equal(await p.evaluate(()=>state.area),'chest');await p.evaluate(()=>{hideStaff();resetCardSelections();});
 }
 assert.deepEqual(errors,[]);
 }finally{await c.close();}}
(async()=>{let failures=0;const names=process.argv.slice(2).filter(a=>!a.startsWith('--'));for(const name of names.length?names:['chromium','firefox','webkit']){const b=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});try{for(const fn of process.argv.includes('--toolbar')?[narrowToolbar]:[ordinaryIntegrity,hiddenControls,enlargedIntegrityAndDigits,narrowToolbar,shortLandscape]){try{await fn(b,name);console.log('PASS',name,fn.name);}catch(e){failures++;console.error('FAIL',name,fn.name,e.stack);}}}finally{await b.close();}}if(failures)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1;});
