"use strict";
var CACHE = "bridgewords-v30";
var ASSETS = ["./", "index.html", "styles.css?v=30", "app.js?v=30", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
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
      var m = /bytes=(\d+)-(\d*)/.exec(range || "");
      var start = m ? +m[1] : 0;
      var end = m && m[2] ? Math.min(+m[2], blob.size - 1) : blob.size - 1;
      if (start > end) start = 0;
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
    e.respondWith(caches.match(e.request.url).then(function (hit) {
      if (hit && range) return hit.blob().then(slice206);
      if (hit) return hit;
      return fetch(e.request.url).then(function (res) {
        if (!res || !res.ok) return res;
        var copy = res.clone();
        var caching = caches.open(CACHE).then(function (c) {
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
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
        return hit || (e.request.mode === "navigate" ? caches.match("index.html") : undefined);
      });
    })
  );
});
