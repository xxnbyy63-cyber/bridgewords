# BridgeWords deployment options

BridgeWords is a static app. The hosted version caches a voice index
and loads one audio file per spoken language (about 2.52–3.75 MB each,
depending on language). A static host can serve the app. A self-contained
HTML file can be opened without a host.

## 1. Single file for transfer without a host

`bridgewords.html` (built by `node tools/build.mjs --single`) is a
self-contained file with CSS, JS, a core set of voice clips and icon
inlined. Its content security policy blocks the page from making network
connections.

- The file can be opened in a browser using `file://`. Transfer it using
  a USB stick, AirDrop, Bluetooth or a shared drive. An attachment viewer
  may require opening the file in a browser before scripts can run.
- No server or account is required. The file itself makes no network
  requests. Copy it to each waiting-room tablet and track which version
  is installed.
- Keep these limits in mind.
  - No PWA install / home-screen app (needs HTTPS hosting) — bookmark or
    keep the file instead.
  - The v42 file is about 7.9 MB and embeds 146–147 core recordings per
    language. These include caregiver versions of seven urgent messages,
    four communication requests, clinic questions, common symptoms, preset allergies,
    medicines, conditions and blood groups. Other sentences on `file://`
    require a device voice for the requested language. The hosted version
    loads the built-in voice file for each language when needed
    (about 2.52–3.75 MB, cached after use).
    Additional device speech can depend on the phone's voice service and
    may be unavailable offline.
  - Saved notes (allergies etc.) use browser storage keyed to the file
    location. Moving or renaming the file may start with empty notes.
    Export/import in the app can transfer a profile. Exported files may
    contain sensitive details and need to be stored securely.
  - Updates are manual. Send the new file and check the version comment at
    the top of the file (`bridgewords-vNN`).
  - Embedded MP3 playback needs a working browser media decoder. Windows
    Playwright WebKit could not reliably decode the single-file data URLs
    during this audit. Hosted MP3 playback passed on the same engine.
    This result does not establish iPhone behavior. Check the file on the
    intended device before relying on its audio.

## 2. AWS Amplify — primary hosted version

