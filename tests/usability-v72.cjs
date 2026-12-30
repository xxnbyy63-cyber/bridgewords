const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('playwright-core');
const root=path.resolve(__dirname,'..');
async function run(engine){
 const b=await pw[engine].launch(engine==='chromium'?{args:['--mute-audio']}:{});try{
 async function check(name,body){
  if(process.env.BW_CASE && !new RegExp(process.env.BW_CASE).test(name))return;
  const c=await b.newContext({viewport:{width:390,height:844},locale:'zh-CN',hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('BridgeWords'))errors.push(m.text())});
  await p.route('**/*',r=>{let f=new URL(r.request().url()).pathname.slice(1)||'index.html';return ['index.html','app.js','styles.css','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(f)?r.fulfill({path:path.join(root,f)}):r.abort()});
  await p.addInitScript(()=>{HTMLElement.prototype.requestFullscreen=()=>Promise.resolve();Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});HTMLMediaElement.prototype.play=()=>{throw Error('Unexpected sound')};});
  const init=async()=>{await p.waitForFunction(()=>audioManifest&&document.querySelector('#symptom-grid').children.length);await p.evaluate(()=>{playClip=()=>speechStarted()})};
  const tap=async s=>{await p.locator(s).first().scrollIntoViewIfNeeded();await p.locator(s).first().tap();await p.waitForTimeout(90)};
  const show=async()=>{await tap('#sticky-show');await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'))};
  const reload=async()=>{await p.reload();await init()};
  const symptom=()=>tap('[data-focus-key="symptom-headache"]');
  const value=expr=>p.evaluate(expr);
  try{await p.goto('http://127.0.0.1/?patient=zh&clinic=en');await init();await body({p,tap,show,reload,symptom,value});assert.deepEqual(errors,[]);console.log('PASS',engine,name)}finally{await c.close()}
 }
await check('emergency repeats and restores original with undo',async({p,tap,symptom,value})=>{await symptom();const original=await p.locator('#sticky-summary').innerText();await tap('#emergency-strip');for(let i=0;i<2;i++){await tap('#emergency-inline-grid button');await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));assert.equal(await value(()=>state.emergency),'ambulance');assert.equal(await p.locator('#staff-main').innerText(),'Call an ambulance, please!');await tap('#staff-exit')}await tap('#sticky-undo');assert.equal(await p.locator('#sticky-summary').innerText(),original);assert.deepEqual(await value(()=>[state.symptom,state.emergency,JSON.parse(localStorage.getItem('bridgewords.recent')).emergency]),['headache',null,null])});
 await check('restore stays visible and temporary request retains saved card',async({p,tap,show,reload,symptom,value})=>{await symptom();const saved=await value(()=>localStorage.getItem('bridgewords.recent'));await tap('.quick-nav a[href="#card-panel"]');await reload();assert.ok(await p.locator('#restored-continue').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));await tap('#quick-interpreter');await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));assert.equal(await value(()=>localStorage.getItem('bridgewords.recent')),saved);await tap('#staff-exit');await tap('#restored-continue');assert.equal(await value(()=>state.symptom),'headache');assert.ok(await p.locator('#sticky-undo').isDisabled())});
 await check('back from answer review steps through picker and card without losing data',async({p,tap,symptom,show,value})=>{
  await symptom();await show();await tap('#staff-ask-entry');
  await tap('#handoff-questions [data-question-key="when"]');
  await tap('[data-focus-key="handoff-duration:days"]');
  const saved=await value(()=>localStorage.getItem('bridgewords.recent'));
  const length=await value(()=>history.length);
  await tap('#staff-finish');await tap('#visit-new');await p.goBack();
  await p.waitForFunction(()=>$("visit-choice").hidden);
  assert.equal(await value(()=>handoffStage),'review');
  await p.goBack();await p.waitForFunction(()=>handoffStage==="choose");
  await p.goBack();await p.waitForFunction(()=>!handoffMode);
  assert.ok(await p.locator('#staff-overlay').isVisible());
  await p.goBack();await p.waitForFunction(()=>$("staff-overlay").hidden);
  assert.equal(await value(()=>history.length),length);
  assert.equal(await value(()=>localStorage.getItem('bridgewords.recent')),saved);
  assert.equal(await value(()=>state.duration),'days');
 });
 await check('small screen restore, cancel, emergency and change person',async({p,tap,symptom,reload,value})=>{
  await symptom();await reload();await p.setViewportSize({width:320,height:568});
  await value(()=>document.documentElement.style.fontSize='200%');
  const saved=await value(()=>localStorage.getItem('bridgewords.recent'));
  assert.ok(await p.locator('#sticky-bar').isHidden());
  assert.ok(await p.locator('#symptom-grid').isHidden());
  assert.ok(await p.locator('#more-panel').isHidden());
  assert.ok(await value(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.ok(await value(()=>document.querySelector('.brand h1').getBoundingClientRect().right<=$('settings-menu').getBoundingClientRect().left));
  await tap('#restored-clear');await tap('#visit-new');await tap('#visit-cancel');
  assert.equal(await value(()=>document.activeElement.id),'restored-clear');
  assert.equal(await value(()=>localStorage.getItem('bridgewords.recent')),saved);
  await tap('#emergency-strip');await tap('#emergency-inline-grid button');
  await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));
  assert.ok(await p.locator('#staff-ask-entry').isHidden());
  await tap('#staff-exit');assert.equal(await value(()=>localStorage.getItem('bridgewords.recent')),saved);
  await tap('#restored-clear');await tap('#visit-new');await tap('#visit-new');
  assert.ok(await p.locator('#symptom-grid').isVisible());
  assert.ok(await p.locator('#restored-banner').isHidden());
  assert.equal(await value(()=>localStorage.getItem('bridgewords.recent')),null);
  assert.equal(await p.locator('#saved-indicator').textContent(),'');
 });
 await check('clinic mode resolves the previous card before questions',async({p,tap,symptom,reload,value})=>{
  await symptom();await reload();await tap('#view-clinic');
  assert.ok(await p.locator('#restored-continue').isVisible());
  assert.ok(await p.locator('#kiosk-mode').isVisible());
  assert.ok(await p.locator('#top-questions').isHidden());
  await tap('#restored-clear');await tap('#visit-cancel');await tap('#restored-continue');
  assert.equal(await value(()=>state.symptom),'headache');
  assert.ok(await p.locator('#top-questions').isVisible());
  await tap('#top-questions [data-question-key="when"]');await tap('[data-focus-key="capture-duration:days"]');
  assert.equal(await value(()=>JSON.parse(localStorage.getItem('bridgewords.recent')).duration),'days');
 });
 await check('same person keeps favorites and new person declares erase scope',async({p,tap,reload,symptom,value})=>{await symptom();await tap('#saved-wallet-fold>summary');await tap('#save-favorite');await reload();await tap('#restored-clear');await tap('#visit-same');assert.equal(await value(()=>JSON.parse(localStorage.getItem('bridgewords.favorites')).length),1);await tap('#change-person');await tap('#visit-new');assert.match(await p.locator('#visit-new').innerText(),/1.*收藏卡/);await tap('#visit-new');assert.equal(await value(()=>localStorage.getItem('bridgewords.favorites')),null);assert.doesNotMatch(await p.locator('#readiness-summary').innerText(),/saved on|已保存/);await tap('#patient-lang-buttons [data-lang="zh"]');assert.equal(await p.locator('#visit-status').innerText(),'')});
 await check('words-only clinic questions have answers and no audio',async({p,tap,symptom,value})=>{await symptom();await tap('#more-panel>summary');await tap('#deaf-mode');await tap('#view-clinic');await tap('#top-questions [data-question-key="when"]');assert.ok(await p.locator('[data-focus-key="handoff-duration:days"]').isVisible());assert.ok(await p.locator('#handoff-play-question').isHidden());await tap('[data-focus-key="handoff-duration:days"]');assert.equal(await value(()=>state.duration),'days');assert.match(await p.locator('#handoff-recorded').innerText(),/几天前/)});
 await check('draft warning and original-card label reflect stored content',async({p,tap,symptom,value})=>{await symptom();await tap('#more-panel>summary');await p.locator('#typed-input').fill('A');await tap('#typed-show');await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));await tap('#staff-exit');await p.locator('#typed-input').fill('B');assert.match(await p.locator('#draft-status').innerText(),/未保存/);assert.match(await p.locator('#sticky-show').innerText(),/原卡/);assert.equal(await value(()=>JSON.parse(localStorage.getItem('bridgewords.recent')).showText),'A');await tap('#typed-show');await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));assert.equal(await p.locator('#staff-main').innerText(),'B')});
 await check('next-question marks filter and persistence together',async({p,tap,symptom,reload,value})=>{await symptom();await tap('#view-clinic');await tap('#top-questions [data-question-key="when"]');await tap('[data-focus-key="capture-duration:days"]');await p.selectOption('#clinic-question-filter','unasked');await tap('#next-question');const q=await value(()=>state.question);assert.equal(await p.locator('#top-questions [data-question-key="'+q+'"]').count(),0);await reload();await tap('#restored-continue');assert.ok(await p.evaluate(q=>state.askedQuestions.includes(q),q))});
 await check('interpreter undo returns to existing symptoms',async({p,tap,symptom,value})=>{await symptom();for(let i=0;i<2;i++){await tap('#quick-interpreter');await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));await tap('#staff-exit')}await tap('#sticky-undo');assert.equal(await value(()=>state.symptom),'headache');assert.equal(await value(()=>state.interpreterRequest),false)});
 await check('favorites have distinct labels and distinct tap identities',async({p,tap,symptom,value})=>{await symptom();await tap('#saved-wallet-fold>summary');await tap('#save-favorite');await tap('#more-panel>summary');await p.locator('#typed-input').fill('PRIVATE ORIGINAL');await tap('#typed-show');await p.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));await tap('#staff-exit');await tap('#save-favorite');const labels=await p.locator('.favorite-use').allInnerTexts();assert.notEqual(labels[0],labels[1]);assert.ok(!labels.join().includes('PRIVATE ORIGINAL'));await p.locator('.favorite-use').nth(1).tap();await p.locator('.favorite-use').nth(0).tap();assert.equal(await value(()=>state.showText),'PRIVATE ORIGINAL')});
 await check('same language omits language-barrier claim',async({p,tap,symptom,show})=>{await symptom();await p.selectOption('#clinic-lang','zh');await show();assert.doesNotMatch(await p.locator('#staff-detail').innerText(),/不太会说/)});
 await check('preview label and history close match actions',async({p,tap,symptom,show,value})=>{await symptom();assert.match(await p.locator('.quick-nav a[href="#card-panel"]').innerText(),/核对/);const n=await value(()=>history.length);for(let i=0;i<2;i++){await show();await tap('#staff-exit');await p.waitForTimeout(200)}assert.equal(await value(()=>history.length),n+1);assert.ok(await p.locator('#staff-overlay').isHidden())});
 }finally{await b.close()}
}
(async()=>{for(const e of process.argv.slice(2).length?process.argv.slice(2):['chromium','firefox','webkit'])await run(e)})().catch(e=>{console.error(e);process.exitCode=1});
