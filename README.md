# BridgeWords

Choose your language, tap what you need and show a bilingual card to clinic staff.
BridgeWords supports patients and caregivers who need help communicating across
a language barrier. No account is required.

[Open the app](https://bridgewords.amplify.app/) ·
[GitHub](https://github.com/xxnbyy63-cyber/bridgewords) ·
[Demo walkthrough](demo/DEMO_SCRIPT.md)

Built for the AWS Amplify Your Ideas competition, Social Good category.
The current release is **v72**, deployed to production. See the
[deployment record](docs/releases/DEPLOYMENT_V72.md) and
[verification report](docs/audits/AUDIT_V72.md).

## Try the patient and staff flow

1. Choose the patient's language and the language spoken by staff. English,
   Simplified Chinese, Spanish, Arabic, French and Vietnamese can be paired.
2. Select symptoms and, if useful, body area, duration and pain score.
   Pain starts unset. Choosing zero records zero.
3. Check the card, then select **Show card**. Staff see their language in large
   print with the patient's version available to check. Opening the card is silent.
4. Select **Read** to hear it. Pause, resume and stop share the card's controls.
   Playback status stays in the footer. Text stays available if speech fails.
5. Open **Ask questions**. Choose a question, let the patient select an answer
   and review the result. Asked and unanswered markers show conversation progress.
   Private questions stay silent until the patient chooses to play them.
6. Choose whether to select new symptoms for the same patient or clear personal
   details and saved cards for another person. Deletion requires confirmation.

The emergency strip opens a request card immediately. Showing it does not place
a call. The interpreter request can also be shown immediately.

## What v72 improves

- Repeating an emergency or interpreter request opens it again. One undo restores
  the previous card.
- Reloading offers an inline choice to continue the last card or start again.
  Both views wait for this choice before accepting new patient details. Temporary
  emergency and interpreter cards preserve the held card.
- Typed edits are labeled as unsaved drafts. Showing those words commits them.
  The footer identifies when it will show the previously committed card.
- Words-only questions include tappable answers. Suggested questions skip those
  already asked. Back returns through the conversation without losing answers.
- Small-screen controls adapt to enlarged text. Playback uses the existing footer
  in ordinary and enlarged-card views.

If an older tab still shows the previous layout, open the
[website update entry](https://bridgewords.amplify.app/update-v71.html) in the same
browser. It targets v72. Saved cards, settings and downloaded voices are retained.
Unsaved drafts cannot survive navigation.

## Offline use and speech

While connected, download both selected languages in Settings. Wait for readiness
and preview each voice. File size and SHA-256 are checked before a download is
marked ready. Offline use requires the app shell and recordings to remain cached.

The six current MP3 files total about 23.6 MiB. Their filenames retain the audio
generation versions, with v65 Mandarin and v49 for the other five languages.
These files are dependencies of v72. The manifest and tests identify them.

The portable [bridgewords.html](bridgewords.html) is approximately 9.1 MiB. It can
be transferred by USB or AirDrop and opened directly. It embeds 167–168 core clips
per language. Other phrases and variable details may need a matching device voice.
Typed notes use voices the browser identifies as local. Check the intended phone
in airplane mode before relying on speech.

## Privacy and shared devices

Personal browsers can save the recent card, up to five favorites and health notes
locally. Routine page and recording requests do not include card text. Hosting
can log file requests. Copying, sharing, printing and exporting create copies
outside the app. Device speech can depend on the platform service.

Shared-device mode avoids persisting patient cards and clears the session after
three idle minutes, including a check when a suspended page resumes. **Next
patient** clears it immediately while keeping device preferences. The privacy
shield hides card contents. These controls do not lock the phone.

## Limits and review status

The app uses prepared phrases and does not translate typed text. It provides no
diagnosis or treatment recommendation. Professional clinical language review
remains pending for every built-in language. Automated tests verify software
behavior and do not establish clinical accuracy or suitability for consent.
See [LANGUAGE_REVIEW.md](LANGUAGE_REVIEW.md).

Physical-phone listening, rotation and browser controls still need checks on
intended devices. No patient adoption or clinical outcomes are claimed.

## Run and verify

Serve the repository, then open localhost.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Install development dependencies, run checks and build the hosted site.

```bash
npm ci
npm run test:unit
npm run build
```

Browser suites use Playwright. Install Chromium, Firefox and WebKit using
`npx playwright-core install chromium firefox webkit`, then run
`npm run test:browser`. FFmpeg is needed for the Mandarin audio checks and
portable rebuild. `node tools/build.mjs --deploy` builds the portable document
and `bridgewords-amplify-v72.zip`. `npm run package:github` packages current
source and submission documents. See [DEPLOYMENT.md](DEPLOYMENT.md).

## Repository contents

The default branch keeps the current application, six manifest-selected voice
files, build tools, tests and documentation. Old application copies, release ZIPs,
superseded audits and old demo captions are excluded. Small provenance fixtures
remain where current tests use them. Three dated Agent Toolkit installation/use
screenshots remain as submission evidence. Git history retains earlier revisions.

Submission materials include the [article](ARTICLE.md),
[checklist](SUBMISSION_CHECKLIST.md), [Toolkit evidence](AGENT-TOOLKIT-PROOF.md)
and [video notes](demo/YOUTUBE.md). The published video shows an earlier interface
and is not represented as a new v72 recording.

## License

Application code is under the [MIT License](LICENSE). Voice sources and attribution
requirements are in [audio/CREDITS.md](audio/CREDITS.md). Piper and voice model
build dependencies are not bundled with the application.
