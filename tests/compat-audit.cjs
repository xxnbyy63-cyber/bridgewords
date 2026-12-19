// Isolated compatibility checks with synthetic data and a loopback-only origin.
// node tests/compat-audit.cjs [--media] [--portable] [chromium firefox webkit]
// --media exercises hosted playback. --portable exercises embedded audio.
// Both require native decoders and report any playback failure.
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
let offlineAudio=false, delayedAudio;
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (offlineAudio && pathname.endsWith('.mp3')) return res.writeHead(503).end();
  if (delayedAudio && pathname.endsWith('/'+manifest.fr.file)) await delayedAudio;
  const file = resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
  if (!file.startsWith(root + sep)) return res.writeHead(404).end();
  try { res.writeHead(200, { 'Content-Type':types[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});

async function mediaRanges(browser, url) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage(); await page.goto(url);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    const info = manifest.en;
    const audio = new URL('audio/' + info.file, url).href;
    const expected = await readFile(join(root, 'audio', info.file));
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
    await page.evaluate(async audio => {
      const cache = await caches.open(AUDIO_CACHE);
      await cache.put(audio,new Response(new Uint8Array([0,1,2]),{headers:{'Content-Type':'audio/mpeg'}}));
    },audio);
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
    await page.selectOption('#patient-lang','zh');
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
      const original=validVoiceResponse;
      window.validVoiceResponse=(hit,info)=>{
        if (readinessProbe.lang && info===audioManifest[readinessProbe.lang])
          return new Promise(resolve=>readinessProbe.pending.push(resolve));
        return original(hit,info);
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
    const page = await context.newPage(); page.setDefaultTimeout(25000);
    const errors=[]; page.on('pageerror',err=>errors.push(err.message));
    await page.goto(portable ? pathToFileURL(join(root,'bridgewords.html')).href : url);
    if (!portable) await page.waitForFunction(() => navigator.serviceWorker.controller && audioManifest);
    await page.evaluate(() => {
      const original=playClip;
      window.played=[];
      window.playClip=(sources,clip,rate,token,done)=> {
        const record={clip:clip.slice()}; played.push(record);
        const events=['playing','seeked','volumechange'];
        function clear(){ for(const event of events)spriteAudio.removeEventListener(event,observe); }
        function observe(){
          if(spriteAudio.muted || spriteAudio.paused || spriteAudio.seeking)return;
          record.start=spriteAudio.currentTime;
          record.muted=spriteAudio.muted;
          clear();
        }
        original(sources,clip,rate,token,(ok,src,unavailable)=> {
          clear();
          record.ok=ok; record.source=src && src.slice(0,80); record.end=spriteAudio.currentTime;
          done(ok,src,unavailable);
        });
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
        assert.ok(record.end>=record.clip[0]+record.clip[1]-0.15,JSON.stringify(record));
        assert.equal(portable ? record.source.startsWith('data:audio/mpeg;base64,') : new URL(record.source,url).href===new URL('audio/'+manifest[lang].file,url).href,true);
      }
      console.log('PASS',name,portable?'portable':'hosted','touch MP3',lang);
    }
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
}

(async()=> {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  let failures=0;
  const args=process.argv.slice(2);
  const names=args.filter(name=>!['--media','--portable'].includes(name));
  try {
    for (const name of names.length ? names : ['chromium','firefox','webkit']) {
      const browser=await engines[name].launch();
      console.log('BROWSER',name,browser.version());
      try {
        const checks = [
          ['controller guard without a service worker',()=>controllerGuard(browser,url)],
          ['switch languages during a pending download',()=>switchWhileDownloading(browser,url)],
          ['out-of-order readiness checks and successful downloads',()=>readinessRaces(browser,url)],
          ['media ranges, corrupt-cache recovery and offline range',()=>mediaRanges(browser,url)]
        ];
        if (args.includes('--media')) checks.push(['hosted mobile audio',()=>realMobileAudio(browser,url,name,false)]);
        if (args.includes('--portable')) checks.push(['portable mobile audio',()=>realMobileAudio(browser,url,name,true)]);
        for (const [title,fn] of checks) {
          try { await fn();console.log('PASS',name,title); }
          catch(err) { failures++;console.error('FAIL',name,title,err.stack); }
        }
      } finally { await browser.close(); }
    }
  } finally { server.close(); }
  if(failures) process.exitCode=1;
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
