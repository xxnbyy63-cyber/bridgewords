// Isolated compatibility checks with synthetic data and a loopback-only origin.
// node tests/compat-audit.cjs [--media] [--portable] [chromium firefox webkit]
// --media exercises hosted playback. --portable exercises embedded audio.
// Both require native decoders and report any playback failure.
// --media-core runs the same six hosted core queues without the separate full-card audit.
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { extname, join, resolve, sep } = require('node:path');
const { pathToFileURL } = require('node:url');
const engines = require('playwright-core');
const root = resolve(__dirname, '..');
const manifest = require('../audio/manifest.json');
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript',
  '.json':'application/json', '.mp3':'audio/mpeg', '.svg':'image/svg+xml',
  '.webmanifest':'application/manifest+json' };
let offlineAudio=false, delayedAudio, manifestDelayMs=0, manifestRequests=0;
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (offlineAudio && pathname.endsWith('.mp3')) return res.writeHead(503).end();
  if (pathname.endsWith('/manifest.json')) {
    manifestRequests++;
    if (manifestDelayMs) await new Promise(resolve => setTimeout(resolve, manifestDelayMs));
  }
  if (delayedAudio && pathname.endsWith('/'+manifest.fr.file)) await delayedAudio;
  const file = resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
  if (!file.startsWith(root + sep)) return res.writeHead(404).end();
  try {
    const data=await readFile(file);
    if (extname(file)==='.mp3' && req.headers.range) {
      const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (match) {
        const start=Number(match[1]), end=match[2]?Math.min(Number(match[2]),data.length-1):data.length-1;
        return res.writeHead(206,{'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+data.length,
          'Content-Length':end-start+1,'Accept-Ranges':'bytes'}).end(data.subarray(start,end+1));
      }
    }
    res.writeHead(200, { 'Content-Type':types[extname(file)] || 'application/octet-stream' }).end(data);
  }
  catch { res.writeHead(404).end(); }
});

async function firstTapAudio(browser,url,name,buttonId='sticky-speak') {
  const device=engines.devices[name==='webkit'?'iPhone 13':'Pixel 5'];
  const options={...device,locale:'en-US',serviceWorkers:'block'};
  if(name==='firefox')delete options.isMobile;
  const context=await browser.newContext(options);
  manifestDelayMs=2000;
  const before=manifestRequests;
  try {
    const page=await context.newPage();
    page.setDefaultTimeout(20000);
    await page.addInitScript(buttonId=>{
      window.firstTapPlayCalls=0;
      let inTap=false;
      const listen=EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener=function(type,handler,options){
        if(type==='click'&&this.id===buttonId) {
          const button=this;
          return listen.call(button,type,function(event){
            inTap=event.isTrusted;
            try { return handler.call(button,event); } finally { inTap=false; }
          },options);
        }
        return listen.call(this,type,handler,options);
      };
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        if(inTap)window.firstTapPlayCalls++;
        return play.apply(this,arguments);
      };
    },buttonId);
    await page.goto(url+'?clinic=es');
    if(buttonId==='sound-guide-play')await page.locator('#sound-guide > summary').tap();
    await page.locator('#'+buttonId).tap();
    await page.waitForFunction(()=>!speechSession.active);
    const outcome=await page.evaluate(()=>({
      plays:firstTapPlayCalls,
      clips:audioManifest&&audioManifest.es&&audioManifest.es.file,
      source:spriteAudio.currentSrc,
      skipped:speechSession.skipped
    }));
    assert.ok(outcome.plays>0,'the first recording starts synchronously from the tap');
    assert.equal(outcome.clips,manifest.es.file);
    assert.ok(outcome.source.endsWith('/audio/'+manifest.es.file));
    assert.deepEqual(outcome.skipped,[]);
    assert.equal(await page.evaluate(()=>!!heardLanguages.es),false,'native playback does not confirm speaker audibility');
    assert.equal(await page.locator('[data-speech-action="heard"]').isVisible(),buttonId==='sound-guide-play','only an explicit sound test requests hearing confirmation');
    assert.ok(manifestRequests>before,'the selected-language manifest request remains pending after the tap');
    if(buttonId==='sound-guide-play'){
      assert.equal(await page.locator('#sound-guide').evaluate(el=>el.open),true,'native playback completion does not confirm audibility');
      assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.soundGuide')),null);
    }
  } finally {
    manifestDelayMs=0;
    await context.close();
  }
}

