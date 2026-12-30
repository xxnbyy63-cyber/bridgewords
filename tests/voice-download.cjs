// Local, synthetic download tests. No real audio is played.
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const {readFileSync,mkdtempSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {resolve,extname,sep}=require('node:path');
const engines=require('playwright-core');
const root=resolve(__dirname,'..'),manifest=require('../audio/manifest.json');
let fullRequests={},gates={},failFiles=new Set();
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html',file=resolve(root,path);
  if(!file.startsWith(root+sep))return res.writeHead(404).end();
  try{
    const data=readFileSync(file);
    if(path.endsWith('.mp3')){
      if(req.headers.range){
        const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
        if(!match)return res.writeHead(416).end();
        const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),data.length-1):data.length-1;
        return res.writeHead(206,{'Content-Type':'audio/mpeg','Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1}).end(data.subarray(start,end+1));
      }
      fullRequests[path]=(fullRequests[path]||0)+1;
      if(failFiles.has(path))return res.writeHead(503).end();
      res.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':data.length});
      if(gates[path]){
        const gate=gates[path];res.write(data.subarray(0,Math.floor(data.length/3)));
        await gate.promise;if(!res.destroyed)res.end(data.subarray(Math.floor(data.length/3)));return;
      }
      return res.end(data);
    }
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(data);
  }catch{res.writeHead(404).end();}
});
function hold(path){let release;const promise=new Promise(r=>release=r);gates[path]={promise,release};return ()=>{delete gates[path];release();};}
async function setup(browser,url){
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(()=>{
    HTMLElement.prototype.requestFullscreen=()=>Promise.reject(Error('Unavailable'));
    HTMLMediaElement.prototype.play=()=>{throw Error('Unexpected real audio');};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});
    window.persistCalls=0;
    if(navigator.storage)Object.defineProperty(navigator.storage,'persist',{configurable:true,value:()=>{persistCalls++;return Promise.resolve(true);}});
  });
  const page=await context.newPage();page.setDefaultTimeout(9000);
  await page.goto(url);await page.waitForFunction(()=>navigator.serviceWorker.controller&&audioManifest);
  return {context,page};
}
async function stableProgressAndReuse(browser,url){
  const path='audio/'+manifest.en.file,release=hold(path),before=fullRequests[path]||0;
  const {context,page}=await setup(browser,url);
  try{
    await page.locator('#settings-menu summary').tap();
    const button=page.locator('[data-download-language="en"]');
    await button.scrollIntoViewIfNeeded();
    await button.evaluate(el=>window.originalDownloadButton=el);
    await button.tap();
    await page.waitForFunction(()=>audioDownloadProgress.en?.received>0);
    assert.equal(await page.locator('#settings-menu').evaluate(el=>el.open),true,'download click does not close Settings');
    assert.equal(await button.evaluate(el=>el===originalDownloadButton),true,'progress updates preserve button nodes');
    const progress=page.locator('[data-voice-language="en"] progress');
    const info=await progress.evaluate(el=>({value:el.value,max:el.max,hidden:el.hidden}));
    assert.ok(!info.hidden&&info.value>0&&info.value<info.max,'actual streamed progress');
    assert.equal(await button.isDisabled(),true);
    assert.equal(fullRequests[path]-before,1);
    // A second controlled client joins the same full-file transfer.
    const other=await context.newPage();await other.goto(url);
    await other.waitForFunction(()=>audioDownloading.en&&audioDownloadProgress.en?.received>0);
    await other.evaluate(()=>{window.joined=fetch('audio/'+audioManifest.en.file).then(r=>r.arrayBuffer());});
    await page.reload();await page.waitForFunction(()=>audioDownloading.en&&audioDownloadProgress.en?.received>0);
    assert.equal(fullRequests[path]-before,1,'reload and another tab do not restart the full download');
    release();
    await page.waitForFunction(()=>audioReady.en&&!audioDownloading.en);
    await other.evaluate(()=>joined);
    await page.locator('#settings-menu summary').tap();
    assert.equal(await progress.isHidden(),true);
    assert.match(await page.locator('[data-voice-language="en"] > span').textContent(),/离线语音已就绪|Ready without internet/);
    for(let n=0;n<2;n++){
      await page.reload();await page.waitForFunction(()=>audioReady.en);
      const response=await page.evaluate(async()=>{
        const r=await fetch('audio/'+audioManifest.en.file,{headers:{Range:'bytes=0-127'}});
        return {status:r.status,bytes:(await r.arrayBuffer()).byteLength};
      });
      assert.deepEqual(response,{status:206,bytes:128});
    }
    assert.equal(fullRequests[path]-before,1,'ready cache remains after repeated refresh');
    failFiles.add(path);
    assert.equal(await page.evaluate(async()=>{const r=await fetch('audio/'+audioManifest.en.file);return (await r.arrayBuffer()).byteLength;}),manifest.en.bytes,'ready cache survives unavailable origin');
    assert.equal(fullRequests[path]-before,1);
  }finally{release();failFiles.delete(path);await context.close();}
}
async function retryWaitsWithoutReplay(browser,url){
  const path='audio/'+manifest.en.file,release=hold(path);
  const {context,page}=await setup(browser,url);
  try{
    await page.evaluate(()=>{window.download=downloadVoice('en');});
    await page.waitForFunction(()=>audioDownloadProgress.en?.received>0);
    await page.evaluate(()=>{
      window.clipCalls=0;window.playClip=(s,c,r,t,done)=>{clipCalls++;done(false);};
      speakSegments([STR.en.help],'en');
    });
    const retry=page.locator('#sticky-speak[data-speech-action="retry"]');
    assert.equal(await retry.isDisabled(),true);
    assert.equal(await page.locator('#speech-player .speech-download-progress').isVisible(),true);
    for(const [width,height] of [[320,568],[812,375]]){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>{document.documentElement.style.fontSize='200%';renderSpeechPlayer();});
      assert.equal(await page.locator('#speech-player').evaluate(el=>{
        const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+1;
      }),true,'download progress fits phone and landscape layouts');
    }
    await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{document.documentElement.style.fontSize='100%';});
    const count=await page.evaluate(()=>clipCalls),attempt=await page.evaluate(()=>speechSession.attempt);
    await page.evaluate(()=>{for(let i=0;i<6;i++){document.querySelector('[data-speech-action="retry"]').click();speakSegments([STR.en.help],'en');}});
    assert.equal(await page.evaluate(()=>clipCalls),count);
    assert.equal(await page.evaluate(()=>speechSession.attempt),attempt);
    release();await page.evaluate(()=>download);
    await page.waitForFunction(()=>!audioDownloading.en);
    assert.equal(await retry.isEnabled(),true);
    assert.equal(await page.evaluate(()=>clipCalls),count,'download completion never autoplays');
    await retry.tap();assert.equal(await page.evaluate(()=>clipCalls),count+1);
    await page.evaluate(()=>{stopSpeech();window.playClip=(s,c,r,t,done)=>{clipCalls++;};speakSegments([STR.en.help],'en');});
    const token=await page.evaluate(()=>speakToken),calls=await page.evaluate(()=>clipCalls);
    await page.evaluate(()=>{for(let i=0;i<6;i++)speakSegments([STR.en.help],'en');});
    assert.equal(await page.evaluate(()=>speakToken),token,'preparing repeats do not cancel the active attempt');
    assert.equal(await page.evaluate(()=>clipCalls),calls);
    await page.locator('#emergency-strip').tap();
    await page.locator('[data-focus-key="emergency-inline-grid-cant_breathe"]').tap();
    assert.equal(await page.locator('#staff-overlay').isVisible(),true,'emergency text stays reachable');
    assert.equal(await page.evaluate(()=>speechSession.active),false);
  }finally{release();await context.close();}
}
async function failedDownloadCanRetry(browser,url){
  const path='audio/'+manifest.fr.file;
  const {context,page}=await setup(browser,url);
  try{
    await page.evaluate(()=>{
      if(navigator.storage&&navigator.storage.persist)Object.defineProperty(navigator.storage,'persist',{
        configurable:true,value:()=>{persistCalls++;return Promise.resolve(false);}
      });
    });
    failFiles.add(path);
    await page.evaluate(()=>downloadVoice('fr'));
    assert.equal(await page.evaluate(()=>audioReady.fr===true),false);
    assert.equal(await page.evaluate(()=>audioDownloading.fr),false);
    assert.equal(await page.locator('[data-download-language="fr"]').isEnabled(),true);
    failFiles.delete(path);
    await page.evaluate(()=>downloadVoice('fr'));
    assert.equal(await page.evaluate(()=>audioReady.fr),true);
    assert.equal(await page.evaluate(()=>voicePersistenceGranted),false,'denied persistence still permits a verified cached download');
    assert.equal(await page.evaluate(()=>persistCalls),await page.evaluate(()=>navigator.storage&&navigator.storage.persist?1:0),'persistence requested once when supported and never required for cache use');
  }finally{failFiles.delete(path);await context.close();}
}
async function foregroundRecoversInterruptedDownload(browser,url){
  const {context,page}=await setup(browser,url);
  try{
    // Represents a suspended phone page whose old worker no longer has a job.
    await page.evaluate(()=>{
      audioDownloading.en=true;
      audioDownloadProgress.en={file:audioManifest.en.file,phase:'downloading',received:100,total:audioManifest.en.bytes,revision:1};
      renderVoiceDownloads();window.dispatchEvent(new Event('pageshow'));
    });
    await page.waitForFunction(()=>!audioDownloading.en);
    assert.equal(await page.locator('[data-download-language="en"]').isEnabled(),true,'foreground snapshot unlocks a lost transfer');
    assert.equal(await page.evaluate(()=>audioReady.en===true),false,'interruption cannot claim a complete download');
    assert.equal(await page.evaluate(()=>audioDownloadErrors.en),true);
  }finally{await context.close();}
}
async function replacedMandarinNeedsNewDownload(browser,url){
  const {context,page}=await setup(browser,url);
  try{
    await page.evaluate(async()=>{
      localStorage.setItem('bridgewords.speechUpgradeProbe','synthetic-saved-card');
      const c=await caches.open(AUDIO_CACHE);
      await c.put(new URL('audio/zh-v49.mp3',location.href),await fetch('audio/zh-v49.mp3'));
      await refreshVoiceReadiness('zh');
    });
    assert.equal(await page.evaluate(()=>audioReady.zh),false,'a downloaded old pack must not claim the replacement is ready');
    await page.evaluate(()=>downloadVoice('zh'));
    await page.waitForFunction(()=>audioReady.zh&&!audioDownloading.zh);
    await page.reload();await page.waitForFunction(()=>audioReady.zh);
    assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.speechUpgradeProbe')),'synthetic-saved-card');
    failFiles.add('audio/'+manifest.zh.file);
    const result=await page.evaluate(async()=>{
      const r=await fetch('audio/'+audioManifest.zh.file,{headers:{Range:'bytes=0-127'}});
      return {status:r.status,bytes:(await r.arrayBuffer()).byteLength};
    });
    assert.deepEqual(result,{status:206,bytes:128});
  }finally{failFiles.delete('audio/'+manifest.zh.file);await context.close();}
}
async function survivesBrowserRestart(name,url){
  const directory=mkdtempSync(resolve(tmpdir(),'bridgewords-voices-'));
  const path='audio/'+manifest.zh.file,before=fullRequests[path]||0;
  let context;
  try{
    for(let run=0;run<2;run++){
      context=await engines[name].launchPersistentContext(directory,{viewport:{width:390,height:844},...(name==='chromium'?{args:['--mute-audio']}:{})});
      await context.addInitScript(()=>{HTMLMediaElement.prototype.play=()=>{throw Error('Unexpected playback');};});
      const page=await context.newPage();await page.goto(url);
      await page.waitForFunction(()=>navigator.serviceWorker.controller&&audioManifest);
      if(!run)await page.evaluate(()=>downloadVoice('zh'));
      if(!run)await page.evaluate(async()=>{
        const cache=await caches.open('voice-restart-control');
        await cache.put(new URL('plain-control',location.href),new Response('PLAIN-CACHE-CONTROL'));
        localStorage.setItem('voice-restart-control','saved');
      });
      try{await page.waitForFunction(()=>audioReady.zh,null,{timeout:5000});}
      catch(error){throw Error('restart run '+run+' '+JSON.stringify(await page.evaluate(async()=>({
        ready:audioReady.zh,cacheNames:await caches.keys(),saved:!!await(await caches.open(AUDIO_CACHE)).match(new URL('audio/'+audioManifest.zh.file,location.href).href),
        controlled:!!navigator.serviceWorker.controller,errors:audioDownloadErrors,
        plainControl:!!await(await caches.open('voice-restart-control')).match(new URL('plain-control',location.href)),
        localControl:localStorage.getItem('voice-restart-control')
      })))+' '+error.message);}
      assert.equal(await page.evaluate(async()=>{const r=await fetch('audio/'+audioManifest.zh.file,{headers:{Range:'bytes=0-127'}});return r.status;}),206);
      await context.close();context=null;
    }
    assert.equal(fullRequests[path]-before,1,'browser restart reuses the saved voice');
  }finally{
    if(context)await context.close();
    if(!directory.startsWith(resolve(tmpdir())+sep+'bridgewords-voices-'))throw Error('Unexpected fixture path');
    rmSync(directory,{recursive:true,force:true});
  }
}
module.exports={server,hold,fullRequests,failFiles};
if(require.main===module)(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));let failed=0;
  const args=process.argv.slice(2),names=args.filter(arg=>arg!=='--restart-webkit');
  try{for(const name of names.length?names:['chromium','firefox','webkit']){
    const browser=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});
    try{for(const check of [stableProgressAndReuse,retryWaitsWithoutReplay,failedDownloadCanRetry,foregroundRecoversInterruptedDownload,replacedMandarinNeedsNewDownload]){
      try{await check(browser,'http://127.0.0.1:'+server.address().port+'/');console.log('PASS',name,check.name);}
      catch(e){failed++;console.error('FAIL',name,check.name,e.stack);}
    }}finally{await browser.close();}
    if(name==='webkit' && process.platform==='win32' && !args.includes('--restart-webkit'))
      console.log('SKIP Windows Playwright WebKit browser restart: plain Cache Storage entries are also lost; use --restart-webkit to reproduce. Refresh and cache reuse were tested above.');
    else {
      try{await survivesBrowserRestart(name,'http://127.0.0.1:'+server.address().port+'/');console.log('PASS',name,'survivesBrowserRestart');}
      catch(e){failed++;console.error('FAIL',name,'survivesBrowserRestart',e.stack);}
    }
  }}finally{Object.values(gates).forEach(g=>g.release());server.closeAllConnections();server.close();}
  if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
