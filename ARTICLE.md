# BridgeWords: The Clinic Card That Speaks When You Can't

**Live app:** https://bridgewords.amplify.app/
**GitHub:** https://github.com/xxnbyy63-cyber/bridgewords
**Category:** #social-good
**Demo video:** https://www.youtube.com/watch?v=nkeLggJpQwM


## The problem

Imagine arriving at an emergency department at 2 a.m. with chest pain, in a
city where you don't speak the language. Your phone battery is at 4%. The
translation app wants you to create an account, accept a privacy policy, and
upload your voice to a server somewhere — while a triage nurse waits, asking
questions you cannot understand, about allergies you cannot name.

This scene plays out millions of times a year: for migrants, refugees,
tourists, international students, and elderly patients who moved to live with
their children. Language barriers in healthcare are not an inconvenience;
studies consistently link them to misdiagnosis, longer stays, and patients
leaving without understanding their treatment. Professional interpreters are
the gold standard, but they are not always available at 2 a.m., and the first
five minutes of triage — *where does it hurt, how bad is it, are you allergic
to anything* — often happen before one arrives.

BridgeWords is built for those first five minutes.

## What I built

BridgeWords is a single-page web app with no account and no backend. Card
text and patient notes are never sent anywhere; the only downloads are the
app's own files and, per selected language, its recorded-voice file. A patient picks their language and the clinic's language
(six languages today — English, Simplified Chinese, Spanish, Arabic,
French, and Vietnamese — in any pairing, with automated tests guaranteeing
every language carries every phrase),
then taps large icon tiles for their symptom (24 of them, from chest pain
to a rash), taps where it hurts on a body diagram, slides a pain scale
from 0 to 10, says when it started, and taps what they need — a doctor,
water, the toilet, an interpreter, a wheelchair, help with insurance
paperwork. For the worst moments there is a row of red emergency phrases —
"Call an ambulance, please!", "I cannot breathe!" — one tap and the phone
becomes a fullscreen card. Cards can be saved on the device
for the next visit, and on reload the app asks before continuing the last
card — never silently applying one patient's card to the next — because
chronic patients return to the same desk again and again. Instantly, the
app renders a large-print bilingual card: the clinic's language big on top
for staff, and the patient's own language below, so the patient can verify
exactly what is being said about them. A speak button reads the card aloud
using pre-generated recorded phrases in all six languages, with device speech only as a fallback. Allergy and medication notes can be
saved for repeat visits, and the card can be printed, including a small paper
version for a phone case. A big-words "show to staff" mode keeps the screen awake
while staff read, a text summary copies in one tap for intake forms, and a
large-text toggle plus screen-reader announcements keep the app usable
under stress, with low vision, or with one hand.

Then the conversation goes the other way: staff flip to clinic view and tap
questions — "Where does it hurt?", "When did it start?", "Are you allergic
to any medicine?", "Are you taking blood thinners?", "Do you have insurance
or an ID card?" — thirty-one in all, shown and spoken in the patient's
language, with a follow-up-visit phrase for the way out.

Real visits do not end at triage, so BridgeWords now covers the whole arc.
When staff ask a yes/no question, the patient taps a giant answer board —
Yes, No, I don't know, I don't understand, please write it down, please
speak slowly — and the answer fills the screen. A number pad shows phone
numbers and room numbers in huge digits. At the pharmacy counter there are
phrases for refills, dosing frequency, side effects, and cheaper generics;
at discharge, phrases for when to return, how to take medicine at home,
the follow-up appointment, and which warning signs mean come back now; at
registration, honest phrases for having no insurance and needing help with
the form. Allergies and medicines can be quick-picked from icons —
penicillin, peanuts, latex, insulin, blood thinners — instead of typed
under stress, and they appear in a red warning box staff cannot miss. For
bright sunlight, low vision, and one free hand there is a high-contrast
sunlight mode, a reduce-motion toggle, and a sticky Show-card button. And
because batteries die, the app prints an 86 mm small paper card with emergency
phrases in both languages and the patient's allergy notes, to carry in a
phone case.

An intent audit against real journeys widened the phrasebook further:
a parent whose child is breathing fast, a daughter speaking for a father
with dementia, a deaf patient who needs everything written down, a patient
who must say "I need an interpreter before I consent" — or "I do not
consent" — a woman in labor, someone who feels unsafe and might hurt
themselves, a tourist asking what this will cost. Who the card is for,
what the pain feels like, chronic conditions, a temperature, and the
follow-up appointment date all show in large print. The app detects the
browser language on first visit, explains itself in three steps, puts a red
emergency strip on the first screen, and can erase itself from a shared
phone with a two-tap confirm.

