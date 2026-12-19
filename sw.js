"use strict";
var CACHE = "bridgewords-v41";
var AUDIO_CACHE = "bridgewords-audio-v40";
var AUDIO_INFO = {"en-v40.mp3":{"bytes":3130923,"sha256":"59f3ed37c7c8626a77e90e48df25ab9bebf40feb5fad9acf6a3f200c06216e8c"},"zh-v40.mp3":{"bytes":3366652,"sha256":"0686acbffdf4005ee557128628e60be0f9a26f54db7e789efd335693080152cd"},"es-v40.mp3":{"bytes":3240873,"sha256":"534b469029a99506925b11caaceacae7930594240741dbcb0ffb123b772b3b26"},"ar-v40.mp3":{"bytes":3745872,"sha256":"c79ea1ce06af9171835ef44df68f328293d13b45e9f7147e03fc3c8c01307c73"},"fr-v40.mp3":{"bytes":3320807,"sha256":"c1aef13540b7e529a9a6577a05e58832933bd9820b66fa0c43c9180dde129147"},"vi-v40.mp3":{"bytes":2522479,"sha256":"199faa8558acdc898af8698d504845055339dc2bf7f6541e8f54925dfce69de1"}};
var ASSETS = ["./", "index.html", "styles.css?v=41", "app.js?v=41", "manifest.webmanifest", "icon.svg", "audio/manifest.json?v=41"];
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
    e.respondWith(caches.open(AUDIO_CACHE).then(function(c){return c.match(e.request.url);}).then(verified).then(function (hit) {
      if (hit && range) return hit.blob().then(slice206);
      if (hit) return hit;
      return fetch(e.request.url).then(verified).then(function (res) {
        if (!res) return new Response(null,{status:502});
        var copy = res.clone();
        var caching = caches.open(AUDIO_CACHE).then(function (c) {
          return c.put(e.request.url, copy);
        }).catch(function () {});
        if (!range) { e.waitUntil(caching); return res; }
        return res.blob().then(function (blob) {
          e.waitUntil(caching);
          return slice206(blob);
        });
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
    var timer = setTimeout(function () { ctrl.abort(); }, 3500);
    fetchPromise = fetch(e.request, { signal: ctrl.signal }).then(function (res) {
      clearTimeout(timer); return res;
    }, function (err) { clearTimeout(timer); throw err; });
  } else {
    fetchPromise = fetch(e.request);
  }
  e.respondWith(
    fetchPromise.then(function (res) {
      if (res && (res.status === 408 || res.status === 429 || res.status >= 500)) {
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
