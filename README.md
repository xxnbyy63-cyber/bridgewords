# BridgeWords

**Be understood at the clinic. No account required. Cards stay in your browser until you share them.**

BridgeWords is a communication card app for patients who do not speak the
local language at a clinic or hospital. A patient can tap icons for symptoms,
body area, pain level, and needs, then show a large-print bilingual card to
staff. Speech is available when a matching recording or device voice works.
Most staff questions can be read aloud in the patient's language. Questions
marked private stay silent until the patient chooses to play them.

Built for the AWS Amplify Your Ideas hackathon, **Social Good** category.

[Amplify site](https://bridgewords.amplify.app/) ·
[GitHub repository](https://github.com/xxnbyy63-cyber/bridgewords)

This guide describes **v45** (fixes a v44 continuous-playback bug where queued clips after the first stayed muted on phones because seeking while already playing fires no new "playing" event; unmute now also verifies on "seeked"/poll. Recordings remain the v44 files), on top of v44 (phone-feedback fixes on v43: the hide-screen control is a compact corner pill that no longer covers card text, the exit button is a small centred pill, and recorded speech trims guard silence, plays queued clips without pause/play gaps, and reads multi-item lists as category-once plus each item, with new item-only recordings in the v44 voice files), on top of v41: device-voice
fallback is always local-only (no card text can reach a remote speech
engine), shared-device mode cannot import or carry over an unreviewed
language pack, service-worker updates never reload away an unsaved card,
first audio playback streams by Range instead of downloading the whole
sprite, there is no third-party audio CDN (voice files ship same-origin),
imports ask for confirmation, and symptom/answer wording was corrected.
Recordings are the v44 files (v42 base plus item-only list clips). Professional
language/clinical review is still pending for all six languages — phrases
are fixed and enumerated, not yet professionally reviewed. Offline speech
needs the chosen language downloaded first. Xiaomi's built-in browser still
needs physical-device verification. See [the v41 deployment record](docs/releases/DEPLOYMENT_V41.md)
and [the interaction and compatibility audit](docs/audits/AUDIT_FLOW_COMPAT.md).

## Manual test (no account)

Use a fresh browser profile and fictional details to keep this test separate
from anyone's saved cards.

1. Select **Tiếng Việt** as the patient's language and **English** for staff.
   Open **Settings** and preview both voices. Listen for Vietnamese on the
   patient preview and English on the staff preview.
2. Tap a symptom and expand the details. Choose the chest on the body map,
   a pain score of 7, and a request for an interpreter. Check both halves of
   the card and use **Speak aloud for staff**. Expect English. Try **Pause**,
   **Resume**, and **Stop**. If speech skips a sentence, check the player
   and show the full text.
3. Switch to **For staff**. Select “Do you take blood-thinning medicine?”
   Check the Vietnamese question and playback, then tap an answer and
   change it. Check that both people can see the correction.
4. Select the pregnancy question. It should stay silent until the patient
   chooses to play it. Check the written question before playing it.
5. On a personal device, save a test card and reload. Use the prompt to
   continue only if the card belongs to the same person.

## Before going offline

On the hosted site, open **Settings** while connected. Confirm that the
text is ready, download the recordings for both selected languages, then
preview each voice. The app checks each download's size and SHA-256 hash
before marking the recording ready. This confirms the file is intact.
Turn on airplane mode and reopen the app in the same
browser. Check a card and a staff question in both directions on the actual
phone. A successful preview confirms only the phrase played.

The portable `bridgewords.html` is about 7.8 MB. It includes text and
167–168 core recordings per language. These cover clinic questions, common
symptoms, preset allergies, medicines, conditions and blood groups, along
with seven urgent caregiver messages and four communication requests.
Other phrases, including dates and typed notes, may require a matching
device voice. If playback sounds
wrong, stops early, or misses a phrase, show the written card and ask for
an interpreter. See [LANGUAGE_REVIEW.md](LANGUAGE_REVIEW.md) for details.

## Features

- **Symptom & needs picker** with large touch targets and icons (24 symptoms,
  16 needs, 31 clinic questions, 6 onset durations) — usable under stress,
  with low literacy, or with one hand.
- **Emergency quick phrases** (call an ambulance, cannot breathe, about to
  faint, pregnant and in pain…) — one tap jumps straight to the fullscreen
  card staff can read across the desk. Seven urgent messages have recorded
  caregiver versions in all six languages.
- **Saved cards** can hold up to five cards in a personal browser when
  storage is available. The app asks before continuing the last card.
- **Choosing who the card is for** happens next to language selection.
  If the card has details, choose whether to correct the person's role
  and keep the history or start a new card for someone else. Changing
  the role clears earlier confirmations. Staff see family members'
  statements labeled separately and can check the patient's own decision.
- **Corrections and visit details** stay consistent across the card,
  speech and staff summary when the patient updates a pain trend.
  A saved temperature and follow-up time stay on the card as the
  conversation moves on. Each has its own remove button.
- **Body area and pain** can be selected on the diagram or by name, with
  front and back views and the patient's own left and right. The pain scale
  starts unset. Selecting zero records a score of zero.
- **Six languages** include English, Simplified Chinese, Spanish, Arabic
  with right-to-left layout, French, and Vietnamese. Any two can be paired.
  Tests check for corresponding phrase keys and placeholders. Professional
  language and clinical review is pending.
- **Bilingual cards** show the staff language in large print above the
  patient's version. Typed notes appear in the original wording.
- **Read-aloud support** uses recorded phrases or a matching phone voice in
  the chosen language. Text stays available when a phrase cannot be spoken.
  Speech coverage varies by phrase, voice pack, and platform. Xiaomi's
  built-in browser has not been checked on a physical phone. See
  [LANGUAGE_REVIEW.md](LANGUAGE_REVIEW.md).
- **Allergy & medication notes** are stored in this browser and can be
  erased with a two-tap confirm. Routine app and recorded-audio requests do
  not include card text or notes. Copying, sharing, or exporting can expose
  their contents. Typed notes use local device voices only.
- **Printable emergency card** (print stylesheet outputs just the card).
- **Show-to-staff fullscreen mode** with screen wake-lock where available,
  plus a one-tap **copyable text summary** (no QR code or account needed)
  for intake forms and messages.
- **Accessibility controls** include visible focus, `aria-live` card updates,
  reduced motion, high contrast, larger text, and larger buttons.
- **Local usage counts** show cards presented and languages used in this
  browser. They are separate from the patient's medical details.
- **Answer board + number pad** offers Yes / No / I don't know / I don't
  understand / please write it down / speak slowly / I need an interpreter,
  with a giant digit display for phone numbers, room numbers, and doses
  staff write down — one tap fills the screen.
- **Whole-visit journey panel** supports preparing the card before arrival, child
  age/weight and blood type on the card, a one-screen ambulance summary
  (conditions, allergies, medicines, blood type), a privacy shield
  that hides the screen instantly (fullscreen auto-hides after 45 seconds),
  a checklist to confirm what the patient or caregiver understands before
  going home, a copyable family-update message, and an .ics calendar
  download for the follow-up appointment. Caregiver confirmations use
  separate wording and identify the person who confirmed.
- **Persona phrase groups** contain 78 scenario phrases in 13 groups covering tests &
  scans (MRI metal, fasting), feelings (afraid, overwhelmed, believe my
  pain), private matters (last period, contraception, unsafe at home),
  follow-up/bills/telehealth, and babies, birth, registration fear,
  hearing aids, falls, dementia wandering — in all six languages.
- **Simpler first screen** shows native language names and eight common
  symptoms first. Patients can choose several symptoms, check a preview
  in their own language and open the full staff-language card without
  starting speech. **Big words + big buttons** makes text and tap targets
  larger. Rapid repeat taps on the same tile are ignored.
- **Give phone to staff** keeps the card, answer buttons, and replay controls
  together in the app. A long press exits the handover view. This leaves
  access to the device and browser under the user's control.
- **Staff view** shows a summary and distinguishes “no known allergies”
  from “not asked yet”. Staff can search 31 questions in either language
  and review the patient's answers before copying them for their notes.
- **Shared device mode** skips reading and saving patient cards in browser
  storage. All views clear the session after three idle minutes, including
  time in the background. If the browser suspends the page, the app checks
  for expiry when it resumes. Tap **Next patient** after each visit to clear
  the session immediately and keep language and accessibility settings.
  Use a dedicated clinic browser profile.
- **Scenario phrase groups** cover the moments after triage, including pharmacy
  (refill, how often, side effect, generic), discharge (when to return,
  how to take medicine at home, follow-up, warning signs), and
  registration (no insurance, interpreter, contact family, help with form).
- **Allergy & medication quick-picks** (penicillin, peanuts, latex,
  insulin, inhaler, blood thinners…) merged with free text and shown in a
  red warning box on the card and fullscreen view.
- **Sunlight high-contrast mode**, reduce-motion toggle, icon-first quick
  shortcuts, and a sticky one-tap **Show card** button for one-handed use.
- **Offline status badge** that reports whether the app is online and whether
  its text shell is cached. Voice availability is shown separately. Offline
  use depends on the app shell and required recordings having been saved.
- **Printable small paper card** (86 mm) with emergency phrases in both
  languages plus allergy/medicine notes, for when the phone battery dies.
- **Patient / clinic view toggle** supports two-way communication. Clinic view
  adds a bilingual "Please tap your answer" instruction and a
  "point to where it hurts" question.
- **Offline support** after the hosted app shell and needed language audio
  have been cached on this device. Language audio is requested when needed
  and cached after use. The hosted app fetches a voice index and requests a
  language file from the same site only (no third-party CDN). File-request
  metadata may be logged by the hosting provider. These routine
  requests do not include card text or patient notes. Device speech may
  depend on the selected phone voice and its platform service.
- **Communication tools** include a text-only mode, a letter board, a
  picture board, and a large display for typed words or an address. Typed
  messages retain their original wording. Four bilingual requests help
  people ask for repetition, explain that they do not understand, check
  what the listener understood or ask for a qualified medical interpreter.
  They play only after a separate tap and do not change medical answers
  or consent. A request card can ask for urgent help. The emergency-number
  helper requires confirmation before showing a call link.
- **Sharing tools** include a JSON profile for export or import. Review
  the card text before sharing it. On hosted sites, the link option is
  disabled if the complete text would exceed the limit. Copy the full
  text or send it using a supported device's share menu.
  A failed or canceled share keeps the preview open without copying
  medical details. Importing a new profile closes any previous preview.
  The clinic setup link discards existing query parameters and the card
  fragment. It includes only the
  clinic view, built-in language pair, shared mode, and selected display
  options for large controls, high contrast, and reduced motion.
- **Whole-journey coverage** includes who the card is for
  (me / child / parent / spouse or partner / other family member),
  pain quality (sharp, burning, pressure…),
  chronic-condition quick-picks, child & caregiver phrases (including
  dementia), deaf / hard-of-hearing / low-vision phrases, consent and
  refusal phrases ("I need an interpreter before I consent"), pregnancy
  and mental-health-crisis phrases, cost / transport / dietary / prayer
  practical phrases, dental / eye / vaccination / private-matter phrases,
  stroke / seizure / self-harm emergency chips, temperature and
  appointment date-time big display, browser-language auto-detection on
  first visit, the three-step welcome panel, a red emergency strip on the
  first screen, collapsible situation groups so the page stays scannable
  under stress, slow speech, Web Share summary, and a two-tap action to clear
  BridgeWords data saved in this browser. It does not erase other phone data.

## Run locally

For the portable edition, open `bridgewords.html` directly. To test hosted
features, serve the project folder and open [localhost](http://localhost:8000/).

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

## Deploy on AWS Amplify Hosting

1. Connect the full repository to Amplify, or run `node tools/build.mjs --deploy`
   with FFmpeg and the system archive utility installed. Use the generated
   `bridgewords-amplify-v45.zip` in the project root. This source archive
   includes the six local MP3 files, about 20.5 MiB before compression.
2. For this source ZIP, select the option to build source code. Amplify
   runs `npm run build` to prepare `dist/`. The build checks the local audio
   files' byte counts and SHA-256 hashes. It does not download audio during
   the build. The hosted app serves voice files same-origin only.
3. Check the deployed HTTPS site on the intended device. Repeat the
   language and offline checks above after an update. See
   [DEPLOYMENT.md](DEPLOYMENT.md) for the complete steps.

## Architecture

```
index.html   Page structure and accessible landmarks
styles.css   Responsive layout, large-print card, print stylesheet
app.js       Phrase dictionaries (en/zh/es/ar/fr/vi), state, rendering,
             and local browser storage. Recorded voice files (Piper, see
             audio/CREDITS.md) are cached after playback or download.
sw.js        Network-first app shell with offline fallback and cached voice files
icon.svg     Installable PWA icon
manifest.webmanifest  Installable PWA metadata
bridgewords.html  Single self-contained file build (USB / AirDrop / file://)
clinic-kit/poster.html  A4 waiting-room poster pointing patients to the app
tools/build.mjs  Rebuilds bridgewords.html + deploy zip + full project zip
```

All translations are pre-written phrases, with no machine translation at
runtime. Professional clinical language review has not yet been documented
for the six built-in languages. The app supports communication and does not
replace a qualified interpreter. See [LANGUAGE_REVIEW.md](LANGUAGE_REVIEW.md)
for the current review status and known audio gaps.

## Privacy design

- **Personal devices.** The browser can save a recent card, favorites, and
  notes in `localStorage`. Clearing the current notes can leave copies in
  saved cards. To remove saved cards, notes, and preferences, use **Clear
  saved BridgeWords data in this browser** and confirm. Tabs sharing
  the same site's browser storage clear their current patient session
  on receiving the change or when a suspended tab resumes. This affects
  only BridgeWords data in this browser. Files, prints, and copies shared
  elsewhere remain accessible to their recipients.
  The screen privacy shield also hides card contents in print previews.
- **Shared devices.** Enabling shared mode on a clinic device clears
  existing patient data after confirmation if needed. A clinic link that
  opens shared mode in a separate tab leaves the owner's saved cards
  untouched. Close that tab when finished.
  When another tab clears the patient, old idle timers and warnings are
  canceled so they cannot clear the next patient's card.
- **Speech.** Routine page and language audio requests do not include card
  text or patient notes. Voice files are same-origin only; the hosting provider may log file requests. A device voice can use an online speech
  service for prepared wording. For typed notes, the app accepts only voices
  the browser identifies as local. If no matching local voice is available,
  show the text.
- **Shared links.** A family link includes readable card details encoded in
  the URL fragment. Anyone with the link may see those details. Only share
  it with a trusted recipient. Use the clinic setup link for device settings.

## Cost estimate

BridgeWords uses static hosting with no patient-record server or database.
Amplify charges depend on the AWS plan, builds, storage, and traffic.
The six hosted language files total 21,479,892 bytes, about 20.5 MiB.
Each language file is about 2.7–4.2 MB. Include audio downloads and any
custom domain in the budget. Check current pricing before deployment.

## Limitations & roadmap

- Professional clinical language review is pending for all six languages.
  The app checks imported language packs for matching keys and placeholders
  and labels them unreviewed. Older packs can show English for new optional
  labels until translations are added. Use a qualified interpreter for
  treatment decisions and consent.
- The design aims to help older adults and people with limited literacy
  communicate under stress. This repository does not document a usability
  study with these groups.
- The app supports explicit sharing by text and link. It has no QR handoff.
- Future language packs could add reviewed languages such as Ukrainian,
  Haitian Creole and Pashto.

## Plain language & low cognitive load

Patient-facing labels use everyday words ("medicines", "going home",
"front desk", "a person to translate", "show to ambulance crew") instead
of professional terms (medication, discharge, registration, interpreter
as a label, handover). Staff-facing sentences keep precise terms where
safety needs them (drug names, "interpreter" in the request sentence).
Advanced tools (visit journey, extra tools, usage counters, number pad,
profile file, saved cards) start folded shut. The first screen asks people
to tap how they feel, then show the card. Tests ban a jargon
list in patient strings, cap sentence length, and budget visible panels.

## Disclaimer

BridgeWords helps people communicate. It does not diagnose, triage, or
replace an interpreter or medical advice. In an emergency, call your local
emergency number.

## Tests

```bash
npm ci
npx playwright-core install chromium firefox webkit
node tools/build.mjs --single  # refresh the portable file with FFmpeg
npm run test:unit              # run Node tests, including recorded speech coverage
npm test                       # Node tests and browser suites on three engines
npm run test:browser           # browser suites, including hosted MP3 playback on three engines
npm run build                  # prepare the static hosting files in dist/
npm run package:github         # create the flat GitHub source update ZIP
```

The project pins `playwright-core` to 1.61.1. Browser checks fail if the
dependency is missing, its version differs, or a required engine cannot
launch. The regular suites cover consultations, privacy, patient flow,
communication, reliability, medical information consistency, device layouts,
desktop mouse interactions, complete interaction flows and cache/download
compatibility.
`npm run test:browser` adds the main app suite and real hosted MP3 touch
playback on Chromium, Firefox and WebKit. Tests use isolated profiles.
Optional Android checks use `node tests/android-smoke.cjs emulator-5580`
with a running dedicated emulator and ADB. An Android 16 / Chrome 134
emulator passed 58 assertions covering the card flow, six recorded
languages and cached Spanish playback. This does not establish behavior
on a physical Xiaomi phone or audible pronunciation quality.
Chromium also checks fullscreen, print layout, offline reloads, old note
migration and shared-device cleanup. Its touch tests cover the six
recorded languages, playback speed, question and card language selection,
and cancellation when switching languages. The system voice fallback
is tested with a simulated voice list.

## License

MIT — see [LICENSE](LICENSE). BridgeWords is open source under the MIT
License (an OSI-approved license), so community clinics can adopt, adapt,
and self-host it freely.
