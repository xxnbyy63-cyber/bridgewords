# BridgeWords

**Be understood at the clinic — no account, no data leaves this device.**

BridgeWords is a privacy-first communication card app for patients who don't
speak the local language at clinics and hospitals. A patient taps icons for
their symptom, body area, pain level, and needs; the app instantly produces a
large-print bilingual card they can show (or have spoken aloud) to clinic
staff. Staff can switch to clinic view and tap questions that are shown and
spoken back in the patient's language.

Built for the AWS Amplify Your Ideas hackathon, **Social Good** category.

**Live app:** https://bridgewords.amplify.app/
**GitHub repo:** https://github.com/xxnbyy63-cyber/bridgewords

## Judge test (60 seconds, no account)

1. Open the live URL. The first screen says, in plain words: free, no
   sign-up, nothing is sent — then three steps: tap your language, tap a
   picture, show the phone. Tap **Big words + big buttons** for easy mode.
2. Tap the big **Tiếng Việt** language button (no dropdown needed), keep
   **Staff speak** as English. Tap the emergency strip, then
   "Tôi không thở được!" — the fullscreen card appears instantly.
3. Tap **chest pain**, tap the chest on the body diagram, slide pain to 7,
   pick "a few hours ago", tap **a doctor** + **an interpreter**. Watch the
   bilingual card update live; the lower half is the patient's own language.
4. Type allergy `penicillin`. Note the privacy line: stored only in this
   browser. Turn on airplane mode and reload — the app still works offline.
5. Tap **Show to staff (big words)**, then **Speak aloud for staff**. Switch to
   **For staff** and tap "Are you taking blood thinners?" — it is shown
   and spoken in Vietnamese, and the answer board stays visible below.
6. Tap **I don't understand** on the answer board — it fills the screen.
   Enter a phone number on the number pad and show it. Try a pharmacy
   phrase ("I need a refill…") and quick-pick penicillin + insulin: the
   allergy warning box appears on the card.
7. Tap **My child** under "Who is this card for?", a burning pain quality,
   and the diabetes condition quick-pick — all appear on the card. Open the
   "Hearing, seeing & saying yes or no" group and tap the consent phrase.
8. Open **More tools**: type a sentence in your own
   language and show it huge (never machine-translated), tap **Please check me soon**, spell a medicine on the letter board, tap a
   picture-board need, and pick a country to see its emergency number
   behind a confirm step — the app never dials by itself.
9. Tap **Bright sun mode** on the first screen. Use the bottom bar from
   anywhere: **Undo**, **Speak**, **Show card**. Tap **Give phone to
   staff**: the phone locks to the card plus big answer buttons, with
   listen-again and slow speech; only a long press exits. Save the card
   as a saved card and
   reload: saved cards remain on this device, and the app asks before
   continuing your last card — it is never silently applied to a new patient.

## Features

- **Symptom & needs picker** with large touch targets and icons (24 symptoms,
  16 needs, 31 clinic questions, 6 onset durations) — usable under stress,
  with low literacy, or with one hand.
- **Emergency quick phrases** (call an ambulance, cannot breathe, about to
  faint, pregnant and in pain…) — one tap jumps straight to the fullscreen
  card staff can read across the desk.
- **Favorite cards + recent-state restore**: save up to five cards on the
  device for repeat visits; on reload the last card is offered for explicit
  continuation (or tap **Start new**), never silently applied. All local,
  all erasable, nothing uploaded.
- **Body-area selector**: tap a zone on the body diagram or use labeled chips.
- **Pain scale 0–10** with a face indicator; it starts unset and asserts
  no score until the patient actually moves it.
- **Six languages** with pre-written fixed medical phrases: English,
  Simplified Chinese, Spanish, Arabic (with correct right-to-left
  rendering), French, and Vietnamese. Any patient language can pair with
  any clinic language; automated tests verify full phrase parity.
