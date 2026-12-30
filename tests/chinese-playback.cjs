// Native mobile-decoder checks; optional digital capture stays on this computer.
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const fs=require('node:fs');
const {resolve,extname,sep}=require('node:path');
const {pathToFileURL}=require('node:url');
const engines=require('playwright-core');
const root=resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+sep))return res.writeHead(404).end();
  try{
    const data=fs.readFileSync(file),headers={'Content-Type':types[extname(file)]||'application/octet-stream'};
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    if(range){const start=+range[1],end=range[2]?Math.min(+range[2],data.length-1):data.length-1;
      return res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1}).end(data.subarray(start,end+1));}
    res.writeHead(200,headers).end(data);
  }catch{res.writeHead(404).end();}
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='http://127.0.0.1:'+server.address().port+'/';
  const capture=process.argv.includes('--capture');
  const portableRequested=process.argv.includes('--portable');
  const names=process.argv.slice(2).filter(s=>!s.startsWith('--'));
  try{for(const name of names.length?names:['chromium','webkit']){
    const browser=await engines[name].launch(name==='chromium'?{args:['--mute-audio']}:{});
    try{for(const portable of portableRequested?[false,true]:[false]){
      const options={...engines.devices[name==='webkit'?'iPhone 13':'Pixel 5'],serviceWorkers:'block'};
      if(name==='firefox')delete options.isMobile;
      const context=await browser.newContext(options);
      try{
        const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
        await page.goto(portable?pathToFileURL(resolve(root,'bridgewords.html')).href:url);
        await page.waitForFunction(()=>typeof speakSegments==='function');
        if(!portable)await page.evaluate(()=>loadAudioManifest());
        await page.evaluate(capture=>{
          window.records=[];
          const original=playClip;
          window.playClip=(sources,clip,rate,token,done,continuous)=>{
            const record={clip:[...clip]};records.push(record);
            const events=['playing','seeked','volumechange'];
            const observe=()=>{if(!spriteAudio.muted&&!spriteAudio.paused&&!spriteAudio.seeking&&record.start===undefined)record.start=spriteAudio.currentTime;};
            original(sources,clip,rate,token,(ok,src,unavailable,started)=>{
              events.forEach(e=>spriteAudio.removeEventListener(e,observe));
              Object.assign(record,{ok,end:spriteAudio.currentTime});done(ok,src,unavailable,started);
            },continuous);
            events.forEach(e=>spriteAudio.addEventListener(e,observe));
          };
          const b=document.createElement('button');b.id='mandarin-probe';b.textContent='测试';
          Object.assign(b.style,{position:'fixed',top:'0',right:'0',zIndex:'999999'});
          b.onclick=()=>{
            if(capture){
              if(!spriteAudio)spriteAudio=new Audio();
              if(!window.captureContext){
                window.captureContext=new AudioContext();
                window.captureDest=captureContext.createMediaStreamDestination();
                captureContext.createMediaElementSource(spriteAudio).connect(captureDest);
              }
              captureContext.resume();window.captureChunks=[];
              window.captureRecorder=new MediaRecorder(captureDest.stream);
              captureRecorder.ondataavailable=e=>captureChunks.push(e.data);captureRecorder.start();
            }
            records.length=0;
            speakSegments([STR.zh.questions[window.probeKey]],'zh');
          };
          document.body.appendChild(b);
        },capture&&name==='chromium');
        for(const key of ['allergy','when','meds']){
          await page.evaluate(key=>{window.probeKey=key;},key);
          await page.locator('#mandarin-probe').tap();
          await page.waitForFunction(()=>!speechSession.active,undefined,{timeout:20000});
          const result=await page.evaluate(()=>({records,skipped:speechSession.skipped}));
          assert.deepEqual(result.skipped,[]);
          assert.equal(result.records.length,1);
          const r=result.records[0];assert.equal(r.ok,true);
          assert.ok(r.start>=r.clip[0]-.03&&r.start-r.clip[0]<.15,JSON.stringify(r));
          assert.ok(r.end>=r.clip[0]+r.clip[1]-.025,JSON.stringify(r));
          if(capture&&name==='chromium'){
            const bytes=await page.evaluate(async()=>{
              await new Promise(r=>{captureRecorder.onstop=r;captureRecorder.stop();});
              return [...new Uint8Array(await new Blob(captureChunks).arrayBuffer())];
            });
            const out=resolve(root,'proof/v65-audio');fs.mkdirSync(out,{recursive:true});
            fs.writeFileSync(resolve(out,`${portable?'portable':'hosted'}-${key}-browser.webm`),Buffer.from(bytes));
          }
          console.log('PASS',name,portable?'portable':'hosted',key,JSON.stringify(r));
        }
        assert.deepEqual(errors,[]);
      }finally{await context.close();}
    }}finally{await browser.close();}
  }}finally{server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