async function retainedOfflineVoice(browser, url, name) {
  const context=await browser.newContext();
  try {
    const page=await context.newPage();
    await page.addInitScript(()=>{
      const register=navigator.serviceWorker.register.bind(navigator.serviceWorker);
      navigator.serviceWorker.register=(...args)=>new Promise((resolve,reject)=>{
        window.installWorker=()=>register(...args).then(resolve,reject);
      });
    });
    await page.goto(url);
    await page.waitForFunction(()=>typeof installWorker==='function');
    const info=manifest.en, path='audio/'+info.file;
    await page.evaluate(async path=>{
      await caches.open('bridgewords-v49');
      const pack=await caches.open('bridgewords-audio-v49');
      await pack.put(new URL(path,location.href).href,await fetch(path));
      installWorker();
    },path);
    await page.waitForFunction(()=>navigator.serviceWorker.controller && audioManifest);
    await page.evaluate(()=>refreshVoiceReadiness('en'));
    assert.equal(await page.evaluate(()=>audioReady.en),true,'download from the prior interface release remains ready');
    assert.equal(await page.evaluate(async()=>(await caches.keys()).includes('bridgewords-v49')),false,'old interface cache is removed');
    // WebKit's offline switch also blocks worker-handled requests.
    // Keep its worker reachable while making every origin MP3 unavailable.
    offlineAudio=true;
    if(name!=='webkit')await context.setOffline(true);
    const result=await page.evaluate(async path=>{
      const r=await fetch(path,{headers:{Range:'bytes=0-127'}});
      return {status:r.status,range:r.headers.get('Content-Range'),bytes:Array.from(new Uint8Array(await r.arrayBuffer()))};
    },path);
    assert.equal(result.status,206);
    assert.equal(result.range,'bytes 0-127/'+info.bytes);
    assert.deepEqual(Buffer.from(result.bytes),(await readFile(join(root,path))).subarray(0,128));
  } finally { offlineAudio=false;await context.close(); }
}

async function mediaRanges(browser, url) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage(); await page.goto(url);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    const info = manifest.en;
    const audio = new URL('audio/' + info.file, url).href;
    const expected = await readFile(join(root, 'audio', info.file));
    // Wait for the first complete cache write before injecting corruption.
    await page.evaluate(async audio => { await (await fetch(audio)).arrayBuffer(); },audio);
    const cases = [
      ['bytes=0-0', 206, 0, 0], ['bytes=10-109', 206, 10, 109],
      ['bytes=-128', 206, info.bytes - 128, info.bytes - 1],
      ['bytes=' + (info.bytes - 128) + '-', 206, info.bytes - 128, info.bytes - 1],
      ['bytes=' + info.bytes + '-', 416], ['bytes=10-9', 416], ['bytes=-0', 416]
    ];
    for (const [range,status,start,end] of cases) {
      const actual = await page.evaluate(async ({audio,range}) => {
        const r = await fetch(audio, {headers:{Range:range}});
        return {status:r.status, range:r.headers.get('Content-Range'), data:Array.from(new Uint8Array(await r.arrayBuffer()))};
      }, {audio,range});
      assert.equal(actual.status,status,range);
      if (status===206) {
        assert.equal(actual.range, 'bytes ' + start + '-' + end + '/' + info.bytes);
        assert.deepEqual(Buffer.from(actual.data),expected.subarray(start,end+1));
      }
    }
    await page.evaluate(async ({audio, bytes}) => {
      const cache = await caches.open(AUDIO_CACHE);
      await cache.put(audio,new Response(new Uint8Array(bytes),{headers:{'Content-Type':'audio/mpeg'}}));
    },{audio,bytes:info.bytes});
    await page.evaluate(() => refreshVoiceReadiness('en'));
    assert.equal(await page.evaluate(() => audioReady.en), false, 'matching byte length does not make a bad recording usable');
    offlineAudio=true;
    const offlineStatus=await page.evaluate(async audio => (await fetch(audio,{headers:{Range:'bytes=0-127'}})).status,audio);
    assert.equal(offlineStatus,502,'a bad cached recording must never be played');
    offlineAudio=false;
    const recovered = await page.evaluate(async audio => {
      const r=await fetch(audio); const b=await r.arrayBuffer();
      const digest=await crypto.subtle.digest('SHA-256',b);
      return {status:r.status,bytes:b.byteLength,sha:Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('')};
    },audio);
    assert.deepEqual(recovered,{status:200,bytes:info.bytes,sha:info.sha256});
    // Cache writes finish asynchronously after the service worker returns a response.
    // waitForFunction treats a returned Promise as truthy before its result is
    // known. Poll serially so a false first result really waits for the write.
    const ready = await page.evaluate(async () => {
      const deadline=Date.now()+5000;
      do {
        await refreshVoiceReadiness('en');
        if(audioReady.en)return true;
        await new Promise(resolve=>setTimeout(resolve,100));
      } while(Date.now()<deadline);
      return false;
    });
    assert.equal(ready,true,'recovered audio is verified in Cache Storage');
    assert.equal(await page.evaluate(() => audioReady.en),true);
    // WebKit's offline switch blocks even worker-handled fetches. Make the origin's MP3 unavailable instead.
    offlineAudio=true;
    const cached = await page.evaluate(async audio => {
      const r=await fetch(audio,{headers:{Range:'bytes=0-127'}});
      return {status:r.status,data:Array.from(new Uint8Array(await r.arrayBuffer()))};
    },audio);
    assert.equal(cached.status,206);
    assert.deepEqual(Buffer.from(cached.data),expected.subarray(0,128));
  } finally { offlineAudio=false;await context.close(); }
}