- **Large-print bilingual card**: clinic language big on top, the patient's
  own language below so they can verify exactly what is being said.
- **Speech synthesis** reads the card aloud in the clinic language, and reads
  clinic questions aloud in the patient's language.
- **Allergy & medication notes** kept **only on this device** in the
  device — never uploaded, never sent, erasable with a two-tap confirm.
- **Printable emergency card** (print stylesheet outputs just the card).
- **Show-to-staff fullscreen mode** with screen wake-lock where available,
  plus a one-tap **copyable text summary** (no QR code or account needed)
  for intake forms and messages.
- **Accessibility**: visible focus states, `aria-live` card updates,
  `prefers-reduced-motion` support, WCAG AA+ contrast (muted text 9.56:1,
  body text 16.5:1), and a persistent large-text toggle.
- **Local impact counter** (cards shown/shared, languages used) stored only
  on the device and clearly labeled as local demo data.
- **Answer board + number pad**: Yes / No / I don't know / I don't
  understand / please write it down / speak slowly / I need an interpreter,
  plus a giant digit display for phone numbers, room numbers, and doses
  staff write down — one tap fills the screen.
- **Whole-visit journey panel**: prepare the card before arrival, child
  age/weight and blood type on the card, a one-screen ambulance summary
  summary (conditions, allergies, medicines, blood type), a privacy shield
  that hides the screen instantly (fullscreen auto-hides after 45 seconds),
  a teach-back checklist before discharge, a copyable family-update
  message, and an .ics calendar download for the follow-up appointment.
- **Persona phrase groups** (78 scenario phrases in 13 groups): tests &
  scans (MRI metal, fasting), feelings (afraid, overwhelmed, believe my
  pain), private matters (last period, contraception, unsafe at home),
  follow-up/bills/telehealth, and babies, birth, registration fear,
  hearing aids, falls, dementia wandering — in all six languages.
- **Elderly / low-literacy first screen**: plain trust line, three icon
  steps, big native-name language buttons with greetings, eight common
  symptoms first (the other 16 folded), six core answers first, and a
  one-tap **Big words + big buttons** easy mode (large text + one-hand
  targets + hint text hidden). Tremor double-taps on the same tile are
  ignored, every choice can be undone from the bottom bar, "Start again"
  is always visible, and a saved-on-this-phone indicator shows state.
- **Give phone to staff**: locks the phone to the card plus bilingual
  answer buttons and repeat/slow speech, so staff cannot wander into
  settings; exit needs a deliberate long press.
- **Staff quick-look & shared-device mode**: clinic view opens with a
  structured summary (main problem → onset → pain → allergies/medicines/
  illnesses, card time, blood-thinner/pregnancy flags) where "no known
  allergies" is never confused with "not asked yet". Questions are grouped
  (first questions / health history / safety checks / papers), searchable in
  either language, with most-used and just-asked rows; patient answers and
  0–10 pain taps are captured into a Q&A log that copies with the summary
  for the notes. "Next patient" clears everything but the staff language,
  and shared-device mode auto-clears after 3 quiet minutes.
- **Scenario phrase groups** for the moments after triage: pharmacy
  (refill, how often, side effect, generic), discharge (when to return,
  how to take medicine at home, follow-up, warning signs), and
  registration (no insurance, interpreter, contact family, help with form).
- **Allergy & medication quick-picks** (penicillin, peanuts, latex,
  insulin, inhaler, blood thinners…) merged with free text and shown in a
  red warning box on the card and fullscreen view.
- **Sunlight high-contrast mode**, reduce-motion toggle, icon-first quick
  shortcuts, and a sticky one-tap **Show card** button for one-handed use.
- **Offline-ready badge** that flips to "You are offline — BridgeWords
  still works" when signal drops.
- **Printable small paper card** (86 mm) with emergency phrases in both
  languages plus allergy/medicine notes, for when the phone battery dies.
