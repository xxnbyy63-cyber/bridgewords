// Deployments contain all six local voice files and require no CDN at build time.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const audioHashes = {
  "audio/en-v49.mp3": "e7eec304e8363d02aea7e402ab7e52ef1bbbb2f6cdbb72961ee0b7987db63587",
  "audio/zh-v65.mp3": "b9bfdc4b5cc631096cc870cd86c9722a91ec601337f48205ff435f7ae2ece5af",
  "audio/es-v49.mp3": "291d255be64819140fc6de77dd083f26ed268793c8f5b556336a700c2d4e4aef",
  "audio/ar-v49.mp3": "3229ab2caa2bf82bfd8b714c5bb7f0f8cba7ce46ec66649eccb81c6ac747cb09",
  "audio/fr-v49.mp3": "36b8b4a7c822f47f824dee647089fa4ad35be9eecebc4618794a97115ccafc43",
  "audio/vi-v49.mp3": "a5d3394426e19a61902790d012ad7cbe6e1f985f84394babbf712d8c148ad228"
};
export const siteFiles = [
  "index.html", "styles.css", "app.js", "sw.js", "manifest.webmanifest", "icon.svg", "customHttp.yml",
  "update-v71.html", "update-v71.js", "update-v71.css",
  "audio/manifest.json", "audio/CREDITS.md", "audio/BUILD_REQUIREMENTS.txt", "audio/v72-provenance.json", "audio/v65-phonemes.json",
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
