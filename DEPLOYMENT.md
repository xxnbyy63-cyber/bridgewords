# BridgeWords — deployment options, ranked by ease + reliability

BridgeWords is a static app. After load the only network call is the
built-in voice sprite for the language being spoken (~1.8 MB, once,
then service-worker cached for offline use). That makes
it unusually easy to deploy: any static host works, and a single HTML file
works with no host at all. Options, best first for each situation:

## 1. Single file — easiest, most reliable offline (clinics, poor internet)

`bridgewords.html` (built by `node tools/build.mjs`) is the whole app in
one self-contained file (~400 KB): CSS, JS and icon inlined, no external
references, strict CSP (`connect-src 'none'`).

- **Use:** double-click it, or open from USB stick, AirDrop, Bluetooth,
  WhatsApp/email attachment, clinic shared drive. Works on `file://`.
- **Pros:** no server, no account, no internet ever; cannot go down;
  copy it to every waiting-room tablet; version is whatever file you sent.
- **Cons / honest limits:**
  - No PWA install / home-screen app (needs HTTPS hosting) — bookmark or
    keep the file instead.
  - Speech: core emergency/answer clips are embedded in the file and
    play on any device. Other sentences use the device's built-in
    voices on `file://`; the hosted version lazy-loads a full
    built-in voice sprite per language (~1.8 MB, cached offline).
  - Saved notes (allergies etc.) use browser storage keyed to the file
    location; moving/renaming the file may start with empty notes.
    Export/import in the app moves them safely.
  - Updates are manual: send the new file. Check the version comment at
    the top of the file (`bridgewords-vNN`).

## 2. AWS Amplify — primary hosted version (competition)

Live: https://bridgewords.amplify.app

- **Update:** Amplify console → bridgewords → Deployments → Create
  deployment → upload `bridgewords-deploy-v2.zip` → "My file contains
  source code and needs to be built" → environment `production`.
  (`amplify.jsonc` + `package.json` build copies the site files to
  `dist/`; selecting "built assets" fails with BUILD_CONFIG_NOT_FOUND.)
  The deploy zip is small (~170 KB, no audio): the voice sprites live
  in the GitHub repo `audio/` folder and load via jsDelivr CDN
  (`cdn.jsdelivr.net/gh/xxnbyy63-cyber/bridgewords@main/audio/`),
  because a 10 MB zip upload kept failing with "Cannot reach
  Amplify". Keep `audio/*.mp3` + `audio/manifest.json` in the repo;
  only the language file is requested, never phrase/patient data.
  If the CDN is unreachable, speech falls back to device voices.
- **Pros:** HTTPS, PWA install, service-worker offline after first visit,
  free tier, required for the Amplify competition.
- **Cons:** needs an AWS account; redeploy is a manual console upload;
  returning browsers may show the previous version once (service worker
  stale-while-revalidate) — reload once more to get the new one.

## 3. GitHub Pages — free mirror from the repo

Repo: https://github.com/xxnbyy63-cyber/bridgewords

- **Steps:** repo Settings → Pages → Source: Deploy from a branch →
  `main` / `(root)` → Save. Site appears at
  `https://xxnbyy63-cyber.github.io/bridgewords/` in a minute or two.
  Every push to `main` republishes automatically.
- **Pros:** free, HTTPS, auto-updates with the repo, good backup mirror.
- **Cons:** public repo required on free plan; first load needs internet
  (then offline via service worker, same as Amplify).

## 4. Netlify Drop — fastest hosted copy, no Git

- **Steps:** log in at app.netlify.com first (deploying logged-out creates
  a password-locked temporary site), open app.netlify.com/drop, drag
  `bridgewords-deploy-v2.zip` (or the unzipped folder). To update an
  existing site, drag the new zip onto its Deploys page.
- **Pros:** ~30 seconds, HTTPS, PWA works.
- **Cons:** another account; URL is random unless renamed; manual updates.

## Offline reliability checklist (hosted versions)

1. Open the site once on good internet; wait for "✓ Works with no
   internet" badge.
2. Add to home screen (browser menu → Add to Home screen / Install app)
   so staff/patients don't hunt for the URL.
3. Turn on airplane mode, reopen from the home-screen icon, build a card,
   show it fullscreen. That is the real offline test — do it on the
   actual clinic device.
4. After an update, open once online and reload once; the service worker
   serves the old shell first, then swaps in the new one
   (`bridgewords-vNN` cache, old caches deleted on activate).
5. Keep `bridgewords.html` on a USB stick at reception as the fallback
   that needs nothing at all.

## Clinic kit

- `clinic-kit/poster.html` — A4 waiting-room poster, big URL, steps in
  all 6 languages. Paste in a QR code before printing (none is embedded:
  we could not generate+verify one locally, and a wrong QR is worse than
  none — test any code you add with a phone camera).
- `bridgewords.html` — put on waiting-room tablets / reception USB.

## Rebuild everything (one command)

```
node tools/build.mjs      # single file + deploy zip + full zip
node tests/run-tests.mjs  # full test suite
```