async function controllerGuard(browser, url) {
  const context = await browser.newContext({ serviceWorkers:'block' });
  try {
    const page = await context.newPage(); await page.goto(url);
    await page.waitForFunction(() => audioManifest);
    assert.equal(await page.evaluate(() => !!navigator.serviceWorker.controller), false);
    await page.evaluate(() => downloadVoice('en'));
    await page.waitForFunction(() => !audioDownloading.en, null, { polling:100, timeout:10000 });
    assert.equal(await page.evaluate(() => !!audioReady.en), false,
      'without a controlling worker a downloaded voice must not be advertised as offline-ready');
    const control = page.locator('[data-download-language="en"]');
    assert.ok(await control.isDisabled(), 'offline download requires a controlling worker');
    await page.evaluate(async () => {
      const info=audioManifest.en;
      const url=new URL('audio/'+info.file,document.baseURI).href;
      const cache=await caches.open(AUDIO_CACHE);
      await cache.put(url,await fetch(url));
      await refreshVoiceReadiness('en');
    });
    assert.equal(await page.evaluate(() => !!audioReady.en), false, 'a stored file is unusable offline without its worker');
    assert.equal(await control.evaluate(el => el.parentElement.querySelector('span').textContent.endsWith(STR[state.patientLang].voiceReady)), false);
  } finally { await context.close(); }
}

async function switchWhileDownloading(browser, url) {
  const context = await browser.newContext({locale:'en-US'});
  let release;
  delayedAudio=new Promise(resolve=>{release=resolve;});
  try {
    const page=await context.newPage();
    page.setDefaultTimeout(10000);
    await page.goto(url);
    await page.waitForFunction(()=>navigator.serviceWorker.controller && audioManifest && shellReady);
    await page.selectOption('#clinic-lang','fr');
    await page.locator('#settings-menu summary').click();
    const download=page.locator('[data-download-language="fr"]');
    await download.click();
    await page.waitForFunction(()=>audioDownloading.fr);
    assert.ok(await download.isDisabled());
    await page.locator('#settings-menu summary').click();
    await page.selectOption('#clinic-lang','es');
    await page.locator('#patient-lang-buttons [data-lang='+"zh"+']').click();
    release();
    await page.waitForFunction(()=>!audioDownloading.fr);
    const stateAfter=await page.evaluate(()=>({
      languages:[state.patientLang,state.clinicLang],
      ready:[!!audioReady.fr,!!audioReady.es,!!audioReady.zh],
      french:document.querySelector('[data-download-language="fr"]').parentElement.querySelector('span').textContent,
      expected:LANG_META.fr.name+' · '+STR.zh.voiceReady,
      preview:document.querySelector('#voice-preview-clinic').textContent,
      staff:LANG_META.es.name
    }));
    assert.deepEqual(stateAfter.languages,['zh','es']);
    assert.deepEqual(stateAfter.ready,[true,false,false]);
    assert.equal(stateAfter.french,stateAfter.expected);
    assert.ok(stateAfter.preview.includes(stateAfter.staff));
  } finally { release();delayedAudio=null;await context.close(); }
}

