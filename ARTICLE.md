# BridgeWords helps patients show what they need at the clinic

[Live app](https://bridgewords.amplify.app/) ·
[GitHub](https://github.com/xxnbyy63-cyber/bridgewords) ·
[Published demonstration](https://www.youtube.com/watch?v=nkeLggJpQwM)

Prepared for AWS Amplify Your Ideas, Social Good. This article describes v72.
The linked video shows an earlier interface. A current walkthrough is available
in [the demo script](demo/DEMO_SCRIPT.md).

## Beginning the conversation

A patient at a reception desk may know exactly what they want to say and still
be unable to explain it in the language spoken by staff. They may be tired,
worried, using one hand or helping a family member. BridgeWords gives them
prepared words they can choose and show.

The project focuses on the immediate conversation. It provides visible choices
that both people can check. A qualified interpreter is still needed for important
medical decisions. Professional clinical language review remains pending for the
six built-in languages. The app does not diagnose conditions or recommend treatment.

## From a symptom to a card

The patient chooses their language and the language spoken by staff. English,
Simplified Chinese, Spanish, Arabic, French and Vietnamese can be paired.
They select symptoms and optionally add body area, duration, pain score and needs.
Pain begins unset so an untouched control cannot accidentally report zero.

The card places the staff language in large print, with the patient's language
available for checking. Showing it does not start audio. The patient can choose
Read, pause, resume or stop. Playback status stays in the existing footer so the
message remains visible.

A prominent emergency strip opens a request immediately. Repeating the same
request opens it again, and one undo restores the preceding card. Showing an
ambulance request does not place a phone call. An interpreter request helps the
patient ask for language assistance.

## Two-way communication

Staff choose prepared questions in the patient's language. The patient selects an
answer and both people review what was recorded. Markers distinguish asked
questions and recorded answers. Suggested questions skip those already asked.

Questions marked private stay silent until the patient chooses to play them.
Words-only mode retains the question and answer controls. Communication help
stays separate from the medical answer. Asking for repetition or an interpreter
must not become a yes or no response.

Back moves through answer review, the question picker and the enlarged card while
preserving answers. At the end, choosing new symptoms for the same person retains
their health details. Changing patient names the information and saved cards
that will be cleared and requires confirmation.

## Improving the awkward moments

Recent work began with phone reports about hidden controls, confusing playback
panels and old cached pages. A reload now presents an inline choice to continue
the previous card or start again. It appears in both views before accepting new
patient details. Temporary emergency and interpreter cards leave the held card
available. Enlarged text can scroll with the page.

Typed words needed clearer boundaries too. Editing a previously shown message
creates an explicitly labeled unsaved draft. Showing those words commits it.
The footer identifies when it will show the original card. It no longer implies
that an uncommitted draft has been saved.

Playback uses the ordinary and enlarged-card footers. A successful reading
requires no separate confirmation. A deliberate sound test can still ask whether
the sample was heard. Each change removes an unnecessary decision from the visit.

## Preparing for offline use

BridgeWords is a static application hosted on AWS Amplify Gen 3. App files and
recordings are served from the same site. There is no application account,
patient database or runtime translation API. Typed words retain their original
wording.

Offline use requires preparation. While connected, the user downloads and previews
recordings for the two selected languages. File size and SHA-256 checks confirm
that downloads match the release. The browser must retain the app shell too.
Storage eviction or clearing browser data can remove those files.

The six current voice files total about 23.6 MiB. Mandarin uses checked phonemes
and onset/ending guards. A portable document of about 9.1 MiB embeds 167–168 core
clips per language and can travel by USB or AirDrop. Other phrases and variable
details may require a matching device voice. Software checks do not establish
pronunciation on an actual phone.

## Specific privacy boundaries

Cards and saved notes stay in browser storage during normal use. Routine page
and recording requests do not include their text, although hosting can log file
requests. Copying, sharing, printing and exporting create copies recipients can
keep. Device speech may depend on the platform service.

Shared-device mode avoids persisting patient cards and clears an idle session
after three minutes, including a check after a suspended browser resumes.
Next patient clears it immediately. A privacy shield hides the card. These
controls do not secure the rest of the phone.

## Building and checking v72

The AWS Amplify skill was used to inspect the existing project, verify credentials
and deploy prebuilt files to the production app. Deployment 9okwttqcmq succeeded.
Production checks matched app-shell hashes, the manifest and all six MP3 hashes
and verified byte-range responses.
[Toolkit evidence](AGENT-TOOLKIT-PROOF.md) preserves the original installation
screenshots and distinguishes their historical date from current deployment use.

The candidate passed 170 main checks alongside consistency, speech, audio coverage
and deployment fixtures. Thirteen focused usability cases passed across Chromium,
Firefox and WebKit, including targeted reruns. A production browser check confirmed
card recovery and the inline playback footer using isolated fictional details.
These checks do not establish clinical outcomes or physical-device behavior.

## Further validation

Next steps are professional wording review and listening and control checks on
intended phones. The project makes no patient-adoption or clinical-outcome claims.
The live app, reproducible source and remaining limits are available so reviewers
can try the conversation themselves.
