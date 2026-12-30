// First-use guidance is optional. All playback is simulated without sound.
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const engines=require('playwright-core');
const root=resolve(__dirname,'..');
async function start(browser,{blockStorage=false,query='',slow=false}={}){
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',locale:'zh-CN'});
  const page=await context.newPage();page.setDefaultTimeout(8000);
  let release;
  const manifestGate=new Promise(r=>release=r);
  await page.route('**/*',async route=>{
    const path=new URL(route.request().url()).pathname.slice(1)||'index.html';
    if(path==='audio/manifest.json' && slow)await manifestGate;
    return ['index.html','app.js','styles.css','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(path)
      ? route.fulfill({path:resolve(root,path)}):route.abort();
  });
  await page.addInitScript(block=>{
    HTMLElement.prototype.requestFullscreen=()=>Promise.resolve();
    window.realPlayCalls=0;
    HTMLMediaElement.prototype.play=function(){realPlayCalls++;return Promise.resolve();};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});
    if(block)Object.defineProperty(window,'localStorage',{get(){throw Error('Storage unavailable');}});
  },blockStorage);
  await page.goto('http://127.0.0.1/'+query);
  await page.waitForFunction(()=>document.getElementById('symptom-grid').children.length);
  await page.evaluate(()=>{
    window.clips=[];
    window.playClip=(sources,clip,rate,token,done)=>{clips.push({source:sources[0],clip,text:speechSession.text,lang:speechSession.lang});window.finishSample=done;};
  });
  return {page,context,release};
}
async function firstUse(browser){
  const {page,context}=await start(browser);
  try{
    assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),false);
    assert.equal(await page.evaluate(()=>realPlayCalls),0,'first visit stays silent');
    assert.equal(await page.evaluate(()=>document.activeElement.closest('#sound-guide')!==null),false,'guide never takes focus');
    await page.locator('#sound-guide > summary').tap();
    assert.equal(await page.locator('[aria-modal=true]:visible').count(),0);
    assert.equal(await page.locator('#sound-guide-heard').isVisible(),false,'no confirmation before a test');
    assert.equal(await page.locator('#sound-guide-sample').isVisible(),false);
    const emergency=await page.locator('#emergency-strip').boundingBox(),guide=await page.locator('#sound-guide').boundingBox();
    assert.ok(emergency.y<guide.y,'emergency entry precedes guide');
    await page.selectOption('#clinic-lang','es');
    await page.waitForFunction(()=>audioManifest);
    const before=await page.evaluate(()=>JSON.stringify(snapshotState()));
    await page.locator('#sound-guide-play').tap();
    assert.equal(await page.evaluate(()=>clips.length),1);
    assert.equal(await page.locator('#sound-guide-heard').isVisible(),true);
    assert.match(await page.textContent('#sound-guide-play'),/Español/);
    assert.equal(await page.textContent('#sound-guide-sample'),await page.evaluate(()=>STR.es.help));
    assert.equal(await page.evaluate(()=>clips[0].lang),'es');
    assert.match(await page.textContent('#speech-player strong'),await page.evaluate(()=>new RegExp(STR.zh.voicePreparing)));
    await page.evaluate(()=>speechStarted());
    assert.match(await page.textContent('#speech-player strong'),/正在播放/);
    await page.evaluate(()=>finishSample(true));
    assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),true,'browser completion cannot confirm audibility');
    await page.locator('#sound-guide-heard').tap();
    assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),false);
    assert.equal(await page.evaluate(()=>JSON.stringify(snapshotState())),before,'sample does not change patient facts');
    assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.soundGuide')),'1');
    await page.reload();
    await page.waitForFunction(()=>document.getElementById('symptom-grid').children.length);
    assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),false,'return visits start folded');
    await page.locator('#sound-guide > summary').tap();
    assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),true,'help remains available');
  }finally{await context.close();}
}
async function slowFirstTapAndEmergency(browser){
  const {page,context,release}=await start(browser,{slow:true});
  try{
    await page.locator('#sound-guide > summary').tap();
    await page.locator('#sound-guide-play').tap();
    assert.ok(await page.evaluate(()=>realPlayCalls>0),'first touch primes media synchronously');
    assert.equal(await page.evaluate(()=>clips.length),0);
    assert.match(await page.textContent('#speech-player strong'),/正在准备/);
    await page.locator('#emergency-strip').tap();
    assert.equal(await page.evaluate(()=>speechSession.active),false,'opening emergencies stops the sample without waiting');
    await page.locator('[data-focus-key="emergency-inline-grid-cant_breathe"]').tap();
    assert.equal(await page.locator('#staff-overlay').isVisible(),true);
    assert.match(await page.textContent('#staff-main'),/cannot breathe/);
    assert.equal(await page.evaluate(()=>speechSession.active),false,'emergency selection cancels the optional sample');
    release();
    await page.evaluate(()=>loadAudioManifest());
    assert.equal(await page.evaluate(()=>clips.length),0,'late sample cannot play over the emergency card');
  }finally{release();await context.close();}
}
async function silentFailureAndSkip(browser){
  const {page,context}=await start(browser,{blockStorage:true});
  try{
    await page.waitForFunction(()=>audioManifest);
    await page.locator('#sound-guide > summary').tap();
    await page.locator('#sound-guide-play').tap();
    await page.evaluate(()=>finishSample(false));
    assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),true);
    await page.locator('.sound-help > summary').tap();
    assert.match(await page.textContent('.sound-help'),/媒体音量/);
    await page.locator('#sound-guide-later').tap();
    assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),false);
    await page.locator('[data-focus-key="symptom-chest_pain"]').tap();
    await page.locator('#sticky-show').tap();
    assert.equal(await page.locator('#staff-overlay').isVisible(),true,'card works with storage and audio unavailable');
  }finally{await context.close();}
}
async function emergencyDuringSample(browser){
  const {page,context}=await start(browser);
  try{
    await page.waitForFunction(()=>audioManifest);
    await page.locator('#sound-guide > summary').tap();
    await page.locator('#sound-guide-play').tap();
    await page.evaluate(()=>{speechStarted();window.lateSample=finishSample;});
    assert.equal(await page.evaluate(()=>speechSession.active),true);
    await page.locator('#emergency-strip').tap();
    assert.equal(await page.evaluate(()=>speechSession.active),false);
    await page.locator('[data-focus-key="emergency-inline-grid-cant_breathe"]').tap();
    assert.match(await page.textContent('#staff-main'),/cannot breathe/);
    await page.evaluate(()=>lateSample(true));
    assert.equal(await page.evaluate(()=>speechSession.active),false);
    assert.equal(await page.evaluate(()=>clips.length),1,'finished old sample cannot start again');
    assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.soundGuide')),null,'emergency use never confirms hearing');
  }finally{await context.close();}
}
async function languageAndLayout(browser){
  const {page,context}=await start(browser);
  try{
    for(const [width,height,scale] of [[320,640,150],[812,375,200]]){
      await page.setViewportSize({width,height});
      for(const lang of ['en','zh','es','ar','fr','vi']){
        await page.locator('#patient-lang-buttons [data-lang='+lang+']').click();
        await page.evaluate(scale=>{document.documentElement.style.fontSize=scale+'%';document.querySelector('#sound-guide').open=true;document.querySelector('.sound-help').open=true;},scale);
        const bounds=await page.locator('#sound-guide').evaluate(el=>{
          const nodes=[el,...el.querySelectorAll('button,summary,p')];
          return nodes.filter(n=>{const r=n.getBoundingClientRect();return r.width && (r.left< -1||r.right>innerWidth+1||n.scrollWidth>n.clientWidth+1);}).map(n=>n.id||n.tagName);
        });
        assert.deepEqual(bounds,[],lang+' '+width+'px sound guide bounds');
        assert.equal(await page.textContent('#sound-guide > summary'),await page.evaluate(()=>STR[state.patientLang].soundGuideTitle));
      }
    }
  }finally{await context.close();}
}
async function sharedMode(browser){
  const {page,context}=await start(browser,{query:'?shared=1&view=clinic'});
  try{
    assert.equal(await page.locator('#sound-guide').isVisible(),false,'staff is never asked to finish patient onboarding');
    assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),false);
    assert.equal(await page.evaluate(()=>realPlayCalls),0);
    assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.soundGuide')),null);
  }finally{await context.close();}
}
(async()=>{
  let failed=0;
  for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium','firefox','webkit']){
    const browser=await engines[name].launch();
    try{
      for(const check of [firstUse,slowFirstTapAndEmergency,silentFailureAndSkip,emergencyDuringSample,languageAndLayout,sharedMode]){
        try{await check(browser);console.log('PASS',name,check.name);}
        catch(e){failed++;console.error('FAIL',name,check.name,e.stack);}
      }
    }finally{await browser.close();}
  }
  if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
