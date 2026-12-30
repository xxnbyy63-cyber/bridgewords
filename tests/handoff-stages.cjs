// Patient/staff handoff: isolated profiles, synthetic details, silent speech spies.
const assert=require('node:assert/strict'),{resolve}=require('node:path'),engines=require('playwright-core');
const root=resolve(__dirname,'..');
const fixtures=[['zh',390,844,100],['ar',320,568,200],['fr',844,390,100],['en',390,844,200],['es',320,568,150],['vi',844,390,200]];
async function setup(browser,f=fixtures[0]){
 const [lang,width,height,scale]=f,context=await browser.newContext({viewport:{width,height},locale:'en-US',serviceWorkers:'block',reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(7000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const file=new URL(r.request().url()).pathname.slice(1)||'index.html';return ['index.html','app.js','styles.css','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(file)?r.fulfill({path:resolve(root,file)}):r.abort();});
 await page.addInitScript(()=>{window.uxAudio={calls:[],fullscreen:0,realMedia:0};HTMLElement.prototype.requestFullscreen=()=>{uxAudio.fullscreen++;return Promise.resolve();};HTMLMediaElement.prototype.play=()=>{uxAudio.realMedia++;throw Error('Unexpected media');};Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});});
 await page.goto('http://127.0.0.1/');await page.waitForFunction(()=>document.querySelector('#symptom-grid').children.length);
 await page.evaluate(({lang,scale})=>{state.patientLang=lang;state.clinicLang=lang==='en'?'fr':'en';state.symptom='headache';document.documentElement.style.fontSize=scale+'%';renderAll();window.speakSegments=(parts,lang,rate,source)=>uxAudio.calls.push({text:parts.join(' '),lang,rate:rate==null?1:rate,source});},{lang,scale});
 await page.locator('#sticky-show').click();await page.waitForFunction(()=>!document.getElementById('staff-overlay').classList.contains('guarding'));
 await page.locator('#staff-ask-entry').click();return{page,context,errors};
}
const stage=p=>p.locator('#staff-overlay').getAttribute('data-handoff-stage');
const answer=(p,key)=>p.locator('[data-focus-key="handoff-'+key+'"]');
async function choose(page,q){
 if(await stage(page)==='review')await page.locator('#staff-speak').click();
 if(await stage(page)==='answer')await page.locator('#staff-speak-slow').click();
 const name=await page.evaluate(q=>questionText(state.clinicLang,q),q);
 if(!await page.locator('#handoff-questions').getByRole('button',{name,exact:true}).count())await page.locator('#handoff-more-questions').click();
 await page.locator('#handoff-question-picker').getByRole('button',{name,exact:true}).click();assert.equal(await stage(page),'answer');
}
async function data(page){return page.evaluate(()=>JSON.stringify({symptom:state.symptom,duration:state.duration,area:state.area,pain:state.pain,allergies:state.allergyPicks,meds:state.medPicks,qa:state.qaLog}));}
async function controls(page,label){
 const m=await page.locator('#staff-overlay>.staff-toolbar button,.staff-controls>button').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return{id:e.id,rect:r.toJSON(),overflow:e.scrollWidth-e.clientWidth,hits:[[.5,.5],[.12,.5],[.88,.5],[.5,.15],[.5,.85]].map(([x,y])=>e.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y))),viewport:[innerWidth,innerHeight]};}));
 assert.ok(m.length>=5,label+' retains toolbar and return action');
 for(const b of m)assert.ok(b.rect.top>=-1&&b.rect.bottom<=b.viewport[1]+1&&b.rect.left>=-1&&b.rect.right<=b.viewport[0]+1&&b.rect.height>=44&&b.overflow<=1&&b.hits.every(Boolean),label+' '+JSON.stringify(m));
}
async function pinned(page){
 await page.locator('#staff-scroll').evaluate(e=>e.scrollTop=e.scrollHeight);
 if(page.viewportSize().height<=480){
  assert.equal(await page.locator('#handoff-context').evaluate(e=>!!e.closest('#staff-scroll')),true,'short viewport keeps the question in the answer scroll region');
  assert.ok(await page.locator('#staff-scroll').evaluate(e=>e.clientHeight>=48),'short viewport retains answer space');
  await page.locator('#staff-scroll').evaluate(e=>e.scrollTop=0);
  assert.equal(await page.locator('#handoff-question').evaluate(e=>{const r=e.getBoundingClientRect(),s=e.closest('#staff-scroll').getBoundingClientRect();return r.top>=s.top&&r.bottom<=s.bottom;}),true,'question remains readable at the start of the scroll region');
  return;
 }
 const m=await page.evaluate(()=>{const c=document.getElementById('handoff-context').getBoundingClientRect(),s=document.getElementById('staff-scroll').getBoundingClientRect();return{context:c.toJSON(),scroll:s.toJSON()};});
 assert.ok(m.context.top>=0&&m.context.bottom<=m.scroll.top+1&&m.scroll.height>=48,'question stays above scrolling answers '+JSON.stringify(m));
}
async function layout(browser,f){
 const {page,context,errors}=await setup(browser,f);
 try{
  assert.equal(await stage(page),'choose');assert.equal(await page.locator('#handoff-context').isVisible(),false);assert.equal(await page.locator('#handoff-answer-grid').isVisible(),false);assert.equal(await page.locator('#staff-speak').isVisible(),false);await controls(page,'choose');
  await choose(page,'when');assert.equal(await page.locator('#handoff-question-picker').isVisible(),false);assert.equal(await page.locator('#handoff-play-question').isVisible(),true);await pinned(page);await controls(page,'answer');
  await answer(page,'duration:days').click();assert.equal(await stage(page),'review');assert.equal(await page.locator('#handoff-answer-grid').isVisible(),false);assert.equal(await page.locator('#handoff-audio').isVisible(),false);assert.equal(await page.locator('#handoff-recorded').isVisible(),true);assert.equal(await page.locator('#handoff-recorded>span').count(),2);await controls(page,'review');
  const reading=await page.evaluate(()=>({answer:document.getElementById('handoff-recorded').getBoundingClientRect().toJSON(),scroll:document.getElementById('staff-scroll').getBoundingClientRect().toJSON()}));
  assert.ok(reading.answer.bottom<=reading.scroll.bottom+1,'short recorded answer is fully visible '+JSON.stringify(reading));
  if(process.env.BRIDGEWORDS_UX_PROOF)await page.screenshot({path:resolve(root,'proof/v64-review-'+f[0]+'.png')});
  const before=await data(page);await page.locator('#staff-privacy').click();await page.locator('#privacy-reveal').click();assert.equal(await data(page),before);assert.equal(await stage(page),'review');assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>uxAudio.realMedia),0);
 }finally{await context.close();}
}
async function workflow(browser){
 const {page,context,errors}=await setup(browser);
 try{
  await page.locator('#handoff-more-questions').click();
  const keys=await page.locator('#handoff-question-picker button[data-question-key]').evaluateAll(es=>es.map(e=>e.dataset.questionKey).sort());
  assert.deepEqual(keys,await page.evaluate(()=>Object.keys(STR.en.questions).concat('pain_score').sort()),'question chooser keeps all prompts without duplicate common questions');
  await page.locator('#handoff-more-questions').click();assert.equal(await page.locator('#handoff-all-questions').isVisible(),false);
  await choose(page,'when');const before=await page.evaluate(()=>uxAudio.calls.length);await page.locator('#handoff-play-question').click();await page.locator('#handoff-slow-question').click();
  const calls=await page.evaluate(()=>uxAudio.calls.slice(-2));assert.equal(calls.length,2);assert.ok(calls.every(c=>c.lang==='zh'&&c.source==='question'));assert.equal(calls[1].rate,.65);assert.equal(await page.evaluate(()=>uxAudio.calls.length),before+2);
  await answer(page,'duration:days').click();const recorded=await data(page);await page.locator('#staff-speak').click();assert.equal(await stage(page),'choose');assert.equal(await data(page),recorded);await page.locator('#handoff-review-last').click();assert.equal(await stage(page),'review');
  await page.locator('#staff-speak-slow').click();assert.equal(await stage(page),'answer');assert.equal(await data(page),recorded);await answer(page,'duration:today').click();assert.equal(await page.evaluate(()=>state.duration),'today');
  await choose(page,'allergy');assert.equal(await page.locator('#staff-speak').isDisabled(),true);await answer(page,'allergy:penicillin').click();await answer(page,'allergy:latex').click();assert.equal(await stage(page),'answer','multi-select does not leave after one tap');
  await page.waitForTimeout(650);await answer(page,'allergy:latex').click();assert.equal(await answer(page,'allergy:latex').getAttribute('aria-pressed'),'false');await page.locator('#staff-speak').click();assert.equal(await stage(page),'review');const allergy=await page.evaluate(()=>state.allergyPicks);assert.equal(allergy.penicillin,true);assert.ok(!allergy.latex);
  const n=await page.evaluate(()=>uxAudio.calls.length);await choose(page,'pregnant');assert.equal(await page.locator('#handoff-question-privacy').isVisible(),true);assert.equal(await page.evaluate(()=>uxAudio.calls.length),n);await page.locator('#handoff-play-question').click();assert.equal(await page.evaluate(()=>uxAudio.calls.length),n+1);await answer(page,'not_sure').click();
  await choose(page,'pain_score');assert.ok((await page.locator('#handoff-question').innerText()).trim());await page.locator('[data-focus-key="handoff-pain-0"]').click();assert.equal(await page.evaluate(()=>state.pain),0);assert.equal(await stage(page),'review');
  const full=await data(page),fullscreen=await page.evaluate(()=>uxAudio.fullscreen);await page.locator('#staff-ask-entry').click();assert.equal(await page.evaluate(()=>handoffMode),false);assert.equal(await page.locator('#staff-overlay').isVisible(),true);assert.equal(await data(page),full);assert.equal(await page.evaluate(()=>uxAudio.fullscreen),fullscreen);
  await page.locator('#staff-ask-entry').click();assert.equal(await stage(page),'choose');await page.locator('#staff-finish').click();await page.locator('#visit-new').click();await page.locator('#visit-cancel').click();assert.equal(await data(page),full);assert.equal(await page.locator('#visit-new').getAttribute('data-armed'),null);assert.equal(await page.evaluate(()=>document.activeElement.id),'staff-finish');
  await page.locator('#staff-finish').click();await page.locator('#visit-same').click();assert.equal(await page.evaluate(()=>state.symptom),null);assert.equal(await page.evaluate(()=>state.allergyPicks.penicillin),true);await page.locator('#change-person').click();await page.locator('#visit-new').click();await page.locator('#visit-new').click();assert.deepEqual(await page.evaluate(()=>state.allergyPicks),{});assert.deepEqual(await page.evaluate(()=>state.qaLog),[]);assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>uxAudio.realMedia),0);
 }finally{await context.close();}
}
async function questionProgress(browser){
 const {page,context,errors}=await setup(browser);
 const marker=key=>page.locator('#handoff-question-picker [data-question-key="'+key+'"]');
 try{
  assert.equal(await marker('where').getAttribute('data-question-status'),'unasked','default question is not marked asked');
  await choose(page,'when');await page.locator('#staff-speak-slow').click();
  assert.equal(await marker('when').getAttribute('data-question-status'),'asked','displaying a question records it even without an answer');
  assert.deepEqual(await page.evaluate(()=>state.qaLog),[]);
  assert.equal(await marker('when').getAttribute('aria-label'),await page.evaluate(()=>STR[state.clinicLang].questions.when));
  assert.equal(await marker('when').locator('.question-status').textContent(),'Asked · Awaiting answer');
  assert.equal(await marker('when').getAttribute('aria-describedby'),await marker('when').locator('.question-status').getAttribute('id'));
  assert.match(await page.locator('#handoff-question-progress').textContent(),/1 asked/);
  for(const key of ['allergy','meds','pregnant','pain_score','when']){await choose(page,key);await page.locator('#staff-speak-slow').click();}
  assert.equal(await page.evaluate(()=>state.askedQuestions.length),5);
  assert.deepEqual(await page.evaluate(()=>state.qaLog),[]);
  await page.locator('#handoff-more-questions').click();
  const keys=await page.locator('#handoff-all-questions [data-question-key]').evaluateAll(es=>es.map(e=>e.dataset.questionKey));
  assert.ok(keys.length>20);assert.equal(await page.locator('#handoff-all-questions [data-question-status="unasked"]').count(),keys.length-1,'medication question retains its mark outside the common group');
  await page.evaluate(()=>{window.progressSnap=JSON.parse(JSON.stringify(snapshotState()));resetCardSelections();applySnapshot(progressSnap);state.clinicLang='zh';renderAll();fillStaffOverlay();});
  assert.equal(await marker('when').locator('.question-status').textContent(),'已问过 · 待回答');
  assert.match(await page.locator('#handoff-question-progress').textContent(),/已问 5/);
  assert.equal(await page.locator('#clinic-questions [data-focus-key="question-when"]').getAttribute('data-question-status'),'asked');
  await page.locator('#staff-ask-entry').click();await page.locator('#staff-ask-entry').click();
  assert.equal(await marker('when').getAttribute('data-question-status'),'asked','leaving and returning keeps this conversation');
  await page.screenshot({path:resolve(root,'proof/v66-question-progress.png')});
  await page.locator('#staff-finish').click();await page.locator('#visit-same').click();
  assert.deepEqual(await page.evaluate(()=>state.askedQuestions),[],'starting a new conversation clears progress');
  assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>uxAudio.realMedia),0);
 }finally{await context.close();}
}
(async()=>{let failures=0;for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium']){const browser=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});try{for(const [label,fn] of [['workflow',()=>workflow(browser)],['asked question progress',()=>questionProgress(browser)],...fixtures.map(f=>[f.join(' '),()=>layout(browser,f)])]){try{await fn();console.log('PASS',name,label);}catch(e){failures++;console.error('FAIL',name,label,e.stack);}}}finally{await browser.close();}}if(failures)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1;});
