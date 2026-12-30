# Deploy BridgeWords v72

The [production site](https://bridgewords.amplify.app/) serves v72, deployment
`9okwttqcmq` in the existing Amplify Gen 3 app `bridgewords`, production
environment, region `ap-southeast-2`.
See the [production verification record](docs/releases/DEPLOYMENT_V72.md).

## Build

```bash
npm ci
npm run test:unit
npm run build
```

The build validates HTML, app and worker version markers and six MP3 hashes,
then copies the allowlisted files to `dist/`. Recordings are local dependencies.
Keep their manifest-selected names, including audio generation versions.

## Deploy the existing app

Use AWS CLI v2 with Amplify Gen 3 support and a profile authorized for this app.
Keep credentials outside the repository and verify the account before publishing.

```powershell
aws amplifygen3 app get --app bridgewords --profile bridgewords --region ap-southeast-2
aws amplifygen3 deploy --app bridgewords --env production --prebuilt dist --profile bridgewords --region ap-southeast-2 --cli-connect-timeout 300 --cli-read-timeout 900
npm run test:deployment -- https://bridgewords.amplify.app/
```

The prebuilt command uploads `dist/`. Source documents, tests and local ZIPs are
excluded. `amplify.jsonc` also defines the static build for source deployments.
No new app or database is needed. The GitHub sync itself does not deploy a release.

The production check verifies app-shell hashes, the manifest, six MP3 hashes and
byte-range responses. Separately check card recovery, presentation and speech
on intended devices. No claim is made that `customHttp.yml` configures response
headers on the current static production host.

## Existing tabs and updates

An open tab containing patient details can defer reloading. For an old layout,
open the [website update entry](https://bridgewords.amplify.app/update-v71.html)
in the same browser and select **Update and return**. The filename is retained
for existing bookmarks. Its displayed target is v72.

The entry verifies the target and worker activation before navigation. Saved
cards, settings and downloaded audio remain. Unsaved drafts cannot be recovered.
Other tabs are not forcibly reloaded. Mixed-version startup offers recovery if
a coherent page cannot load.

## Portable edition and archives

Open `bridgewords.html` directly with file:// or transfer it by USB or AirDrop. It contains
the app and core clips with a policy blocking network connections. Storage is
tied to the file location. Exported profiles contain personal details.

With FFmpeg and the system archive utility installed, run the build.

```bash
node tools/build.mjs --deploy
npm run package:github
```

Outputs include `bridgewords.html`, `bridgewords-amplify-v72.zip` and
`bridgewords-github-update-v72.zip`. The portable document embeds 167–168
clips per language. Other wording may need a matching device voice.
Replace the file manually to update it.

The source collector includes current code, tests, licenses and submission
documents. It excludes older recording files, superseded audits and local test
output. Small provenance fixtures used by current tests and dated Toolkit
evidence remain. Git history preserves earlier revisions.

## Offline acceptance

While connected, download and preview both selected languages in Settings.
Reopen the app in the same browser with airplane mode enabled. Test a symptom
card and a staff question. Browser eviction or clearing site data can remove
cached files. See [LANGUAGE_REVIEW.md](LANGUAGE_REVIEW.md) for review status.