## The aha moment

The obvious first design is a translation API. It fails completely in the
exact conditions this app is designed for: no signal in a hospital
basement, a dead data plan, a privacy policy nobody in pain will read, and
— worst of all — fluent machine translations that can be subtly wrong
about symptoms.

The aha moment was realizing the phrase set is *small*. Triage
communication is a bounded set of sentences. A bounded set can be
translated once, carefully, and shipped with the app. No translation API, no hallucinated medical advice, and no card text leaving the device; hosted recordings are fetched as language files only. One honest limit: professional clinical language review of all six built-in languages is still pending (recorded in `LANGUAGE_REVIEW.md` in the repository), so "fixed" does not yet mean "professionally reviewed" — phrase-parity tests check that every language carries every phrase, not that the wording is clinically perfect, and important medical decisions still need a qualified interpreter. The constraint that
looked like a limitation — a fixed phrasebook — turned out to be the safety
feature. In a medical setting, a correct canned sentence beats a creative
one, every time.

That decision cascaded into everything else. With no API, there is no
backend. With no backend, there is nothing to breach, and allergy notes can
live only in the phone's local storage, erasable with a two-tap confirm. With a static site and about 20.5 MiB of hosted recordings, hosting is free. Offline use is real but not magic: the hosted app first caches its text shell, and the patient downloads the recordings for the two selected languages in Settings (each file fetched from the same site only (no third-party CDN) and checked by size and SHA-256); after that download it works offline, and a community clinic can deploy its own copy in minutes.

## A tip that helped

Design for the worst five minutes of someone's year. That meant tap targets
big enough for shaking hands, icons paired with every word, one decision per
screen section, and a default state that already says "Please help me. I
need medical care." before the patient touches anything. It also meant
testing with the phone in airplane mode, at arm's length, in bright light —
the card has to be readable by a nurse standing across a desk. The deployment side is
equally boring in the best way: Amplify Hosting serves the static app
over HTTPS with a public URL, which is exactly what the service worker
and speech features need to light up.

## What I'd do differently

I would involve bilingual clinicians earlier. My phrase translations are
careful, and the list now includes the questions a triage nurse reaches for
— blood thinners, insurance or ID, when it started, whether it is getting
worse — but a clinician in the room would still spot gaps I cannot, and
would tell me which phrases patients actually point at when they are
frightened. I would also test speech synthesis on the cheapest Android
phones I could find: when a device has no voice for a language, BridgeWords
now says so honestly and points back to the card, but I learned that
fallback by reasoning, not by holding the phone.
I would also add languages based on local need rather than global speaker
counts: a clinic in one city needs Pashto and Ukrainian; another needs
Haitian Creole and Portuguese. The dictionary structure makes each new
language a bounded piece of work — a full phrase dictionary that must pass parity validation, plus its recordings — and I'd love community clinics to own their own phrase sets. Until a fluent language professional and a clinician or qualified medical interpreter have checked a language, it stays honestly labeled unreviewed; that professional review is still pending for all six built-in languages today.

## Smarter alternatives instead of unsafe features

Every deliberate omission got a safer alternative rather than a shrug.
Instead of machine translation, patients can type in their own language
and show it huge, exactly as typed and labeled untranslated, while a
phrase builder composes fixed fragments (professional review pending, as noted above). Instead of triage advice, a
red-flag card asks staff to assess urgently. Instead of booking
interpreters, the app shows a request card naming the patient's language
and keeps an interpreter's phone number on-device. Instead of accounts
and records, the profile exports to a JSON file the patient controls.
Instead of a QR code full of health text, a handoff link carries the card
in its fragment with a privacy warning. For deaf patients, speech buttons
become show-text buttons with a visual flash, a letter board spells names
and medicines, and an SVG picture board covers core needs. New languages
arrive as community packs that must pass full parity validation and stay
labeled unreviewed. And 22 emergency-number entries — some covering several countries or a whole region, such as United States / Canada, United Kingdom / Ireland, and most of Europe — sit behind a confirm step: the app shows the number, the human decides to call.

## What it costs to run

