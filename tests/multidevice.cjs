// Isolated device/layout regressions. Uses synthetic data and silent simulated media.
const assert = require('node:assert/strict');
const {resolve} = require('node:path');
const engines = require('playwright-core');
const root = resolve(__dirname,'..');

async function setup(browser) {
  const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',hasTouch:true});
  page.setDefaultTimeout(7000);
  await page.route('**/*',route=>{
    const file=new URL(route.request().url()).pathname.slice(1)||'index.html';
    return ['index.html','app.js','styles.css','audio/manifest.json','icon.svg','manifest.webmanifest'].includes(file)
      ? route.fulfill({path:resolve(root,file)}) : route.abort();
  });
  await page.addInitScript(()=>{
    HTMLElement.prototype.requestFullscreen=()=>Promise.reject(Error('Unavailable'));
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});
    HTMLMediaElement.prototype.play=()=>{throw Error('Unexpected playback');};
  });
  await page.goto('http://127.0.0.1/');
  await page.waitForFunction(()=>audioManifest);
  return page;
}
async function reflowAcrossDevices(page) {
  const configs=[[320,568,100],[390,844,150],[768,1024,200],[1024,768,150],
    [1366,768,200],[1920,1080,100],[844,390,150],[390,360,100]];
  let combinations=0;
  for(const [width,height,scale] of configs) {
    await page.setViewportSize({width,height});
    for(const lang of ['zh','en','fr','es','vi','ar']) {
      for(const clinic of [false,true]) {
        await page.evaluate(({scale,lang,clinic})=>{
          document.documentElement.style.fontSize=scale+'%';
          state.patientLang=lang;state.clinicLang=lang==='fr'?'ar':'fr';renderAll();setView(clinic);
          for(const element of document.querySelectorAll('main details'))element.open=true;
        },{scale,lang,clinic});
        const overflow=await page.evaluate(()=>{
          const controls=[...document.querySelectorAll('main button,main summary,main input,main select,main textarea,.emergency-strip,#sticky-bar button,.topbar button,.topbar summary')];
          return controls.filter(el=>{
            if(!el.getClientRects().length||Number(getComputedStyle(el).opacity)===0||getComputedStyle(el).visibility==='hidden')return false;
            for(let node=el.parentElement;node;node=node.parentElement) {
              if(node.tagName==='DETAILS'&&!node.open&&!node.querySelector(':scope > summary')?.contains(el))return false;
            }
            return true;
          }).flatMap(el=>{
            const rect=el.getBoundingClientRect();
            return rect.left< -1||rect.right>innerWidth+1||el.scrollWidth>el.clientWidth+2
              ? [{id:el.id||el.getAttribute('data-focus-key')||el.tagName,overflow:el.scrollWidth-el.clientWidth,left:rect.left,right:rect.right}] : [];
          });
        });
        assert.deepEqual(overflow,[],`${width}x${height}, ${scale}% text, ${lang}, ${clinic?'clinic':'patient'}`);
        combinations++;
      }
    }
  }
  return combinations+' size/language/view combinations';
}
function luminance(color) {
  const values=color.match(/[\d.]+/g).slice(0,3).map(Number).map(n=>{
    n/=255;return n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4;
  });
  return values[0]*0.2126+values[1]*0.7152+values[2]*0.0722;
}
async function speechPanelContrast(page) {
  await page.setViewportSize({width:390,height:844});
  for(const scheme of ['dark','light']) {
    await page.emulateMedia({colorScheme:scheme});
    for(const sunlight of [false,true]) {
      for(const staff of [false,true]) {
        for(const mode of ['active','retry','help','confirm']) {
          await page.evaluate(({sunlight,staff,mode})=>{
            stopSpeech();hideStaff();document.body.classList.toggle('sunlight',sunlight);
            if(staff)showToStaff();
            window.playClip=(s,c,r,t,done)=>{
              if(mode==='active'){speechStarted();return;}
              if(mode==='confirm')speechStarted();
              done(mode==='confirm',s[0]);
            };
            speakSegments([STR.en.help],'en',undefined,undefined,mode==='help'?1:0);
          },{sunlight,staff,mode});
          const colors=await page.locator(staff?'#staff-speech-player':'#speech-player').evaluate(el=>({
            foreground:getComputedStyle(el.querySelector('strong')).color,background:getComputedStyle(el).backgroundColor
          }));
          const a=luminance(colors.foreground),b=luminance(colors.background);
          const contrast=(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
          assert.ok(contrast>=4.5,`${scheme}, sunlight=${sunlight}, staff=${staff}, ${mode}: contrast ${contrast.toFixed(2)} ${JSON.stringify(colors)}`);
        }
      }
    }
  }
  return '32 theme/location/playback combinations';
}
(async()=>{
  let failed=0;
  for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium','firefox','webkit']) {
    const browser=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});
    try {for(const check of [reflowAcrossDevices,speechPanelContrast]) {
      const page=await setup(browser);const errors=[];page.on('pageerror',error=>errors.push(error.message));
      try {const detail=await check(page);assert.deepEqual(errors,[]);console.log('PASS',name,check.name,detail);}
      catch(error){failed++;console.error('FAIL',name,check.name,error.message);}
      finally {await page.close();}
    }} finally {await browser.close();}
  }
  if(failed)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
