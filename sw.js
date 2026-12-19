"use strict";
var CACHE = "bridgewords-v42";
var AUDIO_CACHE = "bridgewords-audio-v42";
var AUDIO_INFO = {"en-v42.mp3":{"bytes":3382248,"sha256":"13d2a134385c37f4a29569bffb2b7a124487601c5abb3258aa805dfc9af00d49"},"zh-v42.mp3":{"bytes":3805745,"sha256":"988f77d6b332f02c3ef0f56f19624f4974f6bef10ccb1a2a972096b8492f16f8"},"es-v42.mp3":{"bytes":3681063,"sha256":"e68a185225dbc184546eee2c2cb7389934b1f40efa409ee138efbf373669216a"},"ar-v42.mp3":{"bytes":4216077,"sha256":"b3eb4dfebdb851884ba0e5180d2bce43eb719e59a52d75779f63837e93e80c46"},"fr-v42.mp3":{"bytes":3668054,"sha256":"6afcdaaf6e1d4a96a47ac6cb578dab4dfb911cd7c1c5f27ae43e2d15d1ec4db6"},"vi-v42.mp3":{"bytes":2726705,"sha256":"e697d983c17042e967b7ef0613d40f50dbd59c4b7d17d1aedc64aed7d2cb7442"}};
var ASSETS = ["./", "index.html", "styles.css?v=42", "app.js?v=42", "manifest.webmanifest", "icon.svg", "audio/manifest.json?v=42"];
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