- **Patient / clinic view toggle** for two-way communication; clinic view
  adds a bilingual "Please tap your answer" instruction and a
  "point to where it hurts" question.
- **Works offline** after first load (service worker caches the app shell;
  each language's pre-generated voice file is cached after its first use).
  No web fonts and no trackers. The only network request the app itself
  makes is fetching that voice file from this repo via jsDelivr — it sends
  no phrase, symptom, or patient data, and falls back to device speech
  synthesis if the fetch fails.
- **Smart alternatives to deliberate omissions**: type-and-show in the
  patient's own words (shown exactly as typed, labeled not
  machine-translated) plus a phrase-builder preview of reviewed fragments;
  a red-flag card that asks staff to assess urgently without diagnosing;
  an interpreter request card naming the patient's language and a locally
  stored interpreter/family phone number with a tap-to-call link; address /
  hotel big display; export/import of the allergy-medicine-condition
  profile as a user-controlled JSON file; a copyable handoff link carrying
  the card text in the URL fragment (with a privacy warning — no QR
  encoder shipped, see Limitations); text-first deaf mode (speech buttons
  become show-text, visual flash), a letter board for spelling names and
  medicines, and an inline-SVG picture board; community language-pack
  import validated for full phrase parity and labeled unreviewed; and an
  emergency-number helper for 22 countries that shows the number and
  requires confirmation before revealing a call link.
- **Whole-journey coverage** (intent audit): who the card is for
  (me / child / parent / spouse), pain quality (sharp, burning, pressure…),
  chronic-condition quick-picks, child & caregiver phrases (including
  dementia), deaf / hard-of-hearing / low-vision phrases, consent and
  refusal phrases ("I need an interpreter before I consent"), pregnancy
  and mental-health-crisis phrases, cost / transport / dietary / prayer
  practical phrases, dental / eye / vaccination / private-matter phrases,
  stroke / seizure / self-harm emergency chips, temperature and
  appointment date-time big display, browser-language auto-detection on
  first visit, the three-step welcome panel, a red emergency strip on the
  first screen, collapsible situation groups so the page stays scannable
  under stress, slow speech, Web Share summary, and a two-tap-confirm
  "Erase everything on this phone" for shared phones.

## Run locally

No build step. Either open `index.html` directly, or serve the folder:

```bash
cd bridgewords
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy on AWS Amplify Hosting (free tier)

1. Push this folder to a GitHub repository (or zip it for manual deploy).
2. In the AWS Console, open **AWS Amplify → Create new app → Host web app**.
3. Connect the repository (or choose **Deploy without Git provider** and
   upload `bridgewords-deploy-v2.zip`, which contains 8 files at the zip
   root: index.html, styles.css, app.js, sw.js, manifest.webmanifest,
   icon.svg, amplify.jsonc and package.json).
   No build settings are needed — the app root is this folder.
4. Deploy. You get a public `https://<branch>.<app-id>.amplifyapp.com` URL
   with HTTPS, which also enables the service worker and speech features.

Because there is no backend, there is nothing to secure, scale, or pay for
beyond static hosting.

## Architecture

```
index.html   Page structure and accessible landmarks
styles.css   Responsive layout, large-print card, print stylesheet
app.js       Phrase dictionaries (en/zh/es/ar/fr/vi), state, rendering,
             built-in pre-generated voice sprites (Piper, CC0/CC BY voices, see audio/CREDITS.md) with device speech synthesis fallback, localStorage notes; sprites load from the repo via jsDelivr CDN and cache offline — zero runtime dependencies
sw.js        Service worker: stale-while-revalidate app shell for offline use
icon.svg     Installable PWA icon
manifest.webmanifest  Installable PWA metadata
bridgewords.html  Single self-contained file build (USB / AirDrop / file://)
clinic-kit/poster.html  A4 waiting-room poster pointing patients to the app
tools/build.mjs  Rebuilds bridgewords.html + deploy zip + full project zip
```

