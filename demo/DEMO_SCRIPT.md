# BridgeWords — Demo Video Script (SUPERSEDED)

> Superseded by the rendered 2:45, 6-scene video (re-recorded
> 2026-12-16). Current text:
> `narration.txt` + `captions.srt` in this folder. This earlier
> 2:45–3:00 shot list is kept for reference only; its labels
> ("Clinic speaks", "Show to staff (fullscreen)", "More ways",
> "Sunlight mode", "wallet card", "favorite") predate the current UI.

Target length: **2:45–3:00** (trim pauses to stay under 3:00). Record the live Amplify URL in a desktop
browser at 1280×720 or higher, then a phone segment for the fullscreen card.
English narration (subtitles burned in or uploaded as captions).

## Shot list & narration

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00–0:15 | Title card: "BridgeWords — Be understood at the clinic." Then a phone in a waiting-room-style setting. | "Imagine you're sick in a city where you don't speak the language. Your phone battery is low, and the receptionist is waiting. BridgeWords was built for exactly this moment." |
| 0:15–0:35 | Open the live app. Point out: no sign-up, loads instantly. Set "I speak" to Tiếng Việt, "Clinic speaks" to English. | "No account, no download. The patient picks their language — here Vietnamese — and the clinic's language. Six languages ship today, including French, Arabic with right-to-left layout, Spanish, and Simplified Chinese." |
| 0:35–1:05 | First tap the red emergency chip "Tôi không thở được!" — fullscreen card instantly; exit. Then tap "chest pain", tap chest on the body diagram, slide pain to 7, pick "a few hours ago", tap "a doctor" and "an interpreter". Card updates live. | "In an emergency, one red tap shows 'I cannot breathe!' fullscreen. Otherwise they tap how they feel: chest pain, here in the chest, pain level seven, started a few hours ago, and what they need. Every tap updates the card instantly — large print in the clinic's language on top, and the patient's own language below, so they can verify exactly what is being said about them." |
| 1:05–1:25 | Type allergy "penicillin" and medication. Show the privacy note. Toggle airplane mode / offline and keep using the app. | "Allergies and medications are stored only on this device — never uploaded. There is no server to breach. And after first load it works fully offline, in a basement ER with no signal." |
| 1:25–1:45 | Tap "Show to staff (fullscreen)" on the phone; giant card fills the screen. Then "Speak aloud" — let the voice play. | "One tap turns the phone into a fullscreen card staff can read from across the desk, with the screen kept awake. Or the phone speaks the card aloud." |
| 1:45–2:05 | Switch to Clinic view. Tap "Are you taking blood thinners?" — shown and spoken in Vietnamese. Point out "Please tap your answer" and the answer board below. Tap "Tôi không hiểu" (I don't understand) on the answer board; show a phone number on the number pad. | "Communication runs both ways. Staff tap a question; the patient answers from a giant answer board, or shows a number in huge digits." |
| 2:05–2:20 | Quick-pick penicillin + insulin (red warning box); tap My child + burning pain + diabetes; open Hearing/vision/consent group, tap consent phrase; show appointment date big; toggle Sunlight mode; show wallet card. | "Allergies are one tap, not typing under stress. Cards can be for your child or parent, with pain quality and chronic conditions. Consent, pregnancy, crisis, cost, and private-matter phrases cover the whole visit — and the follow-up date shows in huge print." |
| 2:20–2:35 | Open More ways: type a sentence in Vietnamese and show it huge; tap urgent-assessment; spell METFORMIN on the letter board; tap picture-board water; pick a country and confirm to reveal the emergency number (do not call). | "What we refused to build got safer alternatives: type-and-show instead of machine translation, an urgent-assessment request instead of triage advice, and emergency numbers behind a confirm step — the app never dials by itself." |
| 2:35–2:50 | Show "Copy text summary" pasted into a notes app; show print preview of the emergency card; save the card as a favorite and reload to show the continue-previous-card prompt; show the impact counter. | "The summary copies as plain text for intake forms, the emergency card prints on one page, favorite cards stay on the device, and the last card is only continued after an explicit tap, and a local counter shows how often cards were shared — nothing leaves the phone." |
| 2:50–3:00 | Back to title card with the live URL and GitHub repo. | "BridgeWords is a static app on AWS Amplify's free tier — zero dollars a month to run, so any community clinic can adopt it. BridgeWords was built for the AWS Amplify Your Ideas Competition. Because in the first five minutes, before help in your language arrives, you should still be understood." |

## Recording checklist

- [ ] Use the deployed Amplify URL (judges must see it live).
- [ ] Pre-set languages to Vietnamese → English to show a non-English start.
- [ ] Clear allergy/medication notes before recording; type demo values live.
- [ ] Enable Do Not Disturb; hide bookmarks bar and personal tabs.
- [ ] Test speech synthesis volume before the take.
- [ ] Keep total runtime under 3:00; export 1080p MP4.
- [ ] Upload publicly (YouTube unlisted/public per hackathon rules) and
      verify the link in a private window.

## Screenshots

`screenshot-1-builder.png` (elderly first screen: big language buttons
+ 8 symptoms), `screenshot-2-card.png` (bilingual card + handover lock),
`screenshot-3-staff-fullscreen.png` (staff quick-look + 31 grouped
questions) are illustrative mocks of the CURRENT UI, labeled as mocks
on the image — not browser captures. Replace them with real captures
of the deployed site when a browser is available, keeping the order.


## Elderly / low-literacy shot notes (latest UI)

Open on the welcome panel: "Free. No sign-up. Nothing is sent." plus
the three icon steps. Tap a big native-name language button, tap
**Big words + big buttons**, choose one of the eight common symptoms,
then use the bottom Undo / Speak / Show bar. Finish with **Give phone
to staff**: bilingual answer buttons and listen-again speech stay on
screen, and only a long press exits.
