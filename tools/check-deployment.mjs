// Inspect a deployed site using GET only. No service worker or local browser cache is involved.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { verifyShell } from "./site.mjs";

const sha256 = data => createHash("sha256").update(data).digest("hex");
const cacheName = sw => sw.match(/\b(?:var|let|const)\s+CACHE\s*=\s*["']([^"']+)["']/)?.[1];
function references(html) {
  const page = html.replace(/<!--[\s\S]*?-->/g, "");
  return {
    app: page.match(/<script\b[^>]*?\s+src=["'](?:\.\/)?(app\.js\?v=[^"']+)["']/i)?.[1],
    styles: page.match(/<link\b[^>]*?\s+href=["'](?:\.\/)?(styles\.css\?v=[^"']+)["']/i)?.[1]
  };
}

export function readExpectedRelease(root = fileURLToPath(new URL("../", import.meta.url))) {
  const read = path => readFileSync(join(root, path));
  const sw = read("sw.js").toString();
  const index = read("index.html");
  verifyShell(index.toString(), read("app.js").toString(), sw);
  const { app, styles } = references(index.toString());
  const cache = cacheName(sw);
  const manifest = sw.match(/["'](audio\/manifest\.json\?v=[^"']+)["']/)?.[1];
  if (!app || !styles || !cache || !manifest) throw new Error("Missing local release references in index.html or sw.js");
  const metadata = read("audio/manifest.json");
  const audio = JSON.parse(metadata.toString());
  const hashes = {
    "index.html": sha256(index), "sw.js": sha256(sw), [manifest]: sha256(metadata),
    [app]: sha256(read("app.js")), [styles]: sha256(read("styles.css"))
  };
  return { app, styles, cache, manifest, audio, hashes };
}

function siteURL(value) {
  const url = new URL(value);
  const local = /^(?:localhost|127(?:\.\d+){3}|\[::1\])$/.test(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:"))
    throw new Error("Use HTTPS for deployments (HTTP only allowed on loopback)");
  if (url.username || url.password) throw new Error("Use a URL without credentials");
  url.search = url.hash = "";
  if (url.pathname.endsWith("/index.html")) return new URL("./", url);
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}

function verify(label, actual, expected) {
  if (actual !== expected) throw new Error(label + " expected " + expected + ", got " + (actual ?? "missing"));
}

export async function checkDeployment(value, expected = readExpectedRelease(), { timeoutMs = 15000 } = {}) {
  const base = siteURL(value);
  async function get(path, limit = 4 * 1024 * 1024, range = false) {
    const label = path + (range ? " Range" : "");
    const signal = AbortSignal.timeout(timeoutMs);
    const headers = range ? { Range: "bytes=0-127" } : {};
    try {
      const response = await fetch(new URL(path, base), { headers, signal, redirect: "manual" });
      const chunks = [];
      let size = 0;
      try {
        verify("HTTP status", response.status, range ? 206 : 200);
        if (path.endsWith(".mp3") && /text\/html/i.test(response.headers.get("content-type")))
          throw new Error("received HTML instead of MP3");
        if (range) verify("Content-Range", response.headers.get("content-range"), "bytes 0-127/" + limit);
        const max = range ? 128 : limit;
        for await (const chunk of response.body) {
          size += chunk.length;
          if (size > max) throw new Error("response exceeds " + max + " bytes");
          chunks.push(chunk);
        }
      } finally {
        if (!response.bodyUsed) await response.body?.cancel();
      }
      return Buffer.concat(chunks);
    } catch (error) {
      const reason = signal.aborted ? "timeout after " + timeoutMs + " ms" : error.message;
      throw new Error(label + " " + reason, { cause: error });
    }
  }

  function verifyAsset(path, data) {
    verify(path + " SHA-256", sha256(data), expected.hashes[path]);
  }
  const index = await get("./");
  const remote = references(index.toString());
  for (const key of ["app", "styles"]) verify("index.html " + key, remote[key], expected[key]);
  verifyAsset("index.html", index);
  const sw = await get("sw.js");
  verify("sw.js CACHE", cacheName(sw.toString()), expected.cache);
  verifyAsset("sw.js", sw);
  for (const path of [expected.app, expected.styles]) verifyAsset(path, await get(path));
  const body = await get(expected.manifest);
  let manifest;
  try {
    manifest = JSON.parse(body.toString());
  } catch (error) {
    throw new Error(expected.manifest + " invalid JSON", { cause: error });
  }
  const languages = Object.keys(expected.audio).sort();
  verify("audio/manifest.json languages", Object.keys(manifest ?? {}).sort().join(","), languages.join(","));
  for (const lang of languages) {
    for (const key of ["file", "bytes", "sha256"])
      verify("audio/manifest.json " + lang + " " + key, manifest[lang]?.[key], expected.audio[lang][key]);
  }
  // Ensure the offsets used for seeking also match this build.
  verifyAsset(expected.manifest, body);
  for (const lang of languages) {
    const info = expected.audio[lang];
    const path = "audio/" + info.file;
    const full = await get(path, info.bytes);
    verify(path + " bytes", full.length, info.bytes);
    verify(path + " SHA-256", sha256(full), info.sha256);
    const part = await get(path, info.bytes, true);
    if (!part.equals(full.subarray(0, 128))) throw new Error(path + " Range bytes differ from full GET");
  }
  return { cache: expected.cache, languages };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) throw new Error("Usage: node tools/check-deployment.mjs <https URL>");
    const { cache, languages } = await checkDeployment(process.argv[2]);
    console.log("PASS", cache, "index, app, styles, service worker, audio manifest, MP3 SHA-256 and Range for", languages.join(", "));
  } catch (error) {
    console.error("Deployment check failed:", error.message);
    process.exitCode = 1;
  }
}