All translations are pre-written, reviewed phrases — not machine translation
at runtime. That is a deliberate safety choice: in a medical setting, a
fixed, correct phrase beats a fluent-sounding wrong one, and it means the
app works in a basement ER with no signal.

## Privacy design

- **No accounts, no analytics, no third-party requests.** The page makes
  zero network calls after load.
- Allergy and medication notes are stored only in the browser's
  `localStorage` on the patient's own device and are rendered only into
  the card on screen. A two-tap-confirm erase button removes them.
- Nothing is logged server-side because there is no server side.
- The card shows the patient exactly what staff will read, in the patient's
  own language — no hidden data, no surprises.

## Cost estimate

| Item | Cost |
| --- | --- |
| AWS Amplify Hosting (free tier: 1,000 build minutes, 5 GB stored, 15 GB served/month) | **$0** for this app (~387 KiB total) |
| Backend / database / APIs | $0 — none |
| Domain (optional) | ~$12/year if a custom domain is wanted |
| **Total to run** | **$0/month** at hackathon and community-clinic scale |

Even beyond the free tier, a ~387 KiB static app costs cents per month.

## Limitations & roadmap

- Six reviewed languages ship today. Community clinics can import a JSON
  language pack (template downloadable in-app); import is rejected unless
  every phrase and placeholder matches the English reference, and imported
  packs are labeled **unreviewed** until a human checks them. No
  machine-translated language is shipped.
- Phrase set covers triage communication, not full consultations — it
  complements, never replaces, professional interpreters.
- No QR handoff: a correct, tested QR encoder would add significant code,
  and a QR would put health text in front of any camera. The copyable
  handoff link (card text in the URL fragment, never sent to a server) and
  fullscreen big-text mode cover the same need with explicit sharing.
- Roadmap: more reviewed languages (e.g. Ukrainian, Haitian Creole,
  Pashto) contributed as language packs.

## Plain language & low cognitive load

Patient-facing labels use everyday words ("medicines", "going home",
"front desk", "a person to translate", "show to ambulance crew") instead
of professional terms (medication, discharge, registration, interpreter
as a label, handover). Staff-facing sentences keep precise terms where
safety needs them (drug names, "interpreter" in the request sentence).
Advanced tools (visit journey, extra tools, usage counters, number pad,
profile file, saved cards) start folded shut, so the first screen asks
one question: tap how you feel, then show the card. Tests ban a jargon
list in patient strings, cap sentence length, and budget visible panels.

## Disclaimer

BridgeWords helps people communicate. It does not diagnose, triage, or
replace an interpreter or medical advice. In an emergency, call your local
emergency number.

## Tests & demo materials

```bash
node tests/run-tests.mjs   # 119 tests: doctor-patient correspondence matrix (every staff question has a tappable answer that syncs the summary), staff quick-look/Q&A/kiosk, elderly/low-literacy paths,
                           # plain-language
                           # jargon ban, fold budget,
                           # phrase parity, answer board, quick-picks, scenarios,
                           # sunlight/offline/wallet hooks, fuzz, favorites,
                           # voice picking, contrast, performance budget, no external URLs
```

`demo/narration.txt` + `demo/captions.srt` are the current 2:45, 6-scene
video text, re-recorded 2026-12-16 so audio, captions and images match
the current app (78 phrases / 13 groups, 31 staff questions, elderly
first screen, handover lock, staff quick-look, single-file version,
clinic poster). `demo/DEMO_SCRIPT.md` is the superseded earlier shot
list. The PNGs in `demo/` are illustrative mocks of the current UI,
labeled as mocks on the image — not browser captures. Replace them with
real captures of the deployed site when a browser is available.

## License

MIT — see [LICENSE](LICENSE). BridgeWords is open source under the MIT
License (an OSI-approved license), so community clinics can adopt, adapt,
and self-host it freely.
