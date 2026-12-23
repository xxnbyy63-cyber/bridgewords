"use strict";
var CACHE = "bridgewords-v45";
var AUDIO_CACHE = "bridgewords-audio-v44";
var AUDIO_INFO = {"en-v44.mp3":{"bytes":3617272,"sha256":"8e6fa81503e7d17fb6d354226afca653eba8dbde67913e5e28e67f6946238efc"},"zh-v44.mp3":{"bytes":4023137,"sha256":"f1505dbe6027942a54fcc77f46c19537e65a16014b69b03196eba49b5de34f1c"},"es-v44.mp3":{"bytes":3950803,"sha256":"4284a4a153b29a3c47eb8ab710c68311a4fbd2353666f97d0fd6bf0a24cdc1d5"},"ar-v44.mp3":{"bytes":4468028,"sha256":"eff0f9d527c054d5b83fb47a9a8644e8d1863224898792227edac736db67b44b"},"fr-v44.mp3":{"bytes":3900178,"sha256":"6abb39bf0c9b0ce08fcd3a9e05fd31ba19054d2cc0a22d4032ee99958256f697"},"vi-v44.mp3":{"bytes":2897076,"sha256":"53bce22382575742a1f458fa7bf3dab1ea67a1e5b43b06cbc92cbe4489120ab5"}};
var ASSETS = ["./", "index.html", "styles.css?v=45", "app.js?v=45", "manifest.webmanifest", "icon.svg", "audio/manifest.json?v=45"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }));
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
  // Built-in voice sprites: cache-first (immutable per version, ~2 MB
  // per language, loaded lazily). A Range request must ALWAYS get a
  // 206 slice, cache hit or miss: answering the media element's
  // "bytes=0-" request with a plain 200 full body poisons Chrome's
  // demuxer — every later seek inside the sprite silently resets to
  // 0 and the FIRST phrase in the file plays instead of the tapped
  // one (verified headless: seek to 578s played from 0). So on a
  // miss, fetch the full file, cache it, then slice the 206.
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
    function verified(res){
      if(!info || !res || res.status!==200)return Promise.resolve(null);
      return res.clone().arrayBuffer().then(function(data){
        if(data.byteLength!==info.bytes)return null;
        return crypto.subtle.digest("SHA-256",data).then(function(hash){
          var hex=Array.from(new Uint8Array(hash)).map(function(n){return n.toString(16).padStart(2,"0");}).join("");
          return hex===info.sha256?res:null;
        });
      }).catch(function(){return null;});
    }
    function cacheFull() {
      // Background: fetch + SHA-256 verify + cache for offline use.
      return fetch(e.request.url).then(verified).then(function (res) {
        if (!res) return null;
        return caches.open(AUDIO_CACHE).then(function (c) {
          return c.put(e.request.url, res.clone());
        }).then(function () { return res; });
      }).catch(function () { return null; });
    }
    e.respondWith(caches.open(AUDIO_CACHE).then(function(c){return c.match(e.request.url);})
      .then(function (hit) {
        if (hit && info) return hit.clone().blob().then(function (b) {
          return b.size === info.bytes ? hit : null;
        });
        return hit || null;
      }).then(function (hit) {
        if (hit && range) return hit.blob().then(slice206);
        if (hit) return hit;
        if (range) {
          // First play: pass the Range request through so the first
          // phrase can start before the whole sprite downloads. A
          // proper 206 is safe; if the server ignores Range (200),
          // slice it ourselves (a raw 200 would poison seeking).
          // The full file is verified + cached in the background.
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
    fetchPromise = fetch(e.request, { signal: ctrl.signal }).then(function (res) {
      clearTimeout(timer); return res;
    }, function (err) { clearTimeout(timer); throw err; });
  } else {
    fetchPromise = fetch(e.request);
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
