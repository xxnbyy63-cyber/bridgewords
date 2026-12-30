#!/usr/bin/env node
/* BridgeWords build — requires ffmpeg and zip (Windows uses system tar):
     node tools/build.mjs
   Outputs:
     bridgewords.html                 single self-contained file (file://, USB, AirDrop)
     bridgewords-amplify-vNN.zip      Amplify source package with voices
     ../amplify-bridgewords.zip       full project package
   Deterministic: no timestamps embedded in generated HTML. */
import { readFileSync, writeFileSync, statSync, renameSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { siteFiles, verifyAudio, verifyShell } from "./site.mjs";
import { collectSourceFiles, createSourcePackage } from "./source-package.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");

/* Decode each sprite once and slice by sample index. Guard silence keeps
   tiny mobile seek errors from playing a neighboring sentence. */
function coreAudio() {
  const manifest = JSON.parse(read("audio/manifest.json"));
  const out = {};
  const rate = 22050;
  const gap = Buffer.alloc(Math.round(0.16 * rate) * 2);
  for (const [lang, info] of Object.entries(manifest)) {
    const file = "audio/" + info.file;
    const source = join(root, file);
    verifyAudio(file, readFileSync(source), info);
    const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", source,
      "-ac", "1", "-ar", String(rate), "-f", "s16le", "pipe:1"],
      { maxBuffer: 128 * 1024 * 1024, windowsHide: true });
    const clips = Object.entries(info.core).sort((a, b) => a[1][0] - b[1][0]);
    const map = {};
    const parts = [gap];
    let samples = gap.length / 2;
    for (const [key, [start, duration]] of clips) {
      const first = Math.round(start * rate);
      const length = Math.round(duration * rate);
      if (first < 0 || length < 1 || (first + length) * 2 > pcm.length ||
          info.clips[key]?.[0] !== start || info.clips[key]?.[1] !== duration)
        throw new Error("Invalid core clip in " + file + ": " + key);
      // Without the Info header, the LAME encoder's 576 leading samples
      // are part of the decoded timeline, including in the portable file.
      map[key] = [round3((samples + 576) / rate), duration];
      parts.push(pcm.subarray(first * 2, (first + length) * 2), gap);
      samples += length + gap.length / 2;
    }
    const tmp = join(root, "audio", `.core-${lang}-${process.pid}.mp3`);
    try {
      execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "s16le", "-ac", "1",
        "-ar", String(rate), "-i", "pipe:0", "-codec:a", "libmp3lame", "-b:a", "24k", "-write_xing", "0", tmp],
        { input: Buffer.concat(parts), windowsHide: true });
      out[lang] = { src: "data:audio/mpeg;base64," + readFileSync(tmp).toString("base64"), clips: map };
    } finally {
      rmSync(tmp, { force: true });
    }
  }
  return out;
}
const round3 = (n) => Math.round(n * 1000) / 1000;

/* ---- 1. Single-file build ---- */
const html = read("index.html");
const css = read("styles.css");
const js = read("app.js");
verifyShell(html, js, read("sw.js"));
const icon = read("icon.svg");
const swVersion = (read("sw.js").match(/bridgewords-v\d+/) || ["unknown"])[0];
if (/<\/script/i.test(js)) throw new Error("app.js contains </script, cannot inline safely");
if (/<\/style/i.test(css)) throw new Error("styles.css contains </style, cannot inline safely");

const core = coreAudio();
const counts = Object.values(core).map(entry => Object.keys(entry.clips).length);
const coreCount = Math.min(...counts) === Math.max(...counts)
  ? String(counts[0]) : Math.min(...counts) + "–" + Math.max(...counts);
const iconUri = "data:image/svg+xml," + encodeURIComponent(icon);
let single = html
  // CSP: allow the inlined script/style; everything else stays locked down.
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; worker-src 'none'; manifest-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; font-src data:; media-src data:">`)
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>\n${css}\n</style>`)
  .replace(/<link rel="manifest"[^>]*>\n?/, "")
  .replace(/<a href="update-v71\.html"[^>]*>[^<]*<\/a>/, "")
  .replace(/<link rel="icon" href="icon\.svg"[^>]*>/, `<link rel="icon" href="${iconUri}" type="image/svg+xml">`)
  .replace(/<link rel="apple-touch-icon"[^>]*>/, `<link rel="apple-touch-icon" href="${iconUri}">`)
  .replace(/<script src="app\.js(\?v=\d+)?"><\/script>/, () => `<script>window.__BW_CORE_AUDIO__=${JSON.stringify(core).replace(/<\//g, "<\\/")};<\/script>\n<script>\n${js}\n</script>`);
if (!single.includes("connect-src 'none'")) throw new Error("single-file CSP replacement failed");
for (const bad of ['href="styles.css', 'src="app.js', 'href="manifest.webmanifest"', 'href="icon.svg"'])
  if (single.includes(bad)) throw new Error("single-file still references " + bad);
single = single.replace("<!DOCTYPE html>",
  `<!DOCTYPE html>\n<!-- BridgeWords single-file build (${swVersion}). Card text and ${coreCount} recorded core phrases per language are embedded for offline use. Other phrases need a matching device voice, which may require internet. Typed notes use local voices only. PWA installation needs the hosted version. -->`);
writeFileSync(join(root, "bridgewords.html"), single);
console.log(`bridgewords.html  ${Buffer.byteLength(single)} bytes (${(Buffer.byteLength(single)/1024).toFixed(0)} KB uncompressed)`);
if (process.argv.includes("--single")) process.exit(0);

// Build a fresh archive so deleted files cannot survive a rebuild.
function archive(dest, files, cwd) {
  const tmp = dest + "." + process.pid + ".zip";
  const opts = { cwd, stdio: "pipe", windowsHide: true };
  try {
    if (process.platform === "win32")
      execFileSync("tar.exe", ["-a", "-cf", tmp, ...files], opts);
    else
      execFileSync("zip", ["-X", tmp, ...files], opts);
    renameSync(tmp, dest);
  } finally {
    rmSync(tmp, { force: true });
  }
}

/* ---- 2. Amplify source archive with local, verified offline voices. ---- */
const deployFiles = [...siteFiles, "amplify.jsonc", "package.json", "package-lock.json", "tools/site.mjs", "tools/check-deployment.mjs"];
const deployName = "bridgewords-amplify-" + swVersion.slice("bridgewords-".length) + ".zip";
const deployZip = join(root, deployName);
archive(deployZip, deployFiles, root);
console.log(`${deployName}  ${statSync(deployZip).size} bytes`);
if (process.argv.includes("--deploy")) process.exit(0);

/* ---- 3. Full project zip including offline voice assets ---- */
const fullZip = join(root, "..", "amplify-bridgewords.zip");
const files = collectSourceFiles(root).map(file => relative(join(root, ".."), join(root, file)));
archive(fullZip, files, join(root, ".."));
console.log(`amplify-bridgewords.zip  ${statSync(fullZip).size} bytes, ${files.length} files`);
const github = createSourcePackage(root);
console.log(`GitHub source archive ${github.bytes} bytes, ${github.files} files`);
console.log("Build done. Verify: node tests/run-tests.mjs");
