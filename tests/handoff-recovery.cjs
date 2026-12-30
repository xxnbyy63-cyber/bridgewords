// Synthetic Q&A recovery and form tests. No real speech, fullscreen or patient data.
const assert=require('node:assert/strict'),{resolve}=require('node:path'),engines=require('playwright-core');
const root=resolve(__dirname,'..');
async function setup(browser,{patient='zh',clinic='en',width=390,height=844,scale=100}={}){
 const context=await browser.newContext({viewport:{width,height},locale:'zh-CN',hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(7000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html';return ['index.html','app.js','styles.css','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(f)?r.fulfill({path:resolve(root,f)}):r.abort();});
 await page.addInitScript(()=>{window.recoveryCalls=[];HTMLElement.prototype.requestFullscreen=()=>Promise.resolve();HTMLMediaElement.prototype.play=()=>{throw Error('Unexpected real media');};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});});
 await page.goto('http://127.0.0.1/');await page.waitForFunction(()=>document.querySelector('#symptom-grid').children.length);
 await page.evaluate(({patient,clinic,scale})=>{Object.assign(state,{patientLang:patient,clinicLang:clinic,symptom:'headache'});document.documentElement.style.fontSize=scale+'%';window.speakSegments=(parts,lang,rate,source)=>recoveryCalls.push({parts,lang,rate,source});renderAll();},{patient,clinic,scale});
 await page.locator('#sticky-show').click();await page.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));await page.locator('#staff-ask-entry').click();
 return {page,context,errors};
}
const stage=p=>p.locator('#staff-overlay').getAttribute('data-handoff-stage');
const answer=(p,k)=>p.locator('[data-focus-key="handoff-'+k+'"]');
async function proof(p,name){if(process.env.BRIDGEWORDS_UX_PROOF)await p.screenshot({path:resolve(root,'proof/v67-'+name+'.png')});}
async function choose(p,key){
 const current=await stage(p);if(current==='review')await p.locator('#staff-speak').click();else if(current!=='choose')await p.locator('#staff-speak-slow').click();
 await p.selectOption('#handoff-question-filter','all');
 let q=p.locator('#handoff-question-picker [data-question-key="'+key+'"]');if(!await q.isVisible())await p.locator('#handoff-more-questions').click();await q.click();
}
async function controls(p){
 const data=await p.locator('#staff-overlay>.staff-toolbar button,.staff-controls>button').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return{id:e.id,r:r.toJSON(),overflow:e.scrollWidth-e.clientWidth,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),w:innerWidth,h:innerHeight};}));
 for(const b of data)assert.ok(b.r.left>=-1&&b.r.right<=b.w+1&&b.r.top>=-1&&b.r.bottom<=b.h+1&&b.r.height>=44&&b.overflow<=1&&b.hit,JSON.stringify(data));
}
async function sameLanguage(browser){
 for(const lang of ['en','zh','es','ar','fr','vi']){
  const {page,context,errors}=await setup(browser,{patient:lang,clinic:lang});try{
   await choose(page,'when');await answer(page,'duration:days').click();assert.equal(await stage(page),'review');
   assert.equal(await page.locator('#handoff-recorded').innerText(),await page.evaluate(()=>STR[state.patientLang].durations.days));
   assert.equal(await page.locator('#handoff-recorded>span').count(),1);await controls(page);assert.deepEqual(errors,[]);
   if(lang==='zh')await proof(page,'same-language-review');
  }finally{await context.close();}
 }
}
async function recoveryAndRevisit(browser){
 const {page,context,errors}=await setup(browser);try{
  await choose(page,'when');await answer(page,'duration:days').click();const qa=await page.evaluate(()=>JSON.stringify(state.qaLog));
  await page.locator('#staff-speak').click();const calls=await page.evaluate(()=>recoveryCalls.length);await choose(page,'when');
  assert.equal(await stage(page),'review');assert.equal(await page.evaluate(()=>recoveryCalls.length),calls,'viewing an answer does not replay the question');
  await page.locator('#handoff-ask-again').click();assert.equal(await stage(page),'answer');assert.equal(await page.evaluate(()=>recoveryCalls.length),calls+1);
  await page.locator('#staff-speak-slow').click();assert.equal(await page.locator('#handoff-review-last').isVisible(),true,'previous answer remains available after a re-ask');
  await page.locator('#handoff-review-last').click();await page.locator('#staff-speak-slow').click();
  await page.locator('#handoff-help-request').click();assert.equal(await stage(page),'clarify');assert.equal(await page.locator('#handoff-recorded').isVisible(),false);
  await proof(page,'clarification');
  assert.equal(await page.evaluate(()=>JSON.stringify(state.qaLog)),qa,'requesting help preserves existing facts');
  await page.locator('#handoff-help-write').click();assert.equal(await page.evaluate(()=>state.questionHelp.when),'write_down');
  await page.locator('#handoff-help-interpreter').click();assert.equal(await page.evaluate(()=>state.questionHelp.when),'need_interpreter');
  await page.evaluate(()=>{const s=JSON.parse(JSON.stringify(snapshotState()));resetCardSelections();applySnapshot(s);renderAll();fillStaffOverlay();});
  assert.equal(await page.evaluate(()=>state.questionHelp.when),'need_interpreter');await controls(page);
  await page.locator('#staff-speak').click();assert.equal(await stage(page),'answer');await answer(page,'duration:today').click();
  assert.equal(await page.evaluate(()=>state.questionHelp.when),undefined);assert.equal(await page.evaluate(()=>questionState('when')),'answered');
  await choose(page,'pregnant');const n=await page.evaluate(()=>recoveryCalls.length);await page.locator('#handoff-help-request').click();assert.equal(await page.evaluate(()=>recoveryCalls.length),n,'private help stays silent');
  await choose(page,'wait');await answer(page,'need_help').click();assert.equal(await stage(page),'clarify');assert.equal(await page.evaluate(()=>state.qaLog.some(e=>e.q==='wait')),false,'a generic help request is not recorded as a completed answer');
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}
async function specialAnswers(browser){
 const {page,context,errors}=await setup(browser);try{
  await choose(page,'pain_score');assert.equal(await page.evaluate(()=>state.pain),null);assert.match(await page.locator('.pain-endpoints').innerText(),/0.*10/s);
  await proof(page,'pain-answer');
  await page.locator('#handoff-help-request').click();assert.equal(await page.evaluate(()=>state.pain),null);await page.locator('#staff-speak').click();
  await answer(page,'not_sure').click();assert.equal(await stage(page),'review');assert.equal(await page.evaluate(()=>state.pain),null);
  await page.locator('#handoff-ask-again').click();await page.locator('[data-focus-key="handoff-pain-0"]').click();assert.equal(await page.evaluate(()=>state.pain),0);
  await choose(page,'child_weight_q');await page.locator('#staff-speak').click();assert.equal(await page.locator('#handoff-child-error').isVisible(),true);
  await proof(page,'child-form');
  assert.equal(await page.evaluate(()=>state.qaLog.some(e=>e.q==='child_weight_q')),false);
  await page.fill('#handoff-child-age','6');await page.selectOption('#handoff-child-age-unit','months');await page.selectOption('#handoff-child-unit','lb');await page.fill('#handoff-child-weight','22');await page.locator('#staff-speak').click();
  assert.equal(await stage(page),'review');assert.equal(await page.evaluate(()=>state.childAge),'6 months');assert.equal(await page.evaluate(()=>Number(state.childWeight)),10);
  assert.match(await page.locator('#handoff-recorded').innerText(),/6/);await controls(page);
  await page.locator('#handoff-ask-again').click();await page.selectOption('#handoff-child-unit','kg');await page.fill('#handoff-child-weight','151');await page.locator('#staff-speak').click();assert.equal(await page.locator('#handoff-child-weight').getAttribute('aria-invalid'),'true');assert.equal(await page.evaluate(()=>Number(state.childWeight)),10);
  await choose(page,'allergy');await answer(page,'allergy:penicillin').click();await answer(page,'allergy:latex').click();await page.locator('#handoff-other-allergy').click();
  assert.equal(await stage(page),'clarify');assert.equal(await page.evaluate(()=>state.allergyPicks.penicillin&&state.allergyPicks.latex),true);
  await proof(page,'other-allergy-form');
  await page.locator('#staff-speak').click();assert.equal(await page.locator('#handoff-allergy-error').isVisible(),true);
  const original='测试药 Ω 123';await page.fill('#handoff-allergy-original',original);await page.locator('#staff-speak').click();
  assert.equal(await stage(page),'review');assert.equal(await page.evaluate(()=>state.allergyText),original);assert.equal(await page.evaluate(()=>state.allergyPicks.penicillin&&state.allergyPicks.latex),true);assert.match(await page.locator('#handoff-recorded').innerText(),/测试药 Ω 123/);
  await page.evaluate(()=>{const s=JSON.parse(JSON.stringify(snapshotState()));resetCardSelections();applySnapshot(s);renderAll();fillStaffOverlay();});
  assert.equal(await page.evaluate(()=>state.allergyText),original);assert.equal(await page.evaluate(()=>questionState('allergy')),'answered');
  assert.equal(await page.evaluate(()=>{state.sharedCard=true;const safe=JSON.stringify(snapshotState());state.sharedCard=false;return safe.includes('测试药 Ω 123');}),false,'original name follows existing private-note sharing rules');
  await choose(page,'allergy');assert.equal(await stage(page),'review');await page.locator('#staff-speak-slow').click();await answer(page,'none').click();await page.locator('#staff-speak').click();assert.equal(await page.evaluate(()=>state.allergyText),'');assert.deepEqual(await page.evaluate(()=>state.allergyPicks),{});
  await page.locator('#staff-finish').click();await page.locator('#visit-new').click();await page.locator('#visit-new').click();
  assert.deepEqual(await page.evaluate(()=>['handoff-child-age','handoff-child-weight','handoff-allergy-original'].map(id=>document.getElementById(id).value)),['','',''],'changing patient clears hidden form drafts too');
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}
async function filtersAndLayout(browser){
 for(const config of [{width:320,height:640,scale:200,patient:'ar',clinic:'en'},{width:844,height:390,scale:150,patient:'zh',clinic:'en'}]){
  const {page,context,errors}=await setup(browser,config);try{
   await page.selectOption('#handoff-question-filter','answered');assert.equal(await page.locator('#handoff-filter-empty').isVisible(),true);
   await choose(page,'when');await page.locator('#staff-speak-slow').click();await choose(page,'pregnant');await page.locator('#handoff-help-request').click();await controls(page);
   await page.locator('#staff-speak-slow').click();await page.selectOption('#handoff-question-filter','attention');await page.locator('#handoff-more-questions').click();
   const keys=await page.locator('#handoff-question-picker [data-question-key]').evaluateAll(es=>es.map(e=>e.dataset.questionKey).sort());assert.deepEqual(keys,['pregnant','when']);await controls(page);
   await proof(page,'attention-filter-'+config.width);
   await page.selectOption('#handoff-question-filter','unasked');assert.equal(await page.locator('#handoff-question-picker [data-question-key="when"]').count(),0);
   await choose(page,'child_weight_q');await page.locator('#handoff-child-weight').scrollIntoViewIfNeeded();await page.locator('#handoff-child-weight').focus();await controls(page);
   await page.locator('#staff-finish').click();await page.locator('#visit-same').click();assert.deepEqual(await page.evaluate(()=>state.questionHelp),{});assert.equal(await page.evaluate(()=>questionFilter),'all');
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
}
(async()=>{let failures=0;for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium']){
 const browser=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});try{for(const fn of [sameLanguage,recoveryAndRevisit,specialAnswers,filtersAndLayout]){
  try{await fn(browser);console.log('PASS',name,fn.name);}catch(e){failures++;console.error('FAIL',name,fn.name,e.stack);}
 }}finally{await browser.close();}
}if(failures)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1;});
