// Isolated lifecycle and layout checks. Playback is simulated and silent.
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const engines = require('playwright-core');
const root = resolve(__dirname, '..');

async function setup(browser) {
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  page.setDefaultTimeout(7000);
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    return ['index.html','app.js','styles.css','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(path)
      ? route.fulfill({path:resolve(root,path)}) : route.abort();
  });
  await page.addInitScript(() => {
    HTMLElement.prototype.requestFullscreen = () => Promise.resolve();
    HTMLMediaElement.prototype.play = function () { throw Error('Unexpected real audio'); };
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});
  });
  await page.goto('http://127.0.0.1/');
  await page.waitForFunction(() => audioManifest);
  await page.evaluate(() => {
    window.playClip = (sources,clip,rate,token,done) => { window.finishCurrent = done; };
  });
  return page;
}

async function noExitFooter(page) {
  for(const [width,height] of [[320,568],[390,844],[812,375],[1366,768]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>{
      state.patientLang='zh';state.clinicLang='en';state.showText='Synthetic long card text. '.repeat(70);renderAll();showToStaff();
    });
    await page.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));
    for(const part of [0,0.5,1]) {
      const bounds=await page.evaluate(part=>{
        const scroll=document.getElementById('staff-scroll');scroll.scrollTop=(scroll.scrollHeight-scroll.clientHeight)*part;
        const text=scroll.getBoundingClientRect(),exit=document.getElementById('staff-exit'),hide=document.getElementById('staff-privacy'),actions=document.querySelector('.staff-controls').getBoundingClientRect();
        const e=exit.getBoundingClientRect(),h=hide.getBoundingClientRect();
        return {bottom:text.bottom,top:text.top,actionsTop:actions.top,actionsBottom:actions.bottom,exitTop:e.top,exitBottom:e.bottom,hideTop:h.top,hideBottom:h.bottom,lastBottom:scroll.lastElementChild.getBoundingClientRect().bottom,
          exitHit:exit.contains(document.elementFromPoint(e.x+e.width/2,e.y+e.height/2)),
          hideHit:hide.contains(document.elementFromPoint(h.x+h.width/2,h.y+h.height/2))};
      },part);
      assert.ok(bounds.bottom<=bounds.actionsTop && bounds.actionsTop-bounds.bottom<=20,width+'px fixed actions follow text without a blank gap '+JSON.stringify(bounds));
      const controls=await page.locator('.staff-controls button').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return{height:r.height,inside:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};}));
      assert.ok(controls.every(b=>b.inside&&b.height>=44&&b.hit),width+'px actual action buttons remain inside the viewport and receive taps');
      assert.ok(bounds.exitHit&&bounds.hideHit,width+'px toolbar controls must remain reachable');
      if(part===1)assert.ok(bounds.lastBottom<=bounds.bottom+1,width+'px final content stays hidden');
    }
    await page.locator('#staff-speak').click();
    const actionBounds=await page.locator('.staff-controls button').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;}));
    assert.deepEqual(actionBounds,[true,true,true],width+'px three card actions remain in the visible footer');
    await page.locator('#staff-exit').click();
    assert.equal(await page.locator('#staff-overlay').isHidden(),true);
  }
}

async function longSpeechPrivacy(page) {
  await page.clock.install();
  await page.locator('#sticky-show').click();
  await page.clock.fastForward(1000);
  await page.locator('#staff-speak').click();
  await page.clock.fastForward(46000);
  assert.equal(await page.locator('#privacy-overlay').isHidden(),true,'active long-card playback must stay visible');
  assert.equal(await page.evaluate(() => speechSession.active),true,'privacy timeout interrupted long speech');
  await page.evaluate(() => { while (speechSession.active) finishCurrent(true); });
  await page.clock.fastForward(44000);
  assert.equal(await page.locator('#privacy-overlay').isHidden(),true,'restart idle period after speech');
  await page.clock.fastForward(2000);
  assert.equal(await page.locator('#privacy-overlay').isVisible(),true,'idle card still shields itself');
}

async function pausedSpeechPrivacy(page) {
  await page.clock.install();
  await page.locator('#sticky-show').click();
  await page.clock.fastForward(1000);
  await page.locator('#staff-speak').click();
  await page.locator('#staff-speak').click();
  await page.clock.fastForward(46000);
  assert.equal(await page.locator('#privacy-overlay').isVisible(),true,'paused cards keep idle protection');
  assert.equal(await page.evaluate(() => speechSession.active),false);
}

async function manualSpeechPrivacy(page) {
  await page.locator('#sticky-show').click();
  await page.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));
  await page.locator('#staff-speak').click();
  await page.locator('#staff-privacy').click();
  assert.equal(await page.locator('#privacy-overlay').isVisible(),true);
  assert.equal(await page.evaluate(()=>speechSession.active),false,'manual shield immediately stops speech');
  assert.equal(await page.locator('#staff-speech-player').isHidden(),true);
}

