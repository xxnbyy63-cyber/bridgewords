// Exercise recovery through a real worker and coherent downlevel shell fixture.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createServer}=require('node:http'),pw=require('playwright-core');
const root=path.resolve(__dirname,'..');
// Keep this regression self-contained in source archives; historical v69 evidence
// is separately retained in proof/v71/recovery-historical-check.cjs.
const legacy=Object.fromEntries(['index.html','app.js','styles.css','sw.js'].map(file=>[file,fs.readFileSync(path.join(root,file),'utf8').replace(/bridgewords-v\d+/g,'bridgewords-v69').replace(/data-bridgewords-version="\d+"/g,'data-bridgewords-version="69"').replace(/\?v=\d+/g,'?v=69')]));
const types={html:'text/html',js:'application/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',webmanifest:'application/manifest+json'};
async function run(name){
  let phase='old',fail=false,failWorker=false,staleIndex=false;
  const server=createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost'),file=url.pathname.slice(1)||'index.html';
    if(file==='other/sw.js')return res.writeHead(200,{'Content-Type':'application/javascript'}).end('self.addEventListener("install",()=>self.skipWaiting());');
    if(failWorker&&file==='sw.js')return res.writeHead(503).end('worker unavailable');
    if(staleIndex&&file==='index.html'&&url.searchParams.has('check'))
      return res.writeHead(200,{'Content-Type':'text/html'}).end('<html data-bridgewords-version="71"></html>');
    if(fail&&file==='update-v71.js'&&url.searchParams.has('check'))return res.writeHead(503).end('temporarily unavailable');
    if(!/^(?:audio\/)?[\w-]+\.[\w]+$/.test(file))return res.writeHead(404).end();
    try{const data=phase==='old'&&legacy[file]!==undefined?Buffer.from(legacy[file]):fs.readFileSync(path.join(root,file));res.writeHead(200,{'Content-Type':types[file.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'}).end(data);}catch{res.writeHead(404).end();}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await pw[name].launch(name==='chromium'?{args:['--mute-audio']}:{});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN',hasTouch:true,reducedMotion:'reduce'});
    try{
      const page=await context.newPage(),errors=[];page.setDefaultTimeout(25000);page.on('pageerror',e=>errors.push(e.message));
      await context.addInitScript(()=>{HTMLMediaElement.prototype.play=()=>{throw Error('Unexpected real media');};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});});
      const base='http://127.0.0.1:'+server.address().port+'/';
      await page.goto(base);await page.waitForFunction(()=>navigator.serviceWorker.controller&&audioManifest);
      assert.equal(await page.locator('html').getAttribute('data-bridgewords-version'),'69');
      const saved=await page.evaluate(async()=>{
        state.patientLang='zh';state.clinicLang='en';state.symptom='headache';state.allergyText='SYNTHETIC ALLERGY';renderAll();saveRecent();
        localStorage.setItem('bridgewords.largeText','1');localStorage.setItem('bridgewords.textLevel','1');localStorage.setItem('unrelated.setting','keep');
        await (await caches.open('bridgewords-audio-v49')).put('retained-audio',new Response('synthetic audio marker'));
        await (await caches.open('another-app-v1')).put('unrelated',new Response('keep'));
        await navigator.serviceWorker.register('other/sw.js',{scope:'other/'});
        return localStorage.getItem('bridgewords.recent');
      });
      phase='current';await page.goto(base+'update-v71.html');
      assert.equal(await page.locator('html').getAttribute('data-update-version'),'72');
      assert.ok(await page.locator('#update').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),'main recovery action fits the phone');
      // Merely opening recovery never changes registrations or data.
      assert.ok(await page.evaluate(async()=>!!await navigator.serviceWorker.getRegistration('./')));
      fail=true;await page.locator('#update').click();await page.waitForFunction(()=>!document.getElementById('update').disabled);
      assert.ok((await page.locator('#status').textContent()).includes('暂时无法获取新版'));
      assert.equal(page.url(),base+'update-v71.html');
      assert.ok(await page.evaluate(async()=>!!await navigator.serviceWorker.getRegistration('./')),'failed online probe leaves old worker available');
      assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.recent')),saved);
      if(name==='chromium'){
        await context.setOffline(true);await page.locator('#update').click();await page.waitForFunction(()=>!document.getElementById('update').disabled);
        assert.equal(page.url(),base+'update-v71.html');await context.setOffline(false);
      }
      // The same page can retry; its click is the only update trigger.
      fail=false;staleIndex=true;await page.locator('#update').click();await page.waitForFunction(()=>!document.getElementById('update').disabled);
      assert.equal(page.url(),base+'update-v71.html','an older index cannot meet the displayed update target');
      assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.recent')),saved);
      staleIndex=false;failWorker=true;await page.locator('#update').click();await page.waitForFunction(()=>!document.getElementById('update').disabled);
      assert.equal(page.url(),base+'update-v71.html','worker update failure never redirects to an unprepared shell');
      assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.recent')),saved);
      failWorker=false;await page.locator('#update').click();
      await page.waitForFunction(()=>document.documentElement.dataset.bridgewordsVersion==='72'&&typeof audioManifest!=='undefined'&&audioManifest);
      assert.equal(await page.evaluate(()=>localStorage.getItem('bridgewords.recent')),saved);
      await page.locator('#restored-continue').click();
      assert.deepEqual(await page.evaluate(()=>[state.symptom,state.allergyText]),['headache','SYNTHETIC ALLERGY']);
      assert.deepEqual(await page.evaluate(()=>[document.querySelector('#speech-player').parentElement.id,getComputedStyle(document.querySelector('#speech-player')).position]),['sticky-bar','static']);
      await page.evaluate(()=>navigator.serviceWorker.ready);
      const retained=await page.evaluate(async()=>({large:localStorage.getItem('bridgewords.largeText'),unrelated:localStorage.getItem('unrelated.setting'),audio:await (await caches.match('retained-audio',{cacheName:'bridgewords-audio-v49'})).text(),cache:await (await caches.match('unrelated',{cacheName:'another-app-v1'})).text(),other:!!await navigator.serviceWorker.getRegistration('other/')}));
      assert.deepEqual(retained,{large:'1',unrelated:'keep',audio:'synthetic audio marker',cache:'keep',other:true});
      assert.deepEqual(errors,[]);
      console.log('PASS '+name+': old controlling worker -> explicit recovery -> current inline player; failed/offline probe safe, retry works, saved card/settings/audio and unrelated registrations retained');
    }finally{await context.close();}
  }finally{await browser.close();server.closeAllConnections();server.close();}
}
(async()=>{for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium','firefox','webkit'])await run(name);})().catch(e=>{console.error(e);process.exitCode=1;});
