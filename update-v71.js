"use strict"; // BridgeWords recovery v71
(function(){
  var button=document.getElementById("update"),status=document.getElementById("status");
  button.addEventListener("click",async function(){
    if(button.disabled)return;
    button.disabled=true;
    status.textContent="正在检查新版，请稍候… / Checking the update…";
    var controller=new AbortController(),timer=setTimeout(function(){controller.abort();},15000);
    try{
      var base=new URL("./",location.href),stamp=Date.now()+"-"+Math.random().toString(36).slice(2);
      // A unique non-navigation request cannot silently fall back to cached index.html.
      var probe=await fetch(new URL("update-v71.js?check="+stamp,base),{cache:"no-store",signal:controller.signal});
      if(!probe.ok || (await probe.text()).indexOf('"use strict"; // BridgeWords recovery v71')!==0)throw Error("network");
      var response=await fetch(new URL("index.html?check="+stamp,base),{cache:"no-store",signal:controller.signal});
      var match=/data-bridgewords-version=["'](\d+)["']/.exec(await response.text());
      var minimum=Number(document.documentElement.dataset.updateVersion);
      if(!response.ok || !match || !minimum || Number(match[1])<minimum)throw Error("version");
      var target=match[1];
      if("serviceWorker" in navigator){
        status.textContent="正在安装新版页面… / Installing the updated page…";
        await new Promise(function(resolve,reject){
          var worker,done=false,limit=setTimeout(function(){finish(Error("worker timeout"));},25000);
          function finish(error){if(done)return;done=true;clearTimeout(limit);if(worker)worker.removeEventListener("statechange",check);error?reject(error):resolve();}
          function check(){if(worker.state==="activated")finish();else if(worker.state==="redundant")finish(Error("worker install"));}
          // Replace the root worker through its normal install/activate lifecycle.
          // Unregistering can discard CacheStorage in WebKit, so retain registration.
          navigator.serviceWorker.register(new URL("sw.js",base).href,{scope:base.href,updateViaCache:"none"}).then(async function(reg){
            await reg.update();
            if(done)return;
            worker=reg.installing||reg.waiting||reg.active;
            if(!worker)return finish(Error("missing worker"));
            worker.addEventListener("statechange",check);check();
          }).catch(finish);
        });
      }
      clearTimeout(timer);
      status.textContent="正在打开 v"+target+"… / Opening v"+target+"…";
      // Navigate only after the current worker is fully activated.
      // Do not clear localStorage, IndexedDB or any downloaded audio cache.
      location.replace(new URL("index.html?bw_update="+target+"&fresh="+stamp,base).href);
    }catch(error){
      clearTimeout(timer);
      status.textContent="暂时无法获取新版，请检查网络后重试。已保存的数据未清除。 / Could not fetch the update. Check your connection and retry. Saved data has not been cleared.";
      button.disabled=false;
    }
  });
}());
