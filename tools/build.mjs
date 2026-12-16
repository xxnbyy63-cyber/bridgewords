#!/usr/bin/env node
/* Reproducible BridgeWords build — one command, no dependencies:
     node tools/build.mjs
   Outputs:
     bridgewords.html                 single self-contained file (file://, USB, AirDrop)
     ../bridgewords-deploy-v2.zip     Amplify deploy package (8 files)
     ../amplify-bridgewords.zip       full project package
   Deterministic: no timestamps embedded in generated HTML. */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");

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
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; worker-src 'none'; manifest-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; font-src data:">`)
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>\n${css}\n</style>`)
  .replace(/<link rel="manifest"[^>]*>\n?/, "")
  .replace(/<link rel="icon" href="icon\.svg"[^>]*>/, `<link rel="icon" href="${iconUri}" type="image/svg+xml">`)
  .replace(/<link rel="apple-touch-icon"[^>]*>/, `<link rel="apple-touch-icon" href="${iconUri}">`)
  .replace(/<script src="app\.js"><\/script>/, () => `<script>\n${js}\n</script>`);
for (const bad of ['href="styles.css"', 'src="app.js"', 'href="manifest.webmanifest"', 'href="icon.svg"'])
  if (single.includes(bad)) throw new Error("single-file still references " + bad);
single = single.replace("<!DOCTYPE html>",
  `<!DOCTYPE html>\n<!-- BridgeWords single-file build (${swVersion}). Works offline by double-click / file:// / USB / AirDrop. No server, no network. Speech depends on device voices; PWA install needs the hosted version. -->`);
writeFileSync(join(root, "bridgewords.html"), single);
console.log(`bridgewords.html  ${Buffer.byteLength(single)} bytes (${(Buffer.byteLength(single)/1024).toFixed(0)} KB uncompressed)`);

/* ---- 2. Deploy zip (Amplify, 8 files at root) ---- */
const deployFiles = ["index.html","styles.css","app.js","sw.js","manifest.webmanifest","icon.svg","amplify.jsonc","package.json"];
const deployZip = join(root, "..", "bridgewords-deploy-v2.zip");
execFileSync("zip", ["-j", "-X", deployZip, ...deployFiles.map(f => join(root, f))], { stdio: "pipe" });
console.log(`bridgewords-deploy-v2.zip  ${statSync(deployZip).size} bytes`);

/* ---- 3. Full project zip (excludes video/audio, dist, node_modules) ---- */
const fullZip = join(root, "..", "amplify-bridgewords.zip");
const skip = /(^|\/)(dist|node_modules)(\/|$)|\.(mp4|mp3)$/;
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