async function readinessRaces(browser, url) {
  const context = await browser.newContext();
  let release;
  delayedAudio=new Promise(resolve=>{release=resolve;});
  try {
    const page=await context.newPage();
    await page.goto(url);
    await page.waitForFunction(()=>navigator.serviceWorker.controller && audioManifest);
    await page.evaluate(()=>refreshVoiceReadiness());
    await page.evaluate(()=>{
      window.readinessProbe={pending:[]};
      const validate=validVoiceResponse;
      window.validVoiceResponse=(response,info)=>response&&response.headers.has('X-Readiness-Probe')
        ? Promise.resolve(true) : validate(response,info);
      const original=Cache.prototype.match;
      Cache.prototype.match=function(url,options){
        const info=audioManifest[readinessProbe.lang];
        if (info && typeof url==='string' && url.endsWith('/audio/'+info.file))
          return new Promise(resolve=>readinessProbe.pending.push(ok=>resolve(ok?
            new Response(null,{headers:{'X-Readiness-Probe':'1'}}):undefined)));
        return original.call(this,url,options);
      };
    });
    for (const [oldResult,newResult] of [[false,true],[true,false]]) {
      await page.evaluate(()=>{
        readinessProbe.lang='en';readinessProbe.pending=[];
        readinessProbe.first=refreshVoiceReadiness('en');
      });
      await page.waitForFunction(()=>readinessProbe.pending.length===1);
      await page.evaluate(()=>{readinessProbe.second=refreshVoiceReadiness('en');});
      await page.waitForFunction(()=>readinessProbe.pending.length===2);
      await page.evaluate(async result=>{
        readinessProbe.pending[1](result);await readinessProbe.second;
      },newResult);
      assert.equal(await page.evaluate(()=>audioReady.en),newResult);
      await page.evaluate(async result=>{
        readinessProbe.pending[0](result);await readinessProbe.first;
      },oldResult);
      assert.equal(await page.evaluate(()=>audioReady.en),newResult,
        'an older cache check cannot overwrite the latest readiness result');
    }
    await page.evaluate(()=>{
      readinessProbe.pending=[];
      readinessProbe.independent=refreshVoiceReadiness('en');
    });
    await page.waitForFunction(()=>readinessProbe.pending.length===1);
    await page.evaluate(()=>refreshVoiceReadiness('zh'));
    await page.evaluate(async ()=>{
      readinessProbe.pending[0](true);await readinessProbe.independent;
    });
    assert.equal(await page.evaluate(()=>audioReady.en),true,
      'checking another language cannot invalidate this language');
    await page.evaluate(()=>{
      readinessProbe.lang='fr';readinessProbe.pending=[];
      readinessProbe.beforeDownload=refreshVoiceReadiness('fr');
    });
    await page.waitForFunction(()=>readinessProbe.pending.length===1);
    await page.evaluate(()=>{
      readinessProbe.download=downloadVoice('fr');
      // downloadVoice is waiting for the controlled MP3 response. Start a
      // second stale cache check during that download.
      readinessProbe.duringDownload=refreshVoiceReadiness('fr');
    });
    await page.waitForFunction(()=>readinessProbe.pending.length===2 && audioDownloading.fr);
    await page.evaluate(()=>{readinessProbe.lang=null;});
    release();
    await page.evaluate(()=>readinessProbe.download);
    assert.equal(await page.evaluate(()=>audioReady.fr),true);
    await page.evaluate(async ()=>{
      readinessProbe.pending[0](false);readinessProbe.pending[1](false);
      await Promise.all([readinessProbe.beforeDownload,readinessProbe.duringDownload]);
    });
    assert.equal(await page.evaluate(()=>audioReady.fr),true,
      'successful downloads invalidate cache checks started before or during the download');
  } finally { release();delayedAudio=null;await context.close(); }
}

