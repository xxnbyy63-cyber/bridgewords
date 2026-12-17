#!/usr/bin/env node
/* Reproducible BridgeWords build — one command, no dependencies:
     node tools/build.mjs
   Outputs:
     bridgewords.html                 single self-contained file (file://, USB, AirDrop)
     ../bridgewords-deploy-v2.zip     Amplify deploy package (small, no mp3;
                                sprites via jsDelivr CDN from GitHub repo)
     ../amplify-bridgewords.zip       full project package
   Deterministic: no timestamps embedded in generated HTML. */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");

/* Core voice subset for the single-file build: extract the core
   clips (emergency + answers + help, 26/language) from each sprite
   with ffmpeg and embed as base64 data URIs. Full sprites stay
   online-only, lazy-loaded per language. */
function coreAudio() {
  const manifest = JSON.parse(read("audio/manifest.json"));
  const out = {};
  for (const [lang, info] of Object.entries(manifest)) {
    const clips = Object.entries(info.core).sort((a, b) => a[1][0] - b[1][0]);
    const filters = clips.map(([, [start, dur]], i) =>
      `[0:a]atrim=start=${start}:end=${(start + dur).toFixed(3)},asetpts=PTS-STARTPTS[a${i}]`).join(";");
    const concat = clips.map((_, i) => `[a${i}]`).join("") + `concat=n=${clips.length}:v=0:a=1[out]`;
    const tmp = join(root, "audio", `.core-${lang}.mp3`);
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", join(root, "audio", info.file),
      "-filter_complex", filters + ";" + concat, "-map", "[out]",
      "-codec:a", "libmp3lame", "-b:a", "24k", "-ac", "1", tmp], { stdio: "pipe" });
    let offset = 0; const map = {};
    for (const [key, [, dur]] of clips) { map[key] = [round3(offset), dur]; offset += dur; }
    out[lang] = { src: "data:audio/mpeg;base64," + readFileSync(tmp).toString("base64"), clips: map };
    rmSync(tmp, { force: true });
  }
  return out;
}
const round3 = (n) => Math.round(n * 1000) / 1000;

/* ---- 1. Single-file build ---- */
const html = read("index.html");
const css = read("styles.css");
const js = read("app.js");
const icon = read("icon.svg");
const swVersion = (read("sw.js").match(/bridgewords-v\d+/) || ["unknown"])[0];
if (js.includes("</script")) throw new Error("app.js contains </script, cannot inline safely");
if (css.includes("</style")) throw new Error("styles.css contains </style, cannot inline safely");

const iconUri = "data:image/svg+xml," + encodeURIComponent(icon);
let single = html
  // CSP: allow the inlined script/style; everything else stays locked down.
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; worker-src 'none'; manifest-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; font-src data:; media-src data:">`)
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>\n${css}\n</style>`)
  .replace(/<link rel="manifest"[^>]*>\n?/, "")
  .replace(/<link rel="icon" href="icon\.svg"[^>]*>/, `<link rel="icon" href="${iconUri}" type="image/svg+xml">`)
  .replace(/<link rel="apple-touch-icon"[^>]*>/, `<link rel="apple-touch-icon" href="${iconUri}">`)
  .replace(/<script src="app\.js(\?v=\d+)?"><\/script>/, () => `<script>window.__BW_CORE_AUDIO__=${JSON.stringify(coreAudio())};<\/script>\n<script>\n${js}\n</script>`);
for (const bad of ['href="styles.css', 'src="app.js', 'href="manifest.webmanifest"', 'href="icon.svg"'])
  if (single.includes(bad)) throw new Error("single-file still references " + bad);
single = single.replace("<!DOCTYPE html>",
  `<!DOCTYPE html>\n<!-- BridgeWords single-file build (${swVersion}). Works offline by double-click / file:// / USB / AirDrop. No server, no network. Core emergency/answer voice clips are embedded; other speech uses device voices; PWA install needs the hosted version. -->`);
writeFileSync(join(root, "bridgewords.html"), single);
console.log(`bridgewords.html  ${Buffer.byteLength(single)} bytes (${(Buffer.byteLength(single)/1024).toFixed(0)} KB uncompressed)`);

/* ---- 2. Deploy zip (Amplify, small: NO mp3 sprites) ----
   A 10 MB zip kept failing Amplify upload ("Cannot reach Amplify").
   Sprites load online from the GitHub repo via jsDelivr CDN
   (see AUDIO_CDN_BASE in app.js) and are SW-cached after first use;
   only the manifest + credits ride in the deploy zip. */
const deployFiles = ["index.html","styles.css","app.js","sw.js","manifest.webmanifest","icon.svg","amplify.jsonc","package.json",
  "audio/manifest.json", "audio/CREDITS.md"];
const deployZip = join(root, "..", "bridgewords-deploy-v2.zip");
rmSync(deployZip, { force: true });
execFileSync("zip", ["-X", deployZip, ...deployFiles], { cwd: root, stdio: "pipe" });
console.log(`bridgewords-deploy-v2.zip  ${statSync(deployZip).size} bytes`);

/* ---- 3. Full project zip (excludes video/audio, dist, node_modules) ---- */
const fullZip = join(root, "..", "amplify-bridgewords.zip");
const skip = /(^|\/)(dist|node_modules)(\/|$)|\.mp4$/;
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (!skip.test(relative(root, p))) files.push(relative(join(root, ".."), p));
  }
})(root);
execFileSync("zip", ["-X", fullZip, ...files], { cwd: join(root, ".."), stdio: "pipe" });
console.log(`amplify-bridgewords.zip  ${statSync(fullZip).size} bytes, ${files.length} files`);
console.log("Build done. Verify: node tests/run-tests.mjs");
