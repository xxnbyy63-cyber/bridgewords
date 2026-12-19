// Deployments contain all six local voice files and require no CDN at build time.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const audioHashes = {
  "audio/en-v40.mp3": "59f3ed37c7c8626a77e90e48df25ab9bebf40feb5fad9acf6a3f200c06216e8c",
  "audio/zh-v40.mp3": "0686acbffdf4005ee557128628e60be0f9a26f54db7e789efd335693080152cd",
  "audio/es-v40.mp3": "534b469029a99506925b11caaceacae7930594240741dbcb0ffb123b772b3b26",
  "audio/ar-v40.mp3": "c79ea1ce06af9171835ef44df68f328293d13b45e9f7147e03fc3c8c01307c73",
  "audio/fr-v40.mp3": "c1aef13540b7e529a9a6577a05e58832933bd9820b66fa0c43c9180dde129147",
  "audio/vi-v40.mp3": "199faa8558acdc898af8698d504845055339dc2bf7f6541e8f54925dfce69de1"
};
export const siteFiles = [
  "index.html", "styles.css", "app.js", "sw.js", "manifest.webmanifest", "icon.svg",
  "audio/manifest.json", "audio/CREDITS.md", "audio/BUILD_REQUIREMENTS.txt", "audio/v40-provenance.json",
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
  // Repeated builds can otherwise ship unused files from earlier voice releases.
  const audioDir = join(root, "dist", "audio");
  for (const name of readdirSync(audioDir)) {
    if (/^(?:(?:ar|en|es|fr|vi|zh)-v\d+\.mp3|v\d+-provenance\.json)$/.test(name) && !siteFiles.includes("audio/" + name))
      unlinkSync(join(audioDir, name));
  }
}
