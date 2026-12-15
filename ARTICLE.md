# BridgeWords: The Clinic Card That Speaks When You Can't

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

BridgeWords is a single-page web app with no account, no backend, and no
network calls. A patient picks their language and the clinic's language
(six languages today — English, Simplified Chinese, Spanish, Arabic,
French, and Vietnamese — in any pairing, with automated tests guaranteeing
every language carries every phrase),
then taps large icon tiles for their symptom (24 of them, from chest pain
to a rash), taps where it hurts on a body diagram, slides a pain scale
from 0 to 10, says when it started, and taps what they need — a doctor,
water, the toilet, an interpreter, a wheelchair, help with insurance
paperwork. For the worst moments there is a row of red emergency phrases —
"Call an ambulance, please!", "I cannot breathe!" — one tap and the phone
becomes a fullscreen card. Cards can be saved as favorites on the device
for the next visit, and the last card is restored on reload, because
chronic patients return to the same desk again and again. Instantly, the
app renders a large-print bilingual card: the clinic's language big on top
for staff, and the patient's own language below, so the patient can verify
exactly what is being said about them. A speak button reads the card aloud
using the device's speech synthesis. Allergy and medication notes can be
saved for repeat visits, and the card can be printed, including a wallet-sized
version for a phone case. A fullscreen "show to staff" mode keeps the screen awake
while staff read, a text summary copies in one tap for intake forms, and a
large-text toggle plus screen-reader announcements keep the app usable
under stress, with low vision, or with one hand.

Then the conversation goes the other way: staff flip to clinic view and tap
questions — "Where does it hurt?", "When did it start?", "Are you allergic
to any medicine?", "Are you taking blood thinners?", "Do you have insurance
or an ID card?" — twenty-one in all, shown and spoken in the patient's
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
because batteries die, the app prints an 86 mm wallet card with emergency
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
browser language on first visit, explains itself in one banner, puts a red
emergency strip on the first screen, and can erase itself from a shared
phone in one tap.

## The aha moment

The obvious first design is a translation API. It fails completely in the
exact conditions this app is designed for: no signal in a hospital
basement, a dead data plan, a privacy policy nobody in pain will read, and
— worst of all — fluent machine translations that can be subtly wrong
about symptoms.

The aha moment was realizing the phrase set is *small*. Triage
communication is a bounded set of sentences. A bounded set can be
translated once, carefully, reviewed, and shipped inside the app. No API, no latency, no
hallucinated medical advice, no data leaving the device. The constraint that
looked like a limitation — a fixed phrasebook — turned out to be the safety
feature. In a medical setting, a correct canned sentence beats a creative
one, every time.

That decision cascaded into everything else. With no API, there is no
backend. With no backend, there is nothing to breach, and allergy notes can
live only in the phone's local storage, erasable with a two-tap confirm. With a ~233 KB
static site, hosting is free, the app works offline after first load, and a
community clinic can deploy its own copy in minutes.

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
language a single reviewed file, and I'd love community clinics to own their
own phrase sets.

## Smarter alternatives instead of unsafe features

Every deliberate omission got a safer alternative rather than a shrug.
Instead of machine translation, patients can type in their own language
and show it huge, exactly as typed and labeled untranslated, while a
phrase builder composes reviewed fragments. Instead of triage advice, a
red-flag card asks staff to assess urgently. Instead of booking
interpreters, the app shows a request card naming the patient's language
and keeps an interpreter's phone number on-device. Instead of accounts
and records, the profile exports to a JSON file the patient controls.
Instead of a QR code full of health text, a handoff link carries the card
in its fragment with a privacy warning. For deaf patients, speech buttons
become show-text buttons with a visual flash, a letter board spells names
and medicines, and an SVG picture board covers core needs. New languages
arrive as community packs that must pass full parity validation and stay
labeled unreviewed. And emergency numbers for 22 countries sit behind a
confirm step: the app shows the number, the human decides to call.

## What it costs to run

Essentially nothing. The whole app is about 233 KB of HTML, CSS, and
JavaScript with zero dependencies, no web fonts, and no API calls. On AWS
Amplify Hosting's free tier — 5 GB stored and 15 GB served per month — it
costs $0, and even at a hundred times hackathon traffic it would cost cents.
There is no database to run, no server to patch, and no per-request AI bill.
The only optional cost is a custom domain, around $12 a year.

That economics matters for the mission. The clinics that need BridgeWords
most — community health centers, refugee resettlement programs, rural
hospitals — are exactly the ones that cannot adopt tools with per-seat
pricing or compliance reviews for a new data processor. A free, offline,
no-data-collected web page slips past every one of those barriers.

## Closing

Nobody should have to mime "chest pain" at 2 a.m. BridgeWords won't replace
interpreters, and it doesn't try to. It just makes sure that in the first
five minutes, before help in your language arrives, you can still be
understood — clearly, privately, and for free.
