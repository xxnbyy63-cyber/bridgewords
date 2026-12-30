// Enlarged cards only. Synthetic data, isolated storage and simulated silent audio.
const assert = require('node:assert/strict');
const {resolve} = require('node:path');
const engines = require('playwright-core');
const root = resolve(__dirname, '..');

async function setup(browser) {
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
  page.setDefaultTimeout(7000);
  await page.route('**/*', route => {
    const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    return ['index.html','styles.css','app.js','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(file)
      ? route.fulfill({path:resolve(root,file)}) : route.abort();
  });
  await page.addInitScript(() => {
    HTMLElement.prototype.requestFullscreen = () => Promise.resolve();
    HTMLMediaElement.prototype.play = () => { throw Error('Unexpected real playback'); };
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});
  });
  await page.goto('http://127.0.0.1/');
  await page.waitForFunction(() => audioManifest);
  await page.evaluate(() => {
    state.patientLang='fr';state.clinicLang='es';renderAll();
    window.playClip=(s,c,r,t,done)=>done(false);
  });
  return page;
}
async function openCard(page, handoff=false) {
  await page.evaluate(handoff => showToStaff(handoff), handoff);
  if(handoff)await page.evaluate(()=>setHandoffStage('answer'));
  await page.waitForFunction(() => !document.getElementById('staff-overlay').classList.contains('guarding'));
}
async function dismissPlacement(page) {
  for (const [width,height,scale] of [[320,568,150],[568,320,200],[1366,768,100]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(scale => {document.documentElement.style.fontSize=scale+'%';},scale);
    await openCard(page);
    for (const success of [false,true]) {
      await page.evaluate(success => {window.playClip=(s,c,r,t,done)=>{if(success)speechStarted();done(success,s[0]);};},success);
      await page.locator('#staff-speak').click();
      await page.waitForFunction(() => !speechSession.active);
      if(success){
        assert.equal(await page.locator('#staff-speech-player').isHidden(),true,'Completed playback needs no dismissal');
        continue;
      }
      const metrics=await page.locator('#staff-speech-player').evaluate(el => {
        const p=el.getBoundingClientRect(), close=el.querySelector('.speech-dismiss'), c=close.getBoundingClientRect();
        return {panel:p.toJSON(),close:c.toJSON(),hit:close.contains(document.elementFromPoint(c.x+c.width/2,c.y+c.height/2))};
      });
      const {panel:p,close:c}=metrics;
      assert.ok(c.top>=p.top && c.bottom<=p.bottom+1 && c.left>=p.left && c.right<=p.right+1 && metrics.hit,
        'Close must stay inside its speech panel '+JSON.stringify(metrics));
      await page.locator('#staff-speech-player .speech-dismiss').click();
      assert.equal(await page.locator('#staff-overlay').isVisible(),true);
    }
    await page.evaluate(() => hideStaff());
  }
}
async function dismissFocus(page) {
  await openCard(page);
  for (const mode of ['retry','confirm','stop']) {
    await page.evaluate(mode => {window.playClip=(s,c,r,t,done)=>{if(mode==='stop')return;if(mode==='confirm')speechStarted();done(mode==='confirm',s[0]);};},mode);
    await page.locator('#staff-speak').focus();
    await page.keyboard.press('Enter');
    if(mode==='confirm'){
      assert.equal(await page.locator('#staff-speech-player').isHidden(),true);
      assert.equal(await page.evaluate(() => document.activeElement.id),'staff-speak');
      continue;
    }
    const button=mode==='stop' ? page.locator('#staff-speak-slow')
      : page.locator('#staff-speech-player .speech-dismiss');
    await button.focus();await page.keyboard.press('Enter');
    assert.equal(await page.locator('#staff-speech-player').isHidden(),true);
    assert.equal(await page.evaluate(() => document.activeElement.id),'staff-speak','Dismiss returns to the initiating control');
  }
  await page.evaluate(() => {window.playClip=(s,c,r,t,done)=>{speechStarted();done(true,s[0]);};});
  await page.locator('#staff-speak').focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('#staff-speech-player').isHidden(),true);
  assert.equal(await page.locator('#staff-speech-player [data-speech-action="heard"]').count(),0);
  assert.equal(await page.evaluate(() => document.activeElement.id),'staff-speak');
}
async function painReflow(page) {
  for (const [width,height,scale] of [[320,568,150],[320,568,400],[568,320,400]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(scale => {document.documentElement.style.fontSize=scale+'%';state.question='pain_score';renderAll();},scale);
    await openCard(page,true);
    const overflow=await page.locator('#handoff-pain .pain-btn').evaluateAll(nodes => nodes.filter(el => el.scrollWidth>el.clientWidth+1).map(el=>el.textContent));
    assert.deepEqual(overflow,[],width+'px '+scale+'% pain scores must fit their buttons');
    assert.equal(await page.locator('#staff-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'No sideways scrolling');
    await page.locator('[data-focus-key="handoff-pain-10"]').click();
    assert.equal(await page.evaluate(() => state.pain),10);
    assert.equal(await page.locator('#staff-overlay').getAttribute('data-handoff-stage'),'review');
    assert.match(await page.locator('#handoff-recorded').innerText(),/10\/10/);
    await page.evaluate(() => hideStaff());
  }
}
async function hintPreservesCard(page) {
  await page.setViewportSize({width:568,height:320});
  for (const lang of ['fr','es','en','zh','ar','vi']) {
    await page.evaluate(lang => {
      document.documentElement.style.fontSize='400%';state.patientLang=lang;state.clinicLang=lang==='fr'?'es':'fr';renderAll();
    },lang);
    await openCard(page,true);
    await page.evaluate(() => speakSegments([STR[state.clinicLang].help],state.clinicLang));
    await page.locator('#staff-exit').click();
    const height=await page.locator('#staff-scroll').evaluate(el=>el.clientHeight);
    assert.ok(height>=48,lang+' exit hint and player leave readable card space, got '+height);
    await page.locator('#staff-exit').focus();await page.keyboard.down('Space');
    await page.locator('#staff-overlay').waitFor({state:'hidden'});await page.keyboard.up('Space');
  }
}
async function keyboardReading(page) {
  await page.evaluate(() => {state.showText='Synthetic readable card. '.repeat(100);renderAll();});
  await openCard(page);
  await page.locator('#staff-privacy').focus();await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id),'staff-scroll','Keyboard can enter the long card before action buttons');
  await page.keyboard.press('PageDown');
  await page.waitForFunction(() => document.getElementById('staff-scroll').scrollTop>0);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#staff-overlay').isHidden(),true);
}
async function rotateAndShield(page) {
  await page.evaluate(() => {
    state.showText='Synthetic long card. '.repeat(90);renderAll();
    window.playClip=(s,c,r,t,done)=>{window.finishClip=done;};
  });
  await openCard(page);
  await page.locator('#staff-speak').click();
  for (const [width,height,scale] of [[390,844,150],[844,390,200],[320,568,400],[1366,768,100]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(scale=>{document.documentElement.style.fontSize=scale+'%';},scale);
    const bounds=await page.evaluate(()=>{
      const scroll=document.getElementById('staff-scroll');scroll.scrollTop=scroll.scrollHeight;
      return ['staff-scroll','staff-speech-player','staff-exit','staff-privacy'].map(id=>{
        const el=document.getElementById(id),r=el.getBoundingClientRect();
        return {id,left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height,overflow:el.scrollWidth-el.clientWidth};
      });
    });
    for(const r of bounds)assert.ok(r.left>=-1&&r.top>=-1&&r.right<=width+1&&r.bottom<=height+1&&r.overflow<=1,JSON.stringify(bounds));
    assert.ok(bounds[0].height>=48 && bounds[1].top>=bounds[0].bottom,'Text and player retain separate space');
    assert.equal(await page.locator('#staff-scroll').evaluate(el=>el.lastElementChild.getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom+1),true);
  }
  const text=await page.textContent('#staff-main');
  await page.locator('#staff-privacy').click();
  assert.equal(await page.evaluate(()=>speechSession.active),false);
  await page.locator('#privacy-reveal').click();
  assert.equal(await page.textContent('#staff-main'),text);
  await page.locator('#staff-exit').click();
  assert.equal(await page.locator('[inert]').count(),0);
}
async function mobileActionBar(page) {
  for(const [width,height,scale,handoff] of [[390,844,100,false],[844,390,100,false],[320,568,150,false],[390,844,100,true],[568,320,150,true]]){
    await page.setViewportSize({width,height});
    await page.evaluate(scale=>{document.documentElement.style.fontSize=scale+'%';state.showText='Readable card. '.repeat(60);renderAll();},scale);
    await openCard(page,handoff);
    await page.evaluate(()=>{window.playClip=(s,c,r,t,done)=>{window.finishActiveClip=done;speechStarted();};});
    await page.locator(handoff?'#handoff-play-question':'#staff-speak').click();
    const m=await page.evaluate(()=>{
      const r=id=>document.getElementById(id).getBoundingClientRect();
      return {scroll:r('staff-scroll'),controls:document.querySelector('.staff-controls').getBoundingClientRect(),
        speak:r('staff-speak'),slow:r('staff-speak-slow'),ask:r('staff-ask-entry'),player:r('staff-speech-player')};
    });
    assert.ok(m.controls.bottom<=height+1&&m.controls.top>=m.scroll.bottom-1,'action bar stays directly below text');
    const visibleActions=[m.speak,m.slow,m.ask].filter(r=>r.height>0);
    for(const button of visibleActions)assert.ok(button.top>=m.controls.top&&button.bottom<=m.controls.bottom&&button.left>=0&&button.right<=width+1,'card actions remain visible');
    assert.equal(await page.locator('#staff-ask-entry').isVisible(),true);
    if(handoff)assert.ok(m.slow.width>=80&&m.ask.width>=80,'answer stage retains change-question and back-to-card actions');
    assert.ok(m.player.left>=m.controls.left&&m.player.right<=m.controls.right,'speech status stays inside the shared footer');
    assert.ok(m.player.height<=Math.min(height*.24,150)+1,'playing status with speech target stays compact '+JSON.stringify(m));
    const hits=await page.locator('.staff-controls>button').evaluateAll(nodes=>nodes.filter(el=>el.getClientRects().length>0).map(el=>{const r=el.getBoundingClientRect();return el===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)||el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));
    assert.deepEqual(hits,visibleActions.map(()=>true),'fixed-bar actions receive taps without scrolling');
    const playerButtons=await page.locator(handoff?'#staff-speech-player .speech-controls button':'#staff-speak,#staff-speak-slow').evaluateAll(nodes=>nodes.map(el=>{
      const r=el.getBoundingClientRect(),p=el.closest('.staff-controls').getBoundingClientRect();
      return {label:el.textContent,height:r.height,top:r.top,bottom:r.bottom,panel:[p.top,p.bottom],hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
    }));
    assert.ok(playerButtons.length>=2&&playerButtons.every(b=>b.height>=44&&b.top>=b.panel[0]&&b.bottom<=b.panel[1]+1&&b.hit),'pause/stop controls fit inside compact player and receive taps '+JSON.stringify({width,height,scale,handoff,playerButtons,m:m.player}));
    await page.evaluate(()=>{speechSession.active=false;speechSession.paused=false;speechSession.status='Audio unavailable';speechSession.retry=function(){};renderSpeechPlayer();});
    const retryMetrics=await page.evaluate(handoff=>{const p=document.getElementById('staff-speech-player'),r=p.getBoundingClientRect(),button=handoff?p.querySelector('[data-speech-action="retry"]'):document.getElementById('staff-speak'),b=button.getBoundingClientRect();return {height:r.height,retryHeight:b.height,retryHit:button.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))};},handoff);
    assert.ok(retryMetrics.height<=90&&retryMetrics.retryHeight>=44&&retryMetrics.retryHit,'retry prompt stays compact and tap-ready '+JSON.stringify({width,height,scale,handoff,retryMetrics}));
    await page.evaluate(()=>hideStaff());
  }
}
async function rotationRecovery(page) {
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluate(()=>{
    window.rotationCalls=[];window.unlockCalls=0;
    Object.defineProperty(screen,'orientation',{configurable:true,value:{
      lock(mode){rotationCalls.push(mode);return Promise.reject(Error('synthetic unsupported rotation'));},
      unlock(){unlockCalls++;}
    }});
    HTMLElement.prototype.requestFullscreen=()=>Promise.reject(Error('synthetic denied fullscreen'));
  });
  await openCard(page);
  assert.deepEqual(await page.evaluate(()=>rotationCalls),['landscape']);
  assert.equal(await page.locator('#staff-rotate-hint').isVisible(),true);
  await page.locator('#staff-rotate').click();
  await page.waitForFunction(()=>rotationCalls.length===2);
  assert.equal(await page.locator('#staff-ask-entry').isVisible(),true,'denied rotation keeps the card usable');
  await page.evaluate(()=>hideStaff());
  assert.ok(await page.evaluate(()=>unlockCalls>0),'exit releases the requested orientation');
  await page.evaluate(()=>{
    rotationCalls=[];
    HTMLElement.prototype.requestFullscreen=()=>new Promise(r=>window.finishFullscreen=r);
    showToStaff(false);hideStaff();finishFullscreen();
  });
  await page.waitForTimeout(50);
  assert.deepEqual(await page.evaluate(()=>rotationCalls),[],'a late fullscreen result cannot rotate a closed card');
  await page.evaluate(()=>{
    HTMLElement.prototype.requestFullscreen=()=>Promise.resolve();
    screen.orientation.lock=mode=>{rotationCalls.push(mode);return new Promise(r=>window.finishRotation=r);};
    showToStaff(false);
  });
  await page.waitForFunction(()=>!!window.finishRotation);
  const unlocks=await page.evaluate(()=>{hideStaff();return unlockCalls;});
  await page.evaluate(()=>finishRotation());
  await page.waitForFunction(n=>unlockCalls>n,unlocks);
  assert.deepEqual(errors,[]);
}
async function secondaryContentAndViewport(page) {
  await page.evaluate(()=>{state.showText='Synthetic full card. '.repeat(30);renderAll();});
  await openCard(page);
  await page.evaluate(()=>document.getElementById('staff-scroll').click());
  assert.equal(await page.locator('#staff-overlay').isVisible(),true,'touching the reading area must not dismiss a card held for staff');
  assert.equal(await page.locator('#staff-translation').evaluate(e=>e.open),false);
  assert.equal(await page.locator('#staff-support').evaluate(e=>e.open),false);
  await page.locator('#staff-translation>summary').click();
  assert.equal(await page.locator('#staff-own').isVisible(),true);
  await page.locator('#staff-support>summary').click();
  await page.locator('#staff-communication [data-request="repeat"]').click();
  assert.equal(await page.locator('#staff-communication .communication-request').isVisible(),true);
  for(const offset of [0,40]){
    await page.evaluate(offset=>{
      Object.defineProperty(window,'visualViewport',{configurable:true,value:{height:460,offsetTop:offset,scale:1}});
      syncStaffViewport();
    },offset);
    const metrics=await page.evaluate(()=>{
      const body=document.querySelector('#staff-scroll').getBoundingClientRect();
      const buttons=[...document.querySelectorAll('.staff-controls>button')].map(el=>{
        const r=el.getBoundingClientRect();return {bottom:r.bottom,top:r.top,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
      });return {body:body.toJSON(),buttons};
    });
    assert.ok(metrics.body.height>=48);
    assert.ok(metrics.buttons.every(b=>b.bottom<=460+offset+1&&b.top>=offset&&b.hit),'browser bars cannot cover the action row');
  }
  await page.evaluate(()=>{visualViewport.scale=2;syncStaffViewport();});
  assert.equal(await page.locator('#staff-overlay').evaluate(e=>e.clientHeight),844,'pinch zoom keeps the layout viewport');
}
(async()=>{
  let failures=0;
  for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium','firefox','webkit']) {
    const browser=await engines[name].launch({...(name==='chromium'?{args:['--mute-audio']}:{})});
    try {for(const check of [dismissPlacement,dismissFocus,painReflow,hintPreservesCard,keyboardReading,rotateAndShield,mobileActionBar,rotationRecovery,secondaryContentAndViewport]) {
      const page=await setup(browser);
      try {await check(page);console.log('PASS',name,check.name);}
      catch(error){failures++;console.error('FAIL',name,check.name,error.message);
        console.error('LAYOUT',await page.evaluate(()=>({font:getComputedStyle(document.documentElement).fontSize,viewport:[innerWidth,innerHeight],items:['staff-overlay','staff-scroll','staff-exit','staff-speech-player','staff-speak','staff-speak-slow'].map(id=>{const el=document.getElementById(id),s=getComputedStyle(el);return{id,r:el.getBoundingClientRect().toJSON(),display:s.display,font:s.fontSize,rows:s.gridTemplateRows,columns:s.gridTemplateColumns};})})));
      }
      finally {await page.close();}
    }} finally {await browser.close();}
  }
  if(failures)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});