[Open the Amplify site](https://bridgewords.amplify.app/).

V41 was deployed on 2026-12-19 through AWS CLI v2 using a verified prebuilt
`dist/`. It adds a startup version check and recovery screen for mixed or
incomplete app files. Public file-integrity, six-language MP3 and Range checks
passed. Isolated desktop Chrome mouse checks also passed. See [the production
deployment record](docs/releases/DEPLOYMENT_V41.md) for its identifier and limits.
The hosted recordings are the v42 files (same-origin only, no third-party CDN). Earlier v30/404 findings in
`docs/audits/AUDIT_FLOW_COMPAT.md` describe the site before v40.

### Deploy the existing Gen3 app with the CLI

Use AWS CLI v2 version 2.43.0 or newer. Its `aws amplifygen3` commands
manage this Gen3 app. The npm package `@aws-amplify/cli` provides the
Gen1 command set.

The existing BridgeWords app is in `ap-southeast-2`. Use a named profile
with access to that app. The login command opens a browser so you can
select your AWS console session and approve temporary CLI access. Keep
credentials and the `.aws` directory outside the repository.

```powershell
aws configure set region ap-southeast-2 --profile bridgewords
aws login --profile bridgewords
aws sts get-caller-identity --profile bridgewords
aws amplifygen3 app get --app bridgewords --profile bridgewords --region ap-southeast-2
npm run test:unit
npm run build
aws amplifygen3 deploy --app bridgewords --env production --prebuilt dist --profile bridgewords --region ap-southeast-2 --cli-connect-timeout 300 --cli-read-timeout 900
npm run test:deployment -- https://bridgewords.amplify.app/
```

Confirm the app and production domain before deploying. No `create` or
`init` command is needed for this existing app. The prebuilt command
uploads the contents of `dist/` and skips a cloud build. It does not upload
the project ZIPs, audit documents or local dependencies.

The successful upload used the explicit timeouts above after two earlier
attempts timed out. If an upload reports an unknown outcome, inspect the
existing deployments before retrying and retain the current proxy and TLS
verification settings.

### Upload a source ZIP in the console

- Build the v42 Amplify source package at the project root with
  `node tools/build.mjs --deploy`. A full build with `node tools/build.mjs`
  creates this package too. Upload `bridgewords-amplify-v42.zip` through
  Amplify console → bridgewords → Deployments → Create deployment.
  Select "My file contains source code and needs to be built" and
  environment `production`. The archive includes `package.json`,
  `package-lock.json` and `tools/site.mjs`, so Amplify runs
  `npm run build` to prepare `dist/`.
  The source ZIP includes six local MP3 files totaling 19,327,606 bytes
  (about 18.4 MiB before ZIP compression). Its build checks their byte
  counts and SHA-256 hashes before copying them to `dist/audio/`. Amplify
  then serves the audio from the app's own URL. The hosted app may also
  try jsDelivr at runtime when a same-site recording cannot be played.
- Amplify supports HTTPS, PWA install and an app shell that can be used
  offline after it has been cached. Check AWS's current pricing and free-tier
  eligibility before deployment.
- **Updates** use an AWS account with access to the app, through the CLI
  or a manual console upload. The service
  worker tries the network first and falls back to cached app files when
  offline. The voice index uses the same version query as the app script
  so an older unversioned HTTP cache cannot select obsolete recordings.
  Voice audio is fetched by language and cached after playback or
  download. Hosting and audio providers may log ordinary file requests.
  Requests do not contain the card text or patient notes.

### v41 startup and cache recovery

A reproduced upgrade failure involved an HTML page cached by the v39 service
worker. That older page requested `app.js?v=39`, while the hosting origin could
serve the then-current v40 JavaScript at that same query URL. The v40 startup
code expected a control removed from the older HTML. Initialization then
threw before the page had finished wiring its controls. This reproduces a
mixed-release startup failure, but the actual files in the user's browser
profile were not inspected, so it does not confirm that this was the cause on
their device.

V41 compares the HTML release marker with the loaded application version
before initialization. The build also checks that the HTML, application and
worker versions agree. When the versions differ, it performs one online
replacement using the current versioned app and style URLs, plus a distinct
`bw-update=41` query. It preserves the existing path, query and fragment. If
the mismatch remains, automatic replacement stops and an accessible reload
screen appears. The reload link adds a nonce and permits one further bounded
network attempt. If the response remains stale, the recovery screen stays
available instead of looping. Initialization errors use the same recovery
screen. In shared-device mode, its message accounts for patient data already
cleared by shared-mode startup while noting that settings remain.

The fix does not clear browser caches or local storage. Tests use isolated
browser profiles, synthetic stale v39 HTML and controlled current JS
responses. They verify mismatch recovery, repeated stale responses, saved
card preservation, query/hash retention, and mouse/keyboard use of the retry
link across Chromium, Firefox and WebKit. They do not inspect or alter any
visitor's existing browser profile. Physical device behavior, including the
reported computer session, remains unverified unless separately tested there.
## 3. GitHub Pages — free mirror from the repo

[Open the repository](https://github.com/xxnbyy63-cyber/bridgewords).

- In repository Settings → Pages, select Deploy from a branch →
  `main` / `(root)` → Save. Include the six current audio files and
  `audio/manifest.json` in the published folder.
  [Confirm the mirror URL](https://xxnbyy63-cyber.github.io/bridgewords/)
  after deployment.
  Every push to `main` republishes automatically.
- GitHub Pages provides HTTPS and auto-updates with the repository.
- The free plan requires a public repository. First load needs internet
  (then offline via service worker, same as Amplify).

## 4. Netlify Drop — fastest hosted copy, no Git

- In the project folder, run `npm run build`. Log in to
  [Netlify Drop](https://app.netlify.com/drop) and drag the generated
  `dist/` folder. To update an existing site, use its Deploys page.
- Netlify supports HTTPS and PWA installation.
- A Netlify account is required. The URL is random unless renamed and
  updates are manual.

## Offline reliability checklist (hosted versions)

1. Open the site once on good internet. Confirm that the app shell reports
   text ready for offline use. In Settings, download each needed language
   voice or play the phrases you will need and confirm the voice is ready.
2. Add to home screen (browser menu → Add to Home screen / Install app)
   so staff/patients don't hunt for the URL.
3. Turn on airplane mode, reopen from the home-screen icon, build a card,
   show it fullscreen. That is the real offline test — do it on the
   actual clinic device.
4. After an update, open online and reload once. Activation removes
   earlier versioned app-shell and audio caches. Download needed language
   voices again and confirm their readiness.
5. Keep `bridgewords.html` on a USB stick at reception as the fallback
   with embedded text and core recordings. Test the file on the clinic
   device as well.

On Xiaomi's built-in browser, verify both selected languages, a complete
multi-sentence card and any required caregiver phrases. Check replay,
pause, resume, cancellation after switching language, and airplane mode.
This repository does not document validation on a physical Xiaomi phone.
Keep the written card available if any speech is incomplete or incorrect.

## Clinic kit

- `clinic-kit/poster.html` — A4 waiting-room poster with the URL and steps
  in all six languages. No QR code is embedded. If adding one, point it
  to the deployed clinic URL and test the printed code with a phone.
- `bridgewords.html` — put on waiting-room tablets / reception USB.

## Rebuild and test locally

Use Node.js and FFmpeg. ZIP creation uses the system `tar.exe` on
Windows and `zip` on macOS/Linux. Run `node tools/build.mjs --single`
to refresh only the portable file. The Amplify source ZIP must include
`tools/site.mjs` so `npm run build` works after extraction.

```bash
npm ci
npx playwright-core install chromium firefox webkit
node tools/build.mjs --deploy  # Amplify v42 source ZIP at the project root
node tools/build.mjs           # portable HTML, source ZIP and full project ZIP
npm run test:unit              # includes behavior and audio mapping checks
npm test                       # Node tests and browser suites on three engines
npm run test:browser           # browser suites, including hosted MP3 playback on three engines
npm run build                  # prepare the static hosting files in dist/
npm run package:github         # create the flat GitHub source update ZIP
npm run test:deployment -- https://your-final-site.example/
```

The read-only deployment check compares the public page, scripts, styles,
worker and voice index to the current workspace, then verifies all six MP3
hashes and Range responses. It fails on old files, missing voices or a
response that differs from the local candidate. Use the final URL because
the checker does not follow redirects. Hosting-side file rewriting also
produces a mismatch. Local fixture tests for this checker run with
`npm run test:unit`.

The build creates `bridgewords-amplify-v42.zip` at the project root.
The full project package remains `../amplify-bridgewords.zip`.
`npm run package:github` creates `bridgewords-github-update-v42.zip` with
source files at the ZIP root. It excludes generated directories, other
archives and extracted project copies. When updating an existing GitHub
checkout, remove files that were removed from this release as well as
copying changed files. Copying alone retains obsolete repository files.
The project pins `playwright-core` to 1.61.1. Browser checks fail when
that dependency is missing or a required browser engine cannot launch.
Browser results do not establish clinical approval, translation quality
or behavior on every phone. The deployed v41 site passed the checks in
`docs/releases/DEPLOYMENT_V41.md`. Xiaomi's built-in browser on a physical phone and
professional language and clinical review remain unchecked.
See [LANGUAGE_REVIEW.md](LANGUAGE_REVIEW.md).
