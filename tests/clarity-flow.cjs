// Isolated recovery and task-priority checks. No real audio is played.
const assert=require('node:assert/strict'),{resolve}=require('node:path'),engines=require('playwright-core');
const root=resolve(__dirname,'..');
async function setup(browser){
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN',hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 const page=await context.newPage();page.setDefaultTimeout(7000);
 await page.route('**/*',r=>{const path=new URL(r.request().url()).pathname.slice(1)||'index.html';return ['index.html','app.js','styles.css','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(path)?r.fulfill({path:resolve(root,path)}):r.abort();});
 await page.addInitScript(()=>{HTMLElement.prototype.requestFullscreen=()=>Promise.resolve();Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});HTMLMediaElement.prototype.play=()=>Promise.resolve();});
 await page.goto('http://127.0.0.1/');await page.waitForFunction(()=>audioManifest && document.getElementById('symptom-grid').children.length);
 await page.locator('#patient-lang-buttons [data-lang='+"zh"+']').click();await page.selectOption('#clinic-lang','en');
 return {page,context};
}
async function retryWithoutReplay(page){
 await page.evaluate(()=>{window.clipCalls=0;window.playClip=(src,clip,rate,token,done)=>{clipCalls++;done(clipCalls>2,src[0]);};});
 await page.locator('#sticky-speak').tap();await page.waitForFunction(()=>!speechSession.active);
 assert.equal(await page.locator('#startup-failure').count(),0);
 assert.equal(await page.locator('#speech-toast').isVisible(),false,'avoid a second error banner');
 assert.equal(await page.textContent('#speech-player strong'),'请再点一次播放');
 assert.equal(await page.locator('[data-speech-action="text"]').count(),0,'first miss asks for one more tap only');
 assert.equal(await page.locator('.speech-troubleshoot').count(),0);
 assert.equal(await page.locator('#speech-player .speech-unspoken details').count(),0,'failed first start needs one short next step');
 const before=await page.evaluate(()=>JSON.stringify(snapshotState()));
 await page.locator('[data-speech-action="retry"]').tap();
 await page.waitForFunction(()=>!speechSession.active);
 assert.equal(await page.evaluate(()=>clipCalls),4,'two phrases attempted once per explicit tap');
 assert.deepEqual(await page.evaluate(()=>speechSession.skipped),[]);
 assert.equal(await page.evaluate(()=>JSON.stringify(snapshotState())),before);
}
async function textAndStaleRetry(page){
 await page.evaluate(()=>{setView(true);window.clipCalls=0;window.playClip=(s,c,r,t,done)=>{clipCalls++;done(false);};state.symptom='chest_pain';renderAll();});
 await page.evaluate(()=>speakSegments(buildMessage(state.clinicLang).speakParts,state.clinicLang));await page.waitForFunction(()=>!speechSession.active);
 await page.locator('[data-speech-action="retry"]').tap();await page.waitForFunction(()=>!speechSession.active);
 assert.equal(await page.textContent('#speech-player strong'),'仍未出声');
 assert.match(await page.textContent('.speech-troubleshoot'),/媒体音量/);
 await page.evaluate(()=>{window.oldRetry=document.querySelector('[data-speech-action="retry"]');});
 await page.locator('[data-speech-action="text"]').tap();
 assert.equal(await page.locator('#staff-overlay').isVisible(),true);
 assert.match(await page.textContent('#staff-main'),/chest pain/);
 const count=await page.evaluate(()=>clipCalls);
 await page.evaluate(()=>{oldRetry.click();});
 assert.equal(await page.evaluate(()=>clipCalls),count,'old recovery cannot read a previous card');
}
async function hearingConfirmation(page){
 await page.evaluate(()=>{window.clipCalls=0;window.playClip=(s,c,r,t,done)=>{clipCalls++;window.finishSound=done;};});
 await page.evaluate(()=>speakSegments([STR.en.help],'en',undefined,'sound-check'));
 await page.evaluate(()=>speechStarted());
 await page.locator('#speech-player .speech-context>summary').tap();
 assert.match(await page.textContent('#speech-player strong'),/正在播放/);
 assert.match(await page.textContent('.speech-hearing-hint'),/媒体音量/);
 assert.equal(await page.evaluate(()=>!!heardLanguages.en),false,'media start is not proof that a speaker is audible');
 await page.locator('[data-speech-action="unheard"]').tap();
 assert.equal(await page.evaluate(()=>speechSession.attempt),1,'first no-sound response retries directly');
 assert.equal(await page.locator('.speech-troubleshoot').count(),0);
 await page.evaluate(()=>{speechStarted();while(speechSession.active)finishSound(true,'audio/'+audioManifest.en.file);});
 assert.match(await page.textContent('#speech-player strong'),/听到声音了吗/);
 await page.locator('[data-speech-action="unheard"]').tap();
 assert.equal(await page.textContent('#speech-player strong'),'仍未出声');
 assert.match(await page.textContent('.speech-troubleshoot'),/媒体音量/);
 assert.equal(await page.evaluate(()=>!!heardLanguages.en),false);
}
async function heardIsUserChoice(page){
 await page.evaluate(()=>{window.playClip=(s,c,r,t,done)=>{speechStarted();done(true,s[0]);};});
 await page.evaluate(()=>speakSegments([STR.en.help],'en',undefined,'sound-check'));
 assert.equal(await page.evaluate(()=>!!heardLanguages.en),false);
 assert.equal(await page.locator('[data-speech-action="heard"]').isVisible(),true);
 await page.locator('[data-speech-action="heard"]').tap();
 assert.equal(await page.evaluate(()=>heardLanguages.en),true);
 assert.equal(await page.locator('#speech-player').isHidden(),true);
}
async function mutedFeedbackCancellation(page){
 await page.evaluate(()=>{window.clipCalls=0;window.playClip=(s,c,r,t,done)=>{clipCalls++;window.finishSound=done;};});
 await page.locator('#sticky-speak').tap();
 await page.evaluate(()=>speechStarted());
 await page.locator('#emergency-strip').tap();
 await page.locator('[data-focus-key="emergency-inline-grid-cant_breathe"]').tap();
 assert.equal(await page.evaluate(()=>speechSession.active),false);
 assert.match(await page.textContent('#staff-main'),/cannot breathe/);
 assert.equal(await page.evaluate(()=>!!heardLanguages.en),false,'emergency navigation is not a hearing confirmation');
 await page.evaluate(()=>finishSound(true));
 assert.equal(await page.evaluate(()=>speechSession.active),false,'cancelled audio cannot restart');
}
async function partialPlayback(page){
 await page.evaluate(()=>{window.n=0;window.playClip=(s,c,r,t,done)=>{n++;if(n===1)speechStarted();done(n===1,s[0],false,n===1);};});
 await page.locator('#sticky-speak').tap();await page.waitForFunction(()=>!speechSession.active);
 assert.equal(await page.locator('[data-speech-action="retry"]').count(),0,'partial playback must not replay the full card');
 assert.equal(await page.evaluate(()=>speechSession.skipped.length),1);
 assert.ok(await page.locator('#speech-player details').count());
}
async function simpleStart(page){
 assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),false,'sound help is optional and folded');
 assert.equal(await page.locator('#person-entry').evaluate(el=>el.open),false,'default self card needs no extra decision');
 assert.match(await page.textContent('#person-current'),/我自己/);
 for(const [width,height] of [[320,640],[812,375],[1366,768]]){
  await page.setViewportSize({width,height});
  await page.locator('#person-entry > summary').click();
  await page.waitForTimeout(700);
  await page.locator('[data-focus-key="who-chips-child"]').click();
  assert.match(await page.textContent('#person-current'),/孩子/);
  await page.evaluate(()=>{state.who=null;renderAll();document.getElementById('person-entry').open=false;});
 }
 await page.locator('#emergency-strip').click();
 await page.locator('[data-focus-key="emergency-inline-grid-cant_breathe"]').click();
 assert.equal(await page.locator('#staff-overlay').isVisible(),true);
 assert.equal(await page.evaluate(()=>speechSession.active),false);
}
async function recoveryLayout(page){
 await page.evaluate(()=>{window.playClip=(s,c,r,t,done)=>done(false);});
 for(const [width,height] of [[320,640],[812,375],[1366,768]]){
  await page.setViewportSize({width,height});
  for(const lang of ['en','zh','es','ar','fr','vi']){
   await page.locator('#patient-lang-buttons [data-lang='+lang+']').click();
   await page.evaluate(()=>{document.documentElement.style.fontSize='200%';speakSegments([STR[state.clinicLang].help],state.clinicLang);});
   await page.waitForFunction(()=>!speechSession.active);
   const visible=await page.locator('.speech-retry:visible').evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth+1&&
     [...el.querySelectorAll('.speech-controls button')].every(b=>{const q=b.getBoundingClientRect();return q.width>=48&&q.height>=48&&q.top>=r.top&&q.bottom<=r.bottom;});
   });
   const metrics=await page.locator('.speech-retry:visible').evaluate(el=>({rect:el.getBoundingClientRect().toJSON(),overflow:el.scrollWidth-el.clientWidth,children:[...el.children].map(c=>({tag:c.tagName,rect:c.getBoundingClientRect().toJSON(),overflow:c.scrollWidth-c.clientWidth})),buttons:[...el.querySelectorAll('.speech-controls button')].map(b=>({text:b.textContent,rect:b.getBoundingClientRect().toJSON()})),bar:document.getElementById('sticky-bar').getBoundingClientRect().toJSON()}));
   assert.equal(visible,true,lang+' '+width+'px recovery stays operable '+JSON.stringify(metrics));
   await page.locator('[data-speech-action="retry"]').click();
   await page.waitForFunction(()=>!speechSession.active);
   await page.locator('#sticky-show').scrollIntoViewIfNeeded();
   const bounds=await page.locator('.speech-retry:visible').evaluate(el=>{
    const r=document.getElementById('sticky-bar').getBoundingClientRect(),b=document.getElementById('sticky-show').getBoundingClientRect();
    return r.top>=-1&&r.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1&&document.getElementById('sticky-show').contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
   });
   assert.equal(bounds,true,lang+' '+width+'px second-stage text action stays reachable '+JSON.stringify(await page.locator('.speech-retry:visible').evaluate(el=>({panel:el.getBoundingClientRect().toJSON(),text:document.getElementById('sticky-show').getBoundingClientRect().toJSON(),bar:document.getElementById('sticky-bar').getBoundingClientRect().toJSON()}))));
   await page.evaluate(()=>stopSpeech());
  }
 }
}
(async()=>{
 let failed=0;
 for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium','firefox','webkit']){
  const browser=await engines[name].launch();
  try{for(const fn of [retryWithoutReplay,textAndStaleRetry,partialPlayback,hearingConfirmation,heardIsUserChoice,mutedFeedbackCancellation,simpleStart,recoveryLayout]){
   const {page,context}=await setup(browser);
   try{await fn(page);console.log('PASS',name,fn.name);}catch(e){failed++;console.error('FAIL',name,fn.name,e.message);}finally{await context.close();}
  }}finally{await browser.close();}
 }
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
