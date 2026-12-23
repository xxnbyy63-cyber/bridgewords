// Deployments contain all six local voice files and require no CDN at build time.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const audioHashes = {
  "audio/en-v44.mp3": "8e6fa81503e7d17fb6d354226afca653eba8dbde67913e5e28e67f6946238efc",
  "audio/zh-v44.mp3": "f1505dbe6027942a54fcc77f46c19537e65a16014b69b03196eba49b5de34f1c",
  "audio/es-v44.mp3": "4284a4a153b29a3c47eb8ab710c68311a4fbd2353666f97d0fd6bf0a24cdc1d5",
  "audio/ar-v44.mp3": "eff0f9d527c054d5b83fb47a9a8644e8d1863224898792227edac736db67b44b",
  "audio/fr-v44.mp3": "6abb39bf0c9b0ce08fcd3a9e05fd31ba19054d2cc0a22d4032ee99958256f697",
  "audio/vi-v44.mp3": "53bce22382575742a1f458fa7bf3dab1ea67a1e5b43b06cbc92cbe4489120ab5"
};
export const siteFiles = [
  "index.html", "styles.css", "app.js", "sw.js", "manifest.webmanifest", "icon.svg", "customHttp.yml",
  "audio/manifest.json", "audio/CREDITS.md", "audio/BUILD_REQUIREMENTS.txt", "audio/v44-provenance.json",
  ...Object.keys(audioHashes)
];

export function verifyShell(index, app, sw) {
  const cache = sw.match(/\bvar\s+CACHE\s*=\s*["']bridgewords-v(\d+)["']/)?.[1];
  const runtime = app.match(/\bvar\s+CACHE_VERSION\s*=\s*["']bridgewords-v(\d+)["']/)?.[1];
  const marker = index.match(/\bdata-bridgewords-version=["'](\d+)["']/)?.[1];
  if (!cache || runtime !== cache || marker !== cache)
    throw new Error("HTML, application and service worker versions must match");
  for (const file of ["app.js", "styles.css"]) {
    const reference = file + "?v=" + cache;
    if (!index.includes('"' + reference + '"') || !sw.includes('"' + reference + '"'))
      throw new Error("Missing matching shell reference " + reference);
  }
  if (!sw.includes('"audio/manifest.json?v=' + cache + '"'))
    throw new Error("Missing matching audio manifest reference");
  return cache;
}

export function verifyAudio(file, data, info) {
  if (info.bytes !== data.length || info.sha256 !== audioHashes[file] ||
      createHash("sha256").update(data).digest("hex") !== audioHashes[file])
    throw new Error(file + " does not match this release's audio manifest");
  return data;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  verifyShell(...["index.html", "app.js", "sw.js"].map(file => readFileSync(join(root, file), "utf8")));
  // sw.js embeds per-file audio hashes; they must match the manifest,
  // or the deployed worker would reject every voice file.
  const swText = readFileSync(join(root, "sw.js"), "utf8");
  const swInfo = JSON.parse(swText.match(/var AUDIO_INFO = (\{.*?\});/s)?.[1] || "{}");
  const manifestCheck = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  for (const info of Object.values(manifestCheck)) {
    const embedded = swInfo[info.file];
    if (!embedded || embedded.bytes !== info.bytes || embedded.sha256 !== info.sha256)
      throw new Error("sw.js AUDIO_INFO does not match audio/manifest.json for " + info.file);
  }
  rmSync(join(root, "dist"), { recursive: true, force: true });
  const manifest = JSON.parse(readFileSync(join(root, "audio/manifest.json"), "utf8"));
  const files = Object.values(manifest).map(info => "audio/" + info.file);
  if (files.length !== Object.keys(audioHashes).length || new Set(files).size !== files.length ||
      files.some(file => !Object.hasOwn(audioHashes, file)))
    throw new Error("Update the audio hashes in tools/site.mjs when changing audio/manifest.json");
  const metadata = Object.fromEntries(Object.values(manifest).map(info => ["audio/" + info.file, info]));
  for (const file of siteFiles) {
    const output = join(root, "dist", file);
    const source = join(root, file);
    const data = readFileSync(source);
    if (audioHashes[file]) verifyAudio(file, data, metadata[file]);
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, data);
  }
  // (dist was wiped above, so no stale files can ship.)
}