Essentially nothing. The app code is static HTML, CSS, and JavaScript with no runtime dependencies or web fonts; the six hosted recording files total about 20.5 MiB and are downloaded per language. On AWS
Amplify Hosting's free tier — 5 GB stored and 15 GB served per month — it
costs $0, and even at a hundred times hackathon traffic it would cost cents.
There is no database to run, no server to patch, and no per-request AI bill.
The only optional cost is a custom domain, around $12 a year.

That economics matters for the mission. The clinics that need BridgeWords
most — community health centers, refugee resettlement programs, rural
hospitals — are exactly the ones that cannot adopt tools with per-seat
pricing or compliance reviews for a new data processor. A free web page that collects no patient data and works offline once the needed language recordings are downloaded slips past every one of those barriers.

## Closing

Nobody should have to mime "chest pain" at 2 a.m. BridgeWords won't replace
interpreters, and it doesn't try to. It just makes sure that in the first
five minutes, before help in your language arrives, you can still be
understood — clearly, privately, and for free.

## A note on the AWS Agent Toolkit

I installed the AWS Agent Toolkit's Amplify skill on my own machine
(`npx skills add aws/agent-toolkit-for-aws/skills --skill aws-amplify`,
verified with `npx skills list`) and used it in my coding agent for the
v43 production update: it checked the v43 package and Amplify Gen 3
configuration, ran the build and local pre-deployment checks (version
marker v43, manifest-matched v42 recordings, all hashes matching),
uploaded to production — deployment `c0oboa7mmc` SUCCEEDED, site 200 —
and ran final live checks. The underlying checks are the ones that
matter for this app: a plain static site with `index.html` at the root,
relative asset paths, no API keys or secrets in the browser code, and
per-language recordings fetched from the same site only and cached for
offline use after download. Install and use screenshots plus the full
record are in `AGENT-TOOLKIT-PROOF.md` and `proof/` in the submission
materials. One honest platform limit: the live response does not carry
the `X-Frame-Options` and `Referrer-Policy` headers from
`customHttp.yml`, because the current Amplify experience does not apply
`customHttp.yml` and a plain static site cannot set custom response
headers there (https://docs.aws.amazon.com/amplify/latest/userguide/custom-headers.html). The file stays in the repo for hosts that do
support it; the headers are not claimed as live.


## Built for real people, whole visits

The latest round started from personas, not features: an elderly immigrant alone with a tremor, a parent with a feverish infant at 2 a.m., a person in labor, a refugee afraid that registration data will be shared, a patient who is not safe at home. Each got phrases and flows: child age and weight on the card, contraction timing and birth-partner requests, "will this information be shared?", "please talk to me alone, without my companion", hearing-aid and falls phrases, dementia wandering warnings. The visit itself is covered end to end — prepare the card at the hotel, hand over one screen to the ambulance crew, survive imaging and blood tests, dispute a bill line by line, join a telehealth visit, and leave only after an understanding checklist confirms the medicine, warning signs, follow-up, and cost were understood. A privacy shield hides sensitive screens instantly, and one-hand mode enlarges every target. All of it keeps card data on the device, uses fixed phrases, works offline after the selected languages' recordings are downloaded, and is free to run.


## Designed for the hardest first ten seconds

The newest iteration simulated a 75-year-old with poor vision, a tremor,
slow reading, and little smartphone experience. That audit found real
friction: symptoms hidden inside a fold, language choice behind
dropdowns, small grey hints, and no safe way to hand the phone over.
Now the first screen says "Free. No sign-up. Nothing is sent." — meaning no card text or patient notes are sent; the app's own files and the selected languages' recording files are still downloaded — and shows
three steps with icons. Languages are big buttons in their own names
with greetings. Eight common symptoms come first; the rest fold away.
One tap turns on big words and big buttons. A tremor double-tap on the
same tile is ignored, Undo and Start again are always within reach, and
the bottom bar keeps Speak and Show card under one thumb. "Give phone
to staff" locks the screen to the card, bilingual answer buttons, and
listen-again speech; leaving needs a long press, so staff cannot wander
and the patient stays in control.


## The staff side of the desk

A triage nurse has thirty seconds and a queue, so the staff view now opens with a quick-look summary in the order staff actually read: main problem, when it started, pain, then allergies, medicines and illnesses — with the time the card was made and flags for blood-thinning medicine and pregnancy. Crucially, "no known allergies" (the patient said none) is never shown the same way as "not asked yet": an empty box used to look like a safe answer, and it is not. Questions are grouped the way a visit flows — first questions, health history, safety checks (cough/rash/recent travel, falls, thoughts of self-harm, living alone), papers and next steps — searchable in either language, with the five most-used questions and the just-asked ones one tap away. When the patient taps an answer or a pain number, it lands in a Q&A log that copies, with the summary, straight into the notes. And because departments share devices, "next patient" clears everything except the staff language, while shared-device mode clears itself after three quiet minutes. The staff view also says plainly what this is: fixed sentences, not machine translation, with professional language review still pending — and that big decisions still need a person to translate.

## Any device, even with no internet at all

The layout adapts from a small phone to a tablet to a clinic desktop,
with touch targets that stay large at every size. And because some
clinics have no usable internet, BridgeWords also ships as one single
HTML file (`bridgewords.html`) that travels by USB or AirDrop and runs
by double-click, plus a printable A4 waiting-room poster
(`clinic-kit/poster.html`) that points patients to the address in all
six languages. An automated test suite (unit, clinical-consistency, speech-resilience, audio-coverage, deployment and browser suites) guards the whole thing: phrase parity
across languages, a doctor–patient correspondence matrix (every one of
the 31 staff questions has a tappable answer that syncs the summary),
the elderly and low-literacy paths, the handover lock, plain-language
rules for patient-facing text, and reproducible builds of the
single-file, deploy and full-project packages.


## v40: recorded voice that does not depend on the phone

Real-device testing exposed a failure the lab had missed: a phone with no
voice pack for the clinic's language stayed silent. v40 therefore ships
pre-generated recordings for the fixed phrasebook in all six languages.
The hosted site serves each language file from the same origin only
(no third-party CDN), checks size and SHA-256 before marking a download ready, and lets
patients download both selected languages in Settings for offline use.
Playback has pause, resume and stop; private staff questions stay silent
until the patient chooses to play them. The portable single file (about
7.8 MB) embeds 145–146 core recordings per language. v40 was deployed to
the production Amplify site on 2026-12-19 and verified for file integrity,
Range responses and Chromium mobile playback in all six languages; a
physical Xiaomi-browser check remains honestly listed as pending.

## v41: startup that survives a mixed cache

A later desktop session exposed another real-world failure: HTML cached by
an older service worker could load a newer application whose controls it did
not contain, leaving parts of the interface inert. v41 checks that the page
and runtime belong to the same release before wiring controls, performs at
most one bounded update reload while preserving path, query and fragment, and
otherwise shows an accessible recovery page instead of a half-working screen.
The v42 recordings re-record gender-slash phrases and new wording on the v40 base. v41 was deployed to the production
Amplify site on 2026-12-19; public file-integrity, six-language audio Range
and isolated Chrome desktop mouse checks passed. The affected user profile's
exact cache state, physical Xiaomi/iPhone behavior and professional clinical
and language review remain honestly listed as pending.

## v42–v45: the submission version

v43 was deployed to production on 2026-12-19 using the installed
`aws-amplify` skill (deployment `c0oboa7mmc` SUCCEEDED), building on the
deployed v41 mixed-cache startup recovery. Then a real phone test found
what automated tests had not: the full-screen card's hide-screen control
was a full-width bar covering the text below it, the tap-to-exit area was
oversized, and list playback repeated the category before every item
("Allergy: penicillin. Allergy: peanuts."), which sounded broken. v44
shrinks the hide control to a small corner button, moves exit into a
compact pill in the control row, and re-records item-only clips so a list
reads once as "Allergy: penicillin, peanuts" — the v44 recording files,
167–168 core recordings per language. That fix exposed a subtler bug on
the phone: when queued clips advance by seeking while audio is still
playing, the phone fires `seeked` but not a fresh `playing` event, so
everything after the first sentence stayed muted. v45 unmutes on three
independent signals (`seeked`, the `play()` promise, and a short position
poll) while keeping the position check that prevents the wrong sentence
from ever sounding, with regression tests that reproduce the phone
behavior first. The automated baseline now includes 23/23
speech-resilience checks plus unit, clinical-consistency,
medical-consistency, audio-coverage and deployment suites, with browser
suites on top. The `customHttp.yml` security headers are not present on
the live response (`X-Frame-Options` / `Referrer-Policy` missing):
verified against the current Amplify docs, which state a static site
without a supported framework cannot set custom response headers and
`customHttp.yml` is not applied in the new experience. This is a platform
limit, not a pending fix. The tests verify software behavior — phrase
parity, playback mapping, offline caching, startup recovery. They do not
substitute for the still-pending professional clinical language review
of the six languages, which remains honestly listed as pending.
