# BridgeWords v40 production deployment

Deployed on 2026-12-19 at 13:03 UTC+08:00 to
[BridgeWords](https://bridgewords.amplify.app/).

## Release

- AWS Amplify Gen3, region `ap-southeast-2`, environment `production`.
- Deployment `yuxltbhcgz` completed with `SUCCEEDED` and `Active=true`.
- AWS CLI v2.44.5 uploaded the verified local `dist/` using `--prebuilt dist`.
- The existing app and production domain were checked before publishing.
  No new app, database or long-term access key was created.
- Two earlier uploads timed out. The successful attempt retained the
  existing proxy and TLS settings and used connection timeout 300 seconds
  and read timeout 900 seconds.

## Verification

The release passed `npm run test:unit` and `npm run build` before upload.
The built directory contained exactly the 16 expected static files and
matched the current source byte for byte, including all six v40 MP3s.

After deployment, `npm run test:deployment -- https://bridgewords.amplify.app/`
passed. It checked the public v40 page references, app, styles, worker,
complete audio manifest, six MP3 SHA-256 hashes and Range responses.

An isolated Chromium 149.0.7827.55 context with Pixel 5 emulation also
passed the following checks using fictional, empty-card data.

- Two default-card clips in each of English, Chinese, Spanish, Arabic,
  French and Vietnamese played after real touch clicks, for 12 clips total.
- Every clip came from the matching same-site `audio/*-v40.mp3`, with
  no skipped phrases, device speech or CDN fallback.
- Native media requests returned 206 and `audio/mpeg`.
- Observed starts were within 0.20 seconds of the expected positions.
  Observed ends reached the expected ends within the 0.15-second tolerance.
- Key controls and text stayed in bounds at 320×640 with 200% text size
  across all six languages. No page runtime errors were observed.

## Limits

The public smoke test disabled Service Workers and blocked cross-site
requests to check the origin recordings directly. It covered the default
two-sentence card and does not establish every card combination, background
behavior or offline playback on the deployed site. Earlier local tests are
recorded separately in [the compatibility audit](../audits/AUDIT_FLOW_COMPAT.md).

This was browser emulation and media-event verification. It did not check
a physical Xiaomi browser, iPhone, human listening quality, pronunciation,
TalkBack or VoiceOver. Professional clinical and language review is pending.

AWS login used a local named profile and temporary credentials. No account
credentials or authentication cache belong in the GitHub update package.