async function realMobileAudio(browser, url, name, portable) {
  const device = name==='webkit' ? engines.devices['iPhone 13'] : engines.devices['Pixel 5'];
  const options = {...device,reducedMotion:'reduce'};
  if (name==='firefox') delete options.isMobile;
  const context = await browser.newContext(options);
  try {
    await context.addInitScript(()=>{
      const create=URL.createObjectURL.bind(URL);window.__voiceBlobHashes={};
      URL.createObjectURL=function(blob){const url=create(blob);if(blob instanceof Blob)__voiceBlobHashes[url]=blob.arrayBuffer().then(bytes=>crypto.subtle.digest('SHA-256',bytes)).then(hash=>Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join(''));return url;};
    });
    const page = await context.newPage(); page.setDefaultTimeout(25000);
    const errors=[]; page.on('pageerror',err=>errors.push(err.message));
    await page.goto(portable ? pathToFileURL(join(root,'bridgewords.html')).href : url);
    if (!portable) await page.waitForFunction(() => navigator.serviceWorker.controller && audioManifest);
    await page.evaluate(() => {
      const original=playClip;
      window.played=[];
      window.playClip=(sources,clip,rate,token,done,continuous)=> {
        const record={clip:clip.slice()}; played.push(record);
        const events=['playing','seeked','volumechange'];
        function clear(){ for(const event of events)spriteAudio.removeEventListener(event,observe); }
        function observe(){
          if(spriteAudio.muted || spriteAudio.paused || spriteAudio.seeking)return;
          record.start=spriteAudio.currentTime;
          record.muted=spriteAudio.muted;
          clear();
        }
        original(sources,clip,rate,token,(ok,src,unavailable,started)=> {
          clear();
          record.ok=ok; record.source=src && (src.startsWith('blob:')?src:src.slice(0,80)); record.end=spriteAudio.currentTime;
          record.state={duration:spriteAudio.duration,ready:spriteAudio.readyState,network:spriteAudio.networkState,paused:spriteAudio.paused,seeking:spriteAudio.seeking,error:spriteAudio.error&&spriteAudio.error.code};
          done(ok,src,unavailable,started);
        },continuous);
        for(const event of events)spriteAudio.addEventListener(event,observe);
      };
    });
    for (const lang of ['en','zh','es','ar','fr','vi']) {
      await page.selectOption('#clinic-lang',lang);
      await page.evaluate(() => { played.length=0; });
      await page.locator('#sticky-speak').tap();
      await page.waitForFunction(() => !speechSession.active);
      const observed=await page.evaluate(() => ({played,skipped:speechSession.skipped,status:speechSession.status}));
      assert.deepEqual(observed.skipped,[],name+' '+lang+' '+JSON.stringify(observed));
      assert.equal(observed.played.length,2,name+' '+lang+' expected two core clips');
      for (const record of observed.played) {
        assert.equal(record.ok,true,JSON.stringify(record));
        assert.equal(record.muted,false,JSON.stringify(record));
        assert.ok(Math.abs(record.start-record.clip[0])<0.20,JSON.stringify(record));
        assert.ok(record.end>=record.clip[0]+record.clip[1]-0.025,JSON.stringify(record));
        if(!portable && record.source.startsWith('blob:'))assert.equal(await page.evaluate(src=>__voiceBlobHashes[src],record.source),manifest[lang].sha256,'verified cached voice copy '+lang);
        else assert.equal(portable ? record.source.startsWith('data:audio/mpeg;base64,') : new URL(record.source,url).href===new URL('audio/'+manifest[lang].file,url).href,true,lang+' '+JSON.stringify(record));
      }
      console.log('PASS',name,portable?'portable':'hosted','touch MP3',lang);
    }
    if (!portable && !process.argv.includes('--media-core')) {
      for (const lang of ['en','zh','es','ar','fr','vi']) {
        await page.evaluate(lang => {
          resetCardSelections();
          Object.assign(state,{patientLang:lang,symptom:'chest_pain',otherSymptoms:['fever','cough'],area:'chest',bodySide:'left',pain:7,duration:'today',needs:{doctor:true,interpreter:true},allergyPicks:{penicillin:true,peanuts:true},medPicks:{insulin:true},conditionPicks:{diabetes:true},bloodType:'AB-'});
          renderAll();
          played.length=0;
        },lang);
        const expected=await page.evaluate(lang => {
          const card=buildMessage(lang),builtin=builtinClips(lang);
          return card.speakParts.flatMap(segment=>buildSpeechQueue(splitSentences(String(segment).replace(/⚠/g,'')),builtin.clips,lang))
            .filter(item=>item.clip).map(item=>({text:item.text,clip:item.clip}));
        },lang);
        await page.selectOption('#clinic-lang',lang);
        await page.locator('#sticky-speak').tap();
        await page.waitForFunction(()=>!speechSession.active,undefined,{timeout:180000});
        const observed=await page.evaluate(()=>({played,skipped:speechSession.skipped}));
        assert.deepEqual(observed.skipped,[],name+' '+lang+' full card '+JSON.stringify({skipped:observed.skipped,failed:observed.played.filter(item=>!item.ok)}));
        assert.equal(expected.length,16,lang+' all preset items have recordings');
        assert.equal(observed.played.length,expected.length,name+' '+lang+' full card count '+JSON.stringify({played:observed.played.length,expected:expected.length}));
        for(const [i,record] of observed.played.entries()){
          const item=expected[i];
          assert.equal(record.ok,true,name+' '+lang+' full-card clip '+i+' '+JSON.stringify({record,item}));
          assert.equal(record.muted,false,name+' '+lang+' full-card clip '+i+' '+JSON.stringify({record,item}));
          assert.ok(Math.abs(record.start-item.clip[0])<0.20,name+' '+lang+' full-card start '+JSON.stringify({record,item}));
          assert.ok(record.state.duration>=item.clip[0]+item.clip[1]-0.05,name+' '+lang+' full-card duration '+JSON.stringify({record,item}));
          assert.ok(record.end>=item.clip[0]+item.clip[1]-0.025,name+' '+lang+' full-card end '+JSON.stringify({record,item}));
        }
        console.log('PASS',name,'hosted mobile full card',lang,observed.played.length,'clips');
      }
    }
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
}

(async()=> {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  let failures=0;
  const args=process.argv.slice(2);
  const names=args.filter(name=>!['--media','--media-core','--portable','--guide-media'].includes(name));
  try {
    for (const name of names.length ? names : ['chromium','firefox','webkit']) {
      const browser=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});
      console.log('BROWSER',name,browser.version());
      try {
        const checks = [
          ['controller guard without a service worker',()=>controllerGuard(browser,url)],
          ['switch languages during a pending download',()=>switchWhileDownloading(browser,url)],
          ['out-of-order readiness checks and successful downloads',()=>readinessRaces(browser,url)],
          ['interface update retains the downloaded voice offline',()=>retainedOfflineVoice(browser,url,name)],
          ['media ranges, corrupt-cache recovery and offline range',()=>mediaRanges(browser,url)]
        ];
        if (args.includes('--media') || args.includes('--media-core')) checks.push(
          ['cold first tap starts recording synchronously',()=>firstTapAudio(browser,url,name)],
          ['hosted mobile audio',()=>realMobileAudio(browser,url,name,false)]);
        if (args.includes('--portable')) checks.push(['portable mobile audio',()=>realMobileAudio(browser,url,name,true)]);
        if (args.includes('--guide-media')) checks.push(['first-use sample starts on a cold first tap',()=>firstTapAudio(browser,url,name,'sound-guide-play')]);
        for (const [title,fn] of checks) {
          try { await fn();console.log('PASS',name,title); }
          catch(err) { failures++;console.error('FAIL',name,title,err.stack); }
        }
      } finally { await browser.close(); }
    }
  } finally { server.close(); }
  if(failures) process.exitCode=1;
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
