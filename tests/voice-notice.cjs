// Optional first-visit download reminder, real local transfers and silent playback.
const assert=require('node:assert/strict');
const engines=require('playwright-core');
const {server,hold,fullRequests}=require('./voice-download.cjs');
const manifest=require('../audio/manifest.json');
async function setup(browser,url){
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,locale:'zh-CN',reducedMotion:'reduce'});
  await context.addInitScript(()=>{
    HTMLElement.prototype.requestFullscreen=()=>Promise.reject(Error('Unavailable'));
    HTMLMediaElement.prototype.play=()=>{throw Error('Reminder must never play audio');};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});
  });
  const page=await context.newPage();page.setDefaultTimeout(8000);
  await page.goto(url);await page.locator('#voice-notice').waitFor({state:'visible'});
  assert.equal(await page.locator('#voice-notice').evaluate(el=>el.open),false,'voice preparation starts optional and collapsed');
  assert.equal(await page.locator('#voice-notice').evaluate(el=>el.contains(document.activeElement)),false,'optional preparation does not take focus');
  await page.locator('#voice-notice-summary').click();
  return {context,page};
}
async function selectedDownloadAndReady(browser,url){
  const en='audio/'+manifest.en.file,zh='audio/'+manifest.zh.file;
  const releases=[hold(en),hold(zh)],before=[fullRequests[en]||0,fullRequests[zh]||0];
  const {context,page}=await setup(browser,url);
  try{
    assert.equal(await page.locator('[aria-modal="true"]:visible').count(),0);
    const positions=await page.evaluate(()=>{
      const rect=id=>document.getElementById(id).getBoundingClientRect();
      return {emergency:rect('emergency-strip').bottom,notice:rect('voice-notice').top,
        action:rect('voice-notice-download').bottom,bar:rect('sticky-bar').top};
    });
    assert.ok(positions.emergency<=positions.notice,'emergency stays before optional preparation');
    assert.match(await page.textContent('#voice-notice-languages'),/中文.*English/);
    assert.equal(fullRequests[en]||0,before[0],'opening reminder never downloads automatically');
    assert.equal(fullRequests[zh]||0,before[1]);
    await page.locator('#voice-notice-download').tap();
    await page.waitForFunction(()=>audioDownloadProgress.en?.received>0&&audioDownloadProgress.zh?.received>0);
    assert.equal(await page.locator('#voice-notice-download').isDisabled(),true);
    assert.equal(await page.locator('#voice-notice-progress').isVisible(),true);
    assert.equal(fullRequests[en]-before[0],1);assert.equal(fullRequests[zh]-before[1],1);
    releases.forEach(release=>release());
    await page.waitForFunction(()=>audioReady.en&&audioReady.zh);
    assert.equal(await page.locator('#voice-notice').isHidden(),true);
    await page.reload();await page.waitForFunction(()=>voiceReadinessKnown.en&&voiceReadinessKnown.zh);
    assert.equal(await page.locator('#voice-notice').isHidden(),true,'cached voices do not trigger the reminder');
    assert.equal(fullRequests[en]-before[0],1);assert.equal(fullRequests[zh]-before[1],1);
  }finally{releases.forEach(release=>release());await context.close();}
}
async function dismissalAndEmergency(browser,url){
  const {context,page}=await setup(browser,url);
  try{
    await page.locator('#voice-notice-dismiss').tap();
    assert.equal(await page.locator('#voice-notice').isHidden(),true);
    await page.locator('#emergency-strip').tap();
    await page.locator('[data-focus-key="emergency-inline-grid-cant_breathe"]').tap();
    assert.equal(await page.locator('#staff-overlay').isVisible(),true);
    assert.equal(await page.evaluate(()=>speechSession.active),false);
    await page.waitForFunction(()=>!document.getElementById('staff-overlay').classList.contains('guarding'));
    await page.locator('#staff-exit').tap();
    assert.equal(await page.locator('#voice-notice').isHidden(),true,'stays dismissed for this visit');
    await page.reload();await page.locator('#voice-notice').waitFor({state:'visible'});
    await page.evaluate(()=>{state.kiosk=true;renderAll();});
    assert.equal(await page.locator('#voice-notice').isHidden(),true);
  }finally{await context.close();}
}
async function languagesAndLayouts(browser,url){
  const {context,page}=await setup(browser,url);
  try{
    for(const [width,height,scale] of [[320,568,100],[390,844,150],[812,375,200],[768,1024,200]]){
      await page.setViewportSize({width,height});
      for(const lang of ['zh','en','es','ar','fr','vi']){
        await page.evaluate(async({lang,scale})=>{
          document.documentElement.style.fontSize=scale+'%';state.patientLang=state.clinicLang=lang;renderAll();await refreshVoiceReadiness(lang);
        },{lang,scale});
        assert.equal(await page.locator('#voice-notice').isVisible(),true);
        assert.equal(await page.textContent('#voice-notice-languages'),await page.evaluate(()=>LANG_META[state.patientLang].name),'same language listed once');
        const overflow=await page.locator('#voice-notice').evaluate(el=>[el,...el.querySelectorAll('*')].filter(n=>n.getClientRects().length).flatMap(n=>{
          const r=n.getBoundingClientRect();return r.left< -1||r.right>innerWidth+1||n.clientWidth>0&&n.scrollWidth>n.clientWidth+1?[{id:n.id,left:r.left,right:r.right,client:n.clientWidth,scroll:n.scrollWidth}]:[];
        }));
        assert.deepEqual(overflow,[],lang+' '+width+'px reminder reflows');
      }
    }
    await page.evaluate(()=>{state.deafMode=true;renderAll();});assert.equal(await page.locator('#voice-notice').isHidden(),true);
    await page.evaluate(()=>{state.deafMode=false;setView(true);});assert.equal(await page.locator('#voice-notice').isHidden(),true);
  }finally{await context.close();}
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));let failed=0;
  try{for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium','firefox','webkit']){
    const browser=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});
    try{for(const check of [selectedDownloadAndReady,dismissalAndEmergency,languagesAndLayouts]){
      try{await check(browser,'http://127.0.0.1:'+server.address().port+'/');console.log('PASS',name,check.name);}
      catch(e){failed++;console.error('FAIL',name,check.name,e.stack);}
    }}finally{await browser.close();}
  }}finally{server.closeAllConnections();server.close();}
  if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
