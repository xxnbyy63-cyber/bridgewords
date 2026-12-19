import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import { checkDeployment } from "../tools/check-deployment.mjs";
import { verifyShell } from "../tools/site.mjs";

const shellHtml = '<html data-bridgewords-version="7"><link href="styles.css?v=7"><script src="app.js?v=7"></script>';
const shellApp = 'var CACHE_VERSION = "bridgewords-v7";';
const shellWorker = 'var CACHE = "bridgewords-v7"; var ASSETS = ["app.js?v=7", "styles.css?v=7", "audio/manifest.json?v=7"];';
assert.equal(verifyShell(shellHtml, shellApp, shellWorker), "7");
for (const [html, app, sw] of [
  [shellHtml.replace('data-bridgewords-version="7"', ''), shellApp, shellWorker],
  [shellHtml.replace('data-bridgewords-version="7"', 'data-bridgewords-version="6"'), shellApp, shellWorker],
  [shellHtml, shellApp.replace("-v7", "-v6"), shellWorker],
  [shellHtml, shellApp, shellWorker.replace("-v7", "-v6")],
  [shellHtml.replace("app.js?v=7", "app.js?v=6"), shellApp, shellWorker],
  [shellHtml, shellApp, shellWorker.replace("styles.css?v=7", "styles.css?v=6")],
  [shellHtml, shellApp, shellWorker.replace("manifest.json?v=7", "manifest.json?v=6")]
]) assert.throws(() => verifyShell(html, app, sw), /versions must match|matching.*reference/);

const hash = data => createHash("sha256").update(data).digest("hex");
const languages = ["ar", "en", "es", "fr", "vi", "zh"];
const files = {};
const audio = {};
for (const [i, lang] of languages.entries()) {
  const file = lang + "-v7.mp3";
  const bytes = Buffer.alloc(256 + i, lang);
  files["audio/" + file] = bytes;
  audio[lang] = { file, bytes: bytes.length, sha256: hash(bytes), clips: { hello: [0, 1] } };
}
const expected = {
  app: "app.js?v=7", styles: "styles.css?v=7", manifest: "audio/manifest.json?v=7",
  cache: "bridgewords-v7", audio, hashes: {}
};
const assets = {
  "index.html": '<link href="styles.css?v=7"><script src="app.js?v=7"></script>',
  [expected.app]: "var app = 7",
  [expected.styles]: "body{}",
  "sw.js": 'var CACHE = "bridgewords-v7"',
  [expected.manifest]: JSON.stringify(audio)
};
for (const [key, data] of Object.entries(assets)) expected.hashes[key] = hash(data);

const requests = [];
let override;
const server = createServer((req, res) => {
  assert.equal(req.method, "GET");
  assert.ok(req.url.startsWith("/demo/"));
  const path = req.url.slice("/demo/".length) || "index.html";
  const range = req.headers.range;
  requests.push([path, range]);
  if (range) assert.equal(range, "bytes=0-127");
  if (override?.(path, range, res)) return;
  const data = assets[path] ?? files[path];
  if (!data) return res.writeHead(404).end();
  if (!range) return res.end(data);
  res.writeHead(206, { "Content-Range": "bytes 0-127/" + data.length }).end(data.subarray(0, 128));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/demo";
async function fails(file, respond, pattern, { range = false, timeoutMs } = {}) {
  override = (path, header, res) => {
    if (path !== file || Boolean(header) !== range) return false;
    respond(res);
    return true;
  };
  await assert.rejects(checkDeployment(url, expected, { timeoutMs }), pattern);
}
try {
  assert.deepEqual(await checkDeployment(url + "/index.html", expected), { cache: expected.cache, languages });
  for (const path of Object.keys(files))
    assert.deepEqual(requests.filter(([file]) => file === path), [[path, undefined], [path, "bytes=0-127"]]);
  await assert.rejects(checkDeployment("http://example.invalid", expected), /HTTPS/);
  for (const ref of [expected.app, expected.styles]) {
    await fails("index.html", res => res.end(assets["index.html"].replace(ref, ref + "0")), /index.html .* expected/);
    await fails(ref, res => res.end("old content"), /(?:app.js|styles.css)\?v=7 SHA-256/);
  }
  await fails("sw.js", res => res.end('var CACHE = "bridgewords-v1"'), /sw.js CACHE/);
  await fails("sw.js", res => res.end(assets["sw.js"] + " // old"), /sw.js SHA-256/);
  await fails(expected.manifest, res => res.end("<html>"), /manifest.json.*invalid JSON/);
  await fails(expected.manifest, res => res.end("{}"), /manifest.json languages/);
  for (const field of ["file", "bytes", "sha256", "clips"]) {
    const stale = structuredClone(audio);
    stale.en[field] = null;
    const pattern = field === "clips" ? /manifest.json.*SHA-256/ : new RegExp("manifest.json en " + field);
    await fails(expected.manifest, res => res.end(JSON.stringify(stale)), pattern);
  }
  const mp3 = "audio/ar-v7.mp3";
  await fails(mp3, res => res.writeHead(404).end(), /ar-v7.mp3 .*404/);
  await fails(mp3, res => res.writeHead(200, { "Content-Type": "text/html" }).end("<html>"), /ar-v7.mp3 .*HTML/);
  await fails(mp3, res => res.end(Buffer.alloc(256)), /ar-v7.mp3 SHA-256/);
  await fails(mp3, res => res.end(Buffer.alloc(25)), /ar-v7.mp3 bytes/);
  await fails(mp3, res => res.end(files[mp3]), /Range .*206.*200/, { range: true });
  await fails(mp3, res => res.writeHead(206, { "Content-Range": "bytes 0-127/500" }).end(), /Content-Range/, { range: true });
  await fails(mp3, res => res.writeHead(206, { "Content-Range": "bytes 0-127/256" }).end(Buffer.alloc(128)),
    /Range bytes differ/, { range: true });
  await fails("index.html", res => res.write("partial"), /timeout/, { timeoutMs: 100 });
  console.log("Deployment checks passed for six local fixtures, stale assets, MP3, Range and timeout failures");
} finally {
  server.close();
  server.closeAllConnections();
}
