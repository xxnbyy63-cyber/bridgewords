# BridgeWords v41 production deployment

Deployed on 2026-12-19 at 15:58 UTC+08:00 to
[BridgeWords](https://bridgewords.amplify.app/).

## Release

- AWS Amplify Gen3, region `ap-southeast-2`, environment `production`.
- Deployment `9khdymw7ck` completed with `SUCCEEDED` and is the active release.
- AWS CLI 2.44.5 uploaded the local candidate with `--prebuilt dist`.
- The existing app and production URL were checked before upload. No new app,
  credentials, database or account was created. Proxy and TLS settings were
  left unchanged.
- The 16 files in `dist/` matched the intended source byte for byte, totaling
  20,158,593 bytes. The hosted recordings retain their v40 names and bytes,
  and the worker retains `bridgewords-audio-v40`.

## Reproduced upgrade failure

The regression fixture models an HTML page cached by the v39 service worker.
That page requests the mutable URL `app.js?v=39`, for which the origin serves
the then-current v40 JavaScript. The old HTML omits a control expected by v40,
so initialization throws before the interface has completed its event setup.
The fixture reproduced a staff privacy screen whose mouse reveal handler had
not been installed, although Escape could recover it.

This establishes a mixed-release failure path. The actual cache contents of
the user's reported desktop profile were not inspected, so the cause in that
specific session remains unconfirmed.

## Startup recovery

V41 checks the HTML marker against the runtime release before initialization.
A mismatch gets one online replacement using `bw-update=41`, while preserving
the existing path, query and URL fragment. If the response remains stale,
automatic replacement stops and an accessible recovery page remains usable.
Its Reload link permits one further bounded network attempt. Initialization
errors use the same recovery page, including errors after document event
guards have been installed. Shared-device recovery text accounts for the
mode's intentional clearing of the previous patient's information and keeps
settings separate.

The fix does not clear browser caches or local storage. Existing patient
storage is untouched by the pre-initialization mismatch check. Shared-mode
startup retains its documented patient-clearing behavior.

## Local validation

The final candidate was rebuilt into `bridgewords.html` from the latest
runtime before the final `npm test` run, which exited successfully.

- 164 Node behavior checks, five clinical regression groups, seven medical
  consistency unit groups, 20 speech resilience tests and 3,372 recorded
  message queues passed. Deployment-check failure fixtures passed.
- The browser suites passed in Chromium 149.0.7827.55, Firefox 151.0 and
  WebKit 26.5. These covered startup compatibility, consultations, privacy,
  patient flow, communication, reliability, medical consistency, device
  layout, desktop mouse use, complete interaction flow and cache/download
  compatibility.
- Startup fixtures covered the synthetic old shell, repeated stale responses,
  blocked session storage, query/hash preservation, saved cards, shared mode,
  offline flags and file mode, and mouse/keyboard retry after early and late
  initialization failures.
- All 18 desktop mouse regression groups passed at 1440 px and 3840 px.
  Settings, text sizing, accessibility toggles, patient/staff switching,
  privacy reveal child labels, native fullscreen privacy and Escape recovery
  returned to working header controls with no remaining inert elements.
- `npm run build` and the complete `node tools/build.mjs` package build passed.

## Public verification

`npm run test:deployment -- https://bridgewords.amplify.app/` passed after
upload. It compared the public v41 HTML, application, styles, service worker
and complete audio manifest to the local candidate, then checked all six MP3
SHA-256 hashes and byte-range responses.

An isolated installed Chrome 159.0.8154.59 profile passed real mouse checks
at 1440 x 900 and 3840 x 900 on the public site with its service worker enabled.
Settings open/close, text sizing, sunlight mode, patient/staff switching,
privacy reveal, fullscreen staff privacy reveal and header reuse passed.
The tested pages were controlled by the public `sw.js`. No page errors or
BridgeWords console errors were observed, and no inert controls remained
after the overlays closed.

## Packages

- `bridgewords-amplify-v41.zip` contains the Amplify source files, local audio
  and build entry point. It is the source-code upload option in the console.
- `bridgewords-github-update-v41.zip` contains flat source files, tests,
  maintained documentation and this release record.
- `bridgewords.html` is the portable single-file edition.
- The full project package is `../amplify-bridgewords.zip`.

Source archives were checked against their intended input bytes and for
excluded directories and file types. They omit dependencies, `dist`, extracted
project copies, nested ZIPs, authentication directories and credential files.
Previous audio source assets remain in the GitHub source tree where retained
by the project. The deployment archive and `dist/` include only the current
six v40 voice assets.

## Limits

These checks use isolated browser profiles and synthetic data. The affected
user profile was neither inspected nor modified, and its exact cache state
remains unverified. The live mouse checks do not establish every persisted
state or a physical-device result. They did not retest human listening,
pronunciation, physical Xiaomi or iPhone behavior, TalkBack or VoiceOver.
Professional clinical and language review remains pending. No claim is made
that every device or every possible interaction is defect-free.
