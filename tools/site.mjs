// Deployments contain all six local voice files and require no CDN at build time.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const audioHashes = {
  "audio/en-v42.mp3": "13d2a134385c37f4a29569bffb2b7a124487601c5abb3258aa805dfc9af00d49",
  "audio/zh-v42.mp3": "988f77d6b332f02c3ef0f56f19624f4974f6bef10ccb1a2a972096b8492f16f8",
  "audio/es-v42.mp3": "e68a185225dbc184546eee2c2cb7389934b1f40efa409ee138efbf373669216a",
  "audio/ar-v42.mp3": "b3eb4dfebdb851884ba0e5180d2bce43eb719e59a52d75779f63837e93e80c46",
  "audio/fr-v42.mp3": "6afcdaaf6e1d4a96a47ac6cb578dab4dfb911cd7c1c5f27ae43e2d15d1ec4db6",
  "audio/vi-v42.mp3": "e697d983c17042e967b7ef0613d40f50dbd59c4b7d17d1aedc64aed7d2cb7442"
};
export const siteFiles = [
  "index.html", "styles.css", "app.js", "sw.js", "manifest.webmanifest", "icon.svg", "customHttp.yml",
  "audio/manifest.json", "audio/CREDITS.md", "audio/BUILD_REQUIREMENTS.txt", "audio/v42-provenance.json",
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
