// Fullscreen controls: synthetic data, isolated browser storage, silent media.
const assert=require('node:assert/strict');
const {resolve,join}=require('node:path');
const {mkdirSync}=require('node:fs');
const engines=require('playwright-core');
const root=resolve(__dirname,'..'),baseline=process.argv.includes('--baseline');
const source=baseline?join(root,'proof/v62-fullscreen-baseline'):root;
const proof=join(root,'proof');mkdirSync(proof,{recursive:true});
async function setup(browser,viewport={width:844,height:390}){
  const context=await browser.newContext({viewport,hasTouch:true,locale:'zh-CN',serviceWorkers:'block',reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
    const file=new URL(r.request().url()).pathname.slice(1)||'index.html';
    if(!['index.html','app.js','styles.css','icon.svg','manifest.webmanifest','audio/manifest.json'].includes(file))return r.abort();
    return r.fulfill({path:resolve(file.startsWith('audio/')?root:source,file)});
  });
  await page.addInitScript(()=>{
    window.controlProbe={locks:[],unlocks:0,exits:0,portrait:'reject',landscape:'resolve',fullscreen:null};
    Object.defineProperty(document,'fullscreenElement',{configurable:true,get(){return controlProbe.fullscreen;}});
    HTMLElement.prototype.requestFullscreen=function(){controlProbe.fullscreen=this;document.dispatchEvent(new Event('fullscreenchange'));return Promise.resolve();};
    document.exitFullscreen=function(){controlProbe.exits++;controlProbe.fullscreen=null;document.dispatchEvent(new Event('fullscreenchange'));return Promise.resolve();};
    Object.defineProperty(screen,'orientation',{configurable:true,value:{
      lock(target){controlProbe.locks.push(target);const mode=controlProbe[target];
        if(mode==='reject')return Promise.reject(Error('Synthetic orientation denied'));
        if(mode==='pending')return new Promise(r=>{controlProbe.finishLock=r;});
        return Promise.resolve();},unlock(){controlProbe.unlocks++;}
    }});
    HTMLMediaElement.prototype.play=function(){throw Error('Unexpected real audio');};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});
  });
  await page.goto('http://127.0.0.1/');await page.waitForFunction(()=>document.querySelector('#symptom-grid').children.length);
  await page.evaluate(()=>{state.patientLang='zh';state.clinicLang='en';state.symptom='headache';state.allergyText='Synthetic allergy';renderAll();window.playClip=(s,c,r,t,done)=>{window.finishProbeClip=done;speechStarted();};});
  return {page,context,errors};
}
async function open(page,handoff=false){
  await page.evaluate(handoff=>showToStaff(handoff),handoff);
  if(handoff)await page.evaluate(()=>setHandoffStage('answer'));
  await page.waitForFunction(()=>controlProbe.locks.length>0);
}
async function hitControls(page,label){
  const m=await page.evaluate(()=>{
    const view=window.visualViewport,top=view&&view.scale===1&&!document.fullscreenElement?view.offsetTop:0;
    const height=view&&view.scale===1&&!document.fullscreenElement?view.height:innerHeight;
    const visible=[...document.querySelectorAll('#staff-overlay button')].filter(el=>el.getClientRects().length&&!el.closest('#staff-scroll'));
    return {view:[top,height,innerWidth],buttons:visible.map(el=>{
      const r=el.getBoundingClientRect();const points=[[.5,.5],[.12,.5],[.88,.5],[.5,.15],[.5,.85]];
      return {id:el.id||el.className,rect:r.toJSON(),overflow:el.scrollWidth-el.clientWidth,overflowY:el.scrollHeight-el.clientHeight,
        hits:points.map(([x,y])=>el.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y)))};
    }),scroll:document.getElementById('staff-scroll').getBoundingClientRect().toJSON()};
  });
  assert.ok(m.buttons.length>=5,label+' has toolbar and stage navigation');
  for(const b of m.buttons)assert.ok(b.rect.left>=-1&&b.rect.right<=m.view[2]+1&&b.rect.top>=m.view[0]-1&&b.rect.bottom<=m.view[0]+m.view[1]+1&&b.rect.height>=44&&b.overflow<=1&&b.overflowY<=1&&b.hits.every(Boolean),label+' bounds/hit failure '+JSON.stringify(m));
  assert.ok(m.scroll.height>=48,label+' retains answer/card reading space '+JSON.stringify(m));
}
async function immediateRotation(browser){
  const {page,context}=await setup(browser);
  try{
    await open(page);
    const r=await page.locator('#staff-rotate').boundingBox();
    await page.mouse.click(r.x+r.width/2,r.y+r.height/2);
    await page.waitForTimeout(100);
    assert.ok((await page.evaluate(()=>controlProbe.locks)).includes('portrait'),'rotation is usable immediately after opening the card');
  }finally{await context.close();}
}
async function portraitRecovery(browser){
  const {page,context,errors}=await setup(browser);
  try{
    await open(page);await page.waitForFunction(()=>!document.getElementById('staff-overlay').classList.contains('guarding'));
    const before=await page.evaluate(()=>JSON.stringify(snapshotState()));
    await page.locator('#staff-rotate').click();
    await page.waitForTimeout(1800);
    const hint=await page.locator('#staff-rotate-hint').isVisible();
    const recovered=await page.evaluate(()=>controlProbe.exits>0&&controlProbe.unlocks>0);
    await page.screenshot({path:join(proof,'v63-'+(baseline?'before':'after')+'-portrait-recovery.png')});
    assert.ok(hint||recovered,'rejected portrait request has visible guidance or restores natural orientation');
    assert.equal(await page.locator('#staff-overlay').isVisible(),true,'portrait fallback keeps the enlarged card open');
    assert.equal(await page.evaluate(()=>JSON.stringify(snapshotState())),before,'rotation does not change patient data');
    assert.equal(await page.locator('#staff-rotate').isDisabled(),false,'failed rotation can be retried');
    await hitControls(page,'portrait recovery');
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
}
async function rotationBoundaries(browser){
  for(const mode of ['resolve','pending','missing','exit-denied','exit-pending']){
    const {page,context,errors}=await setup(browser);
    try{
      await open(page);await page.waitForFunction(()=>!document.getElementById('staff-overlay').classList.contains('guarding'));
      await page.evaluate(mode=>{
        controlProbe.portrait=mode;if(mode==='missing')delete screen.orientation.lock;
        if(mode.startsWith('exit-')){
          controlProbe.portrait='reject';document.exitFullscreen=function(){controlProbe.exits++;return mode==='exit-denied'?Promise.reject(Error('Synthetic fullscreen exit denial')):new Promise(()=>{});};
        }
      },mode);
      await page.locator('#staff-rotate').click();
      await page.waitForFunction(()=>controlProbe.exits>0&&document.getElementById('staff-rotate').getAttribute('aria-busy')==='false');
      assert.equal(await page.locator('#staff-overlay').isVisible(),true,mode+' keeps the card open');
      assert.equal(await page.locator('#staff-rotate-hint').isVisible(),true,mode+' has visible orientation guidance');
      if(mode==='pending')await page.evaluate(()=>controlProbe.finishLock());
      await hitControls(page,mode+' portrait fallback');
      assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
  const {page,context}=await setup(browser,{width:390,height:844});
  try{
    await page.evaluate(()=>{HTMLElement.prototype.requestFullscreen=()=>new Promise(r=>{window.finishDelayedFullscreen=r;});showToStaff(false);});
    await page.waitForFunction(()=>!staffRotationTarget);
    await page.evaluate(()=>finishDelayedFullscreen());
    await page.waitForTimeout(100);
    assert.deepEqual(await page.evaluate(()=>controlProbe.locks),[],'a timed-out fullscreen request cannot later start a rotation');
  }finally{await context.close();}
}
async function layoutMatrix(browser){
  const {page,context}=await setup(browser);
  try{
    for(const [width,height,scale] of [[320,568,100],[320,568,200],[568,320,200],[844,390,150],[390,640,150]]){
      await page.setViewportSize({width,height});
      for(const lang of ['zh','es','ar','fr','vi','en']){
        for(const handoff of [false,true]){
          await page.evaluate(({scale,lang})=>{document.documentElement.style.fontSize=scale+'%';state.patientLang=lang;state.clinicLang=lang==='en'?'zh':'en';state.question='when';renderAll();}, {scale,lang});
          await open(page,handoff);await page.waitForFunction(()=>!document.getElementById('staff-overlay').classList.contains('guarding'));
          await hitControls(page,`${lang} ${width}x${height} ${scale}% ${handoff?'question':'card'}`);
          await page.evaluate(()=>hideStaff());
        }
      }
    }
  }finally{await context.close();}
}
async function layeredStates(browser){
  const {page,context,errors}=await setup(browser);
  try{
    for(const [width,height] of [[320,568],[568,320]]){
      await page.setViewportSize({width,height});
      for(const lang of ['zh','es','ar','fr','vi','en']){
        await page.evaluate(lang=>{document.documentElement.style.fontSize='200%';state.patientLang=lang;state.clinicLang=lang==='en'?'zh':'en';renderAll();},lang);
        await open(page);await page.waitForFunction(()=>!document.getElementById('staff-overlay').classList.contains('guarding')&&!staffRotationTarget);
        const label=`${lang} ${width}x${height}`;
        for(const mode of ['playing','paused','retry','troubleshoot','confirm','downloading']){
          await page.evaluate(mode=>{
            stopSpeech();delete heardLanguages[state.clinicLang];
            delete audioDownloading[state.clinicLang];delete audioDownloadProgress[state.clinicLang];
            Object.assign(speechSession,{lang:state.clinicLang,card:true,source:'card',status:STR[state.patientLang].voiceDone});
            if(mode==='playing'||mode==='paused')Object.assign(speechSession,{active:true,ready:true,paused:mode==='paused',replay:function(){},hadAudio:true,total:2,index:1});
            if(mode==='retry'||mode==='troubleshoot')Object.assign(speechSession,{retry:function(){},troubleshoot:mode==='troubleshoot',status:STR[state.patientLang].voiceStillSilent});
            if(mode==='confirm')Object.assign(speechSession,{replay:function(){},hadAudio:true});
            if(mode==='downloading'){
              Object.assign(speechSession,{retry:function(){},status:STR[state.patientLang].voicePreparing});
              audioDownloading[state.clinicLang]=true;audioDownloadProgress[state.clinicLang]={received:20,total:100,phase:'downloading'};
            }
            renderSpeechPlayer();
          },mode);
          try{await hitControls(page,label+' '+mode);}catch(error){await page.screenshot({path:join(proof,'v63-layer-'+lang+'-'+width+'-'+mode+'.png')});throw error;}
        }
        await page.evaluate(()=>{delete audioDownloading[state.clinicLang];delete audioDownloadProgress[state.clinicLang];stopSpeech();});
        await page.locator('#staff-ask-entry').click();
        await page.locator('#handoff-questions button').nth(1).click();
        if(await page.locator('#staff-overlay').getAttribute('data-handoff-stage')==='review'){
          assert.ok((await page.locator('#handoff-recorded').innerText()).trim(),'revisited answer remains readable');
          await page.locator('#staff-speak-slow').click();
        }
        await page.locator('[data-focus-key="handoff-duration:days"]').click();
        assert.equal(await page.evaluate(()=>speechSession.active),false,'answering stops the previous question playback');
        if(process.env.BRIDGEWORDS_UX_PROOF)await page.screenshot({path:join(proof,'v63-answered-'+lang+'-'+width+'.png')});
        await hitControls(page,label+' answered');
        await page.locator('#staff-finish').click();
        for(const id of ['visit-same','visit-new','visit-cancel']){
          await page.locator('#'+id).scrollIntoViewIfNeeded();
          assert.equal(await page.locator('#'+id).evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),true,id+' reachable inside fullscreen');
        }
        await page.locator('#visit-cancel').click();
        await page.locator('#staff-privacy').click();
        const shield=await page.locator('#privacy-reveal').boundingBox();
        assert.ok(shield&&shield.x>=0&&shield.y>=0&&shield.width<=width+1&&shield.height<=height+1,'privacy reveal fits');
        await page.locator('#privacy-reveal').click();
        await hitControls(page,label+' shield restored');
        await page.evaluate(()=>hideStaff());
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
}
(async()=>{
  let failures=0;const names=process.argv.slice(2).filter(s=>!s.startsWith('--'));if(!names.length)names.push('chromium');
  for(const name of names){const browser=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});
    const cases=baseline?[immediateRotation,portraitRecovery]:process.argv.includes('--layers')?[layeredStates]:[immediateRotation,portraitRecovery,rotationBoundaries,layoutMatrix,layeredStates];
    try{for(const fn of cases){
      try{await fn(browser);console.log('PASS',name,fn.name);}catch(e){failures++;console.error('FAIL',name,fn.name,e.stack||e);}
    }}finally{await browser.close();}
  }if(failures)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