async function speechProgress(page) {
  await page.locator('#sticky-speak').click();
  assert.match(await page.textContent('#speech-player strong'),/1 \/ 2/);
  await page.evaluate(()=>finishCurrent(true));
  assert.match(await page.textContent('#speech-player strong'),/2 \/ 2/);
  await page.locator('#sticky-speak').click();
  assert.match(await page.textContent('#speech-player strong'),/2 \/ 2/);
  assert.equal(await page.evaluate(()=>speechSession.paused),true);
  await page.locator('#speech-player button').last().click();
  assert.equal(await page.locator('#speech-player').isHidden(),true);
}

async function shieldAfterFailure(page) {
  await page.locator('#sticky-speak').click();
  await page.evaluate(() => { while(speechSession.active) finishCurrent(false); });
  assert.equal(await page.locator('#speech-player').isVisible(),true);
  await page.evaluate(() => showPrivacy());
  assert.equal(await page.locator('#speech-player').isHidden(),true,'shield hides skipped patient text');
  assert.equal(await page.locator('#privacy-reveal').evaluate(el=>document.activeElement===el),true);
}

async function wakeLockLifecycle(page) {
  await page.evaluate(() => {
    window.wakeProbe={pending:[],released:[]};
    Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:()=>new Promise(resolve=>wakeProbe.pending.push(resolve))}});
    showToStaff(); hideStaff(); showToStaff();
    wakeProbe.pending[0]({release:async()=>wakeProbe.released.push('old')});
  });
  await page.evaluate(()=>Promise.resolve());
  assert.deepEqual(await page.evaluate(()=>wakeProbe.released),['old'],'late screen lock from a closed card must be released');
  await page.evaluate(()=>{
    wakeProbe.pending[1]({release:async()=>wakeProbe.released.push('current')});
  });
  await page.evaluate(()=>hideStaff());
  assert.deepEqual(await page.evaluate(()=>wakeProbe.released),['old','current']);
  await page.evaluate(()=>{
    showToStaff(); hideStaff();
    wakeProbe.pending[2]({release:async()=>wakeProbe.released.push('closed')});
  });
  await page.evaluate(()=>Promise.resolve());
  assert.deepEqual(await page.evaluate(()=>wakeProbe.released),['old','current','closed']);
}

async function playerLayout(page) {
  for (const [width,height,percent] of [[320,568,200],[812,375,200],[320,568,400],[1366,768,400]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(percent => {
      document.documentElement.style.fontSize=percent+'%';
      resetCardSelections();
      Object.assign(state,{patientLang:'ar',clinicLang:'fr',showText:'Synthetic long card. '.repeat(60)});
      renderAll(); showToStaff();
    },percent);
    await page.waitForFunction(()=>!document.querySelector('#staff-overlay').classList.contains('guarding'));
    await page.evaluate(()=>speakSegments([STR.fr.help], 'fr'));
    const metrics=await page.evaluate(()=>{
      const ids=['staff-scroll','staff-speech-player','staff-exit'];
      return ids.map(id=>{
        const el=document.getElementById(id), r=el.getBoundingClientRect();
        return {id,top:r.top,bottom:r.bottom,height:r.height,left:r.left,right:r.right,scrollWidth:el.scrollWidth,width:el.clientWidth};
      });
    });
    for(const r of metrics) assert.ok(r.top>=-1 && r.bottom<=height+1 && r.left>=-1 && r.right<=width+1 && r.scrollWidth<=r.width+1,
      width+'x'+height+' text '+percent+' '+JSON.stringify(metrics));
    assert.ok(metrics[0].height>=48,'card retains a readable scroll area');
    await page.evaluate(()=>hideStaff());
  }
}

async function wakeLockPrivacy(page) {
  await page.evaluate(async()=>{
    window.locks={requested:0,released:0};
    Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{
      locks.requested++;
      return {release:async()=>{locks.released++;}};
    }}});
    showToStaff(); await Promise.resolve();
  });
  await page.evaluate(()=>showPrivacy());
  assert.deepEqual(await page.evaluate(()=>locks),{requested:1,released:1},'shielded card can let the screen sleep');
  await page.evaluate(()=>hidePrivacy());
  assert.deepEqual(await page.evaluate(()=>locks),{requested:2,released:1},'revealed card can stay awake');
  await page.evaluate(()=>hideStaff());
  assert.deepEqual(await page.evaluate(()=>locks),{requested:2,released:2});
}

(async()=>{
  let failures=0;
  for(const name of process.argv.slice(2).length ? process.argv.slice(2) : ['chromium','firefox','webkit']){
    const browser=await engines[name].launch();
    try {
      for(const check of [noExitFooter,longSpeechPrivacy,pausedSpeechPrivacy,manualSpeechPrivacy,speechProgress,shieldAfterFailure,wakeLockLifecycle,wakeLockPrivacy,playerLayout]){
        const page=await setup(browser);
        try { await check(page); console.log('PASS',name,check.name); }
        catch(e){failures++;console.error('FAIL',name,check.name,e.message);}
        finally{await page.close();}
      }
    }finally{await browser.close();}
  }
  if(failures)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
