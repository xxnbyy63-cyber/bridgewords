"use strict";
var CACHE = "bridgewords-v72";
var AUDIO_CACHE = "bridgewords-audio-v49";
var AUDIO_INFO = {"en-v49.mp3":{"bytes":3617089,"sha256":"e7eec304e8363d02aea7e402ab7e52ef1bbbb2f6cdbb72961ee0b7987db63587"},"zh-v65.mp3":{"bytes":5882532,"sha256":"b9bfdc4b5cc631096cc870cd86c9722a91ec601337f48205ff435f7ae2ece5af"},"es-v49.mp3":{"bytes":3950620,"sha256":"291d255be64819140fc6de77dd083f26ed268793c8f5b556336a700c2d4e4aef"},"ar-v49.mp3":{"bytes":4467845,"sha256":"3229ab2caa2bf82bfd8b714c5bb7f0f8cba7ce46ec66649eccb81c6ac747cb09"},"fr-v49.mp3":{"bytes":3899995,"sha256":"36b8b4a7c822f47f824dee647089fa4ad35be9eecebc4618794a97115ccafc43"},"vi-v49.mp3":{"bytes":2896893,"sha256":"a5d3394426e19a61902790d012ad7cbe6e1f985f84394babbf712d8c148ad228"}};
var ASSETS = ["./", "index.html", "styles.css?v=72", "app.js?v=72", "manifest.webmanifest", "icon.svg", "audio/manifest.json?v=72"];
// Share one verified full-file transfer across range requests, retries and tabs.
var audioTransfers = {}, audioTransferStates = {}, audioTransferRevision = 0;
function reportAudioTransfer(url, info, phase, received) {
  var state = {type:"BW_AUDIO_PROGRESS",file:new URL(url).pathname.split("/").pop(),
  phase:phase,received:received,total:info.bytes,revision:Date.now()*1000+(audioTransferRevision++%1000)};
  audioTransferStates[url] = state;
  return self.clients.matchAll({type:"window"}).then(function(clients){
    clients.forEach(function(client){client.postMessage(state);});
  }).catch(function(){});
}
self.addEventListener("message",function(e){
  if(!e.data || e.data.type!=="BW_AUDIO_STATUS" || !e.source)return;
  e.source.postMessage({type:"BW_AUDIO_SNAPSHOT",revision:Date.now()*1000+(audioTransferRevision++%1000),
    states:Object.keys(audioTransfers).map(function(url){return audioTransferStates[url];}).filter(Boolean)});
});
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ASSETS.map(function (url) { return new Request(url, { cache:"reload" }); }));
  }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return /^bridgewords-(?:audio-)?v\d+$/.test(k) && k !== CACHE && k !== AUDIO_CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  // Always serve media ranges as 206. A plain 200 can reset a seek to the first phrase.
  if (/\/audio\/[^/]+\.mp3$/.test(new URL(e.request.url).pathname)) {
    var range = e.request.headers.get("range");
    var slice206 = function (blob) {
      var m = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
      var start = !m ? -1 : m[1] ? +m[1] : Math.max(0, blob.size - Number(m[2]));
      var end = m && m[1] && m[2] ? Math.min(+m[2], blob.size - 1) : blob.size - 1;
      if (start < 0 || start > end) return new Response(null, {
        status: 416, headers: { "Content-Range": "bytes */" + blob.size }
      });
      return new Response(blob.slice(start, end + 1), {
        status: 206,
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Range": "bytes " + start + "-" + end + "/" + blob.size,
          "Content-Length": String(end - start + 1),
          "Accept-Ranges": "bytes"
        }
      });
    };
    var info=AUDIO_INFO[new URL(e.request.url).pathname.split("/").pop()];
    function verifiedBlob(res){
      if(!info || !res || res.status!==200)return Promise.resolve(null);
      return res.blob().then(function(blob){
        if(blob.size!==info.bytes)return null;
        return blob.arrayBuffer().then(function(data){return crypto.subtle.digest("SHA-256",data);}).then(function(hash){
          var hex=Array.from(new Uint8Array(hash)).map(function(n){return n.toString(16).padStart(2,"0");}).join("");
          if(hex!==info.sha256)return null;
          return blob;
        });
      }).catch(function(){return null;});
    }
    function cacheFull() {
      var url=e.request.url;
      if(audioTransfers[url])return audioTransfers[url].then(function(res){return res && res.clone();});
      if(!info)return Promise.resolve(null);
      var ctrl=typeof AbortController!=="undefined"?new AbortController():null;
      var timer,reader,received=0,lastReported=0;
      function timeout(){if(ctrl)ctrl.abort();if(reader)reader.cancel().catch(function(){});}
      function heartbeat(){clearTimeout(timer);timer=setTimeout(timeout,45000);}
      reportAudioTransfer(url,info,"downloading",0);heartbeat();
      var deadline=setTimeout(timeout,300000);
      var transfer=fetch(url,ctrl?{signal:ctrl.signal}:{}).then(function(res){
        if(res.status!==200)throw Error("audio status");
        var body;
        if(res.body && res.body.getReader){
          reader=res.body.getReader();var chunks=[];
          function read(){return reader.read().then(function(part){
            if(part.done)return new Blob(chunks,{type:"audio/mpeg"});
            received+=part.value.byteLength;
            if(received>info.bytes)throw Error("audio size");
            chunks.push(part.value);heartbeat();
            if(Date.now()-lastReported>=150){lastReported=Date.now();reportAudioTransfer(url,info,"downloading",received);}
            return read();
          });}
          body=read();
        }else body=res.blob();
        return body.then(function(blob){
          if(blob.size!==info.bytes)throw Error("audio size");
          reportAudioTransfer(url,info,"checking",blob.size);
          return verifiedBlob(new Response(blob)).then(function(valid){
            if(!valid)throw Error("audio hash");
            var headers=new Headers({"Content-Type":"audio/mpeg","Content-Length":String(blob.size),
            "Accept-Ranges":"bytes","X-BridgeWords-SHA256":info.sha256});
            var verified=new Response(blob,{status:200,headers:headers});
            return caches.open(AUDIO_CACHE).then(function(c){return c.put(url,verified.clone());})
            .then(function(){return reportAudioTransfer(url,info,"ready",blob.size);}).then(function(){return verified;});
          });
        });
      }).catch(function(){timeout();return reportAudioTransfer(url,info,"error",Math.min(received,info.bytes)).then(function(){return null;});})
      .then(function(res){clearTimeout(timer);clearTimeout(deadline);delete audioTransfers[url];return res;});
      audioTransfers[url]=transfer;
      return transfer.then(function(res){return res && res.clone();});
    }
    e.respondWith(caches.open(AUDIO_CACHE).then(function(c){return c.match(e.request.url);})
      .then(function (hit) {
        if (!hit) return null;
        if (info && hit.headers.get("X-BridgeWords-SHA256") === info.sha256)
          return range ? hit.blob().then(slice206) : hit;
        return verifiedBlob(range ? hit : hit.clone()).then(function (blob) {
          if (!blob) return null;
          var headers = new Headers(hit.headers);
          headers.set("X-BridgeWords-SHA256", info.sha256);
          var verified = new Response(blob, { status:200, headers:headers });
          return caches.open(AUDIO_CACHE).then(function(c) {
            return c.put(e.request.url, verified.clone()).then(function() {
              return range ? blob : verified;
            });
          }).then(function(result) { return range ? slice206(result) : result; });
        });
      }).then(function (hit) {
        if (hit) return hit;
        if (range) {
          // Stream immediately while caching the verified full file.
          e.waitUntil(cacheFull());
          return fetch(e.request).then(function (res) {
            if (res.status === 206) return res;
            if (res.status === 200) return res.blob().then(slice206);
            return cacheFull().then(function (full) {
              return full ? full.blob().then(slice206) : new Response(null, { status: 502 });
            });
          }).catch(function () {
            return cacheFull().then(function (full) {
              return full ? full.blob().then(slice206) : new Response(null, { status: 502 });
            });
          });
        }
        return cacheFull().then(function (res) {
          return res || new Response(null, { status: 502 });
        });
      }));
    return;
  }
  // Network-first: a deploy must never serve a mixed-version shell
  // (new index.html with a stale app.js left dynamic panels empty).
  // Cache is only the offline fallback.
  var fetchPromise;
  if (typeof AbortController !== "undefined") {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, e.request.mode === "navigate" ? 10000 : 3500);
    fetchPromise = fetch(e.request, { signal: ctrl.signal, cache:"no-store" }).then(function (res) {
      clearTimeout(timer); return res;
    }, function (err) { clearTimeout(timer); throw err; });
  } else {
    fetchPromise = fetch(e.request, { cache:"no-store" });
  }
  e.respondWith(
    fetchPromise.then(function (res) {
      if (res && (res.status === 404 || res.status === 408 || res.status === 429 || res.status >= 500)) {
        // Deploy propagation can 404 a versioned asset briefly; the
        // complete cached shell beats a blank page.
        return shellFallback(res);
      }
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        var copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(e.request, copy); }).catch(function () {}));
      }
      return res;
    }).catch(function () {
      return shellFallback();
    })
  );
  function shellFallback(networkResponse) {
    // Versioned scripts and styles must match exactly. Navigation queries can
    // safely use the index from this complete, version-specific cache.
    return caches.match(e.request, { cacheName: CACHE }).then(function (hit) {
      if (hit) return hit;
      if (e.request.mode === "navigate") return caches.match("index.html", { cacheName: CACHE });
    }).then(function (hit) {
      if (hit) return hit;
      return networkResponse || Response.error();
    });
  }
});
