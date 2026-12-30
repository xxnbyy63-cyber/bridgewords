# Language and voice review status

Status for v72. Professional review remains pending for all six languages. The phrase review notes are in [VOICE_REVIEW.md](docs/review/VOICE_REVIEW.md).

BridgeWords supports communication between patients and clinic staff. It is
not a translation service, interpreter, diagnostic tool, or source of medical
advice. The six language dictionaries contain pre-written phrases. No
completed professional clinical language review is documented for any of the
built-in languages in this repository. Phrase-parity and playback tests check
software behavior. They do not establish that wording is natural, culturally
appropriate, or clinically accurate.

## Built-in language review

| Language | Code | Professional clinical language review | Reviewer, region, date |
| --- | --- | --- | --- |
| English | `en` | Pending | Not recorded |
| Simplified Chinese | `zh` | Pending | Not recorded |
| Spanish | `es` | Pending | Not recorded |
| Arabic | `ar` | Pending | Not recorded |
| French | `fr` | Pending | Not recorded |
| Vietnamese | `vi` | Pending | Not recorded |

Each language needs review by a fluent language professional and a clinician
or qualified medical interpreter familiar with the intended care setting.
The review should cover meaning, reading level, regional wording, respectful
forms of address, right-to-left display where relevant, and high-risk phrases
for symptoms, allergies, medicines, consent, pregnancy, and emergencies.
Record the reviewer, qualifications, locale or dialect, date, and resolved
issues here when a review is completed. Until then, staff should use a
qualified interpreter for important medical decisions and consent.

## Recorded speech

The [audio manifest](audio/manifest.json) maps **3,091 phrase mappings**
to six Piper voice files. A mapping can reuse an audio clip when its wording
matches. The portable file embeds the core set shown below.

| Language | Phrase mappings | Portable core clips |
| --- | ---: | ---: |
| English | 518 | 168 |
| Simplified Chinese | 520 | 168 |
| Spanish | 513 | 167 |
| Arabic | 515 | 167 |
| French | 515 | 167 |
| Vietnamese | 510 | 167 |

The six hosted MP3 files total **24,714,974 bytes** (about 23.6 MiB).
The portable `bridgewords.html` is about 9.1 MiB. Its core adds clinic
questions, common symptoms, preset allergies, medicines, conditions and
blood groups to the urgent and communication phrases. Other wording can
still require an appropriate device voice, depending on the selected phrase
and platform.

Both editions include the four family relationship statements and the
caregiver versions of seven urgent messages in every built-in language.
Those messages cover urgent help, inability to breathe, impending fainting,
pregnancy with pain, possible stroke, a seizure in progress and possible
self-harm. The ambulance request uses the same wording for both speakers.
Review each relationship statement together with the report that follows
it. The [urgent phrase worksheet](docs/review/LANGUAGE_REVIEW_URGENT.md) records the
wording and outstanding review questions.

Both editions also include recordings for asking someone to repeat, saying
“I do not understand”, asking what the listener understood and requesting
a qualified medical interpreter. These requests are separate from medical
answers and consent. The hosted language files include caregiver discharge
confirmations for medicines, warning signs, follow-up and cost. A caregiver's
confirmation records what the caregiver understood. It cannot establish
the patient's understanding or consent.

For patients and caregivers, the hosted recordings cover all preset symptoms,
individual needs, scenario phrases, pain scores from 0 to 10 and body areas
with each available side selection. Check that each left or right reference
matches the patient's own side.

All recordings are synthetic. File size and SHA-256 checks confirm that
the files match the release. Playback tests can check that a phrase maps
to a recording. Pronunciation, clinical meaning and spoken quality still
need human review. See [audio credits and sources](audio/CREDITS.md).

The hosted recordings for all eight blood groups were replaced in v39
to say the group letters and positive or negative result explicitly.
The written label retains its plus or minus symbol. Both editions
include the caregiver blood group recordings and a spoken label for
family statements. Reviewers should listen to all eight groups in both
roles. Check that the listener can identify the speaker and distinguish
the letters and the positive or negative result in each language.

## Remaining speech limitations

Variable details such as an appointment date and time or a child's age
in months or years may still require a matching device voice.
Typed notes require a matching voice the browser identifies as local.
Device voices can be unavailable offline. The portable edition also needs
a device voice for phrases outside its core set.

The tests verify recorded phrase mappings and simulated playback
behavior across supported browser engines. They do not verify that the
words are clinically accurate or that real-phone playback completes.
Check the full playback on the target phone in both directions, online
and offline. Confirm that the language matches the intended listener and
that the last phrase finishes before any skipped-text message appears.
If audio is incomplete or incorrect, show the full written card and ask
for a qualified interpreter. Verification on the deployed Amplify site
and in Xiaomi's built-in browser on a physical phone is still pending.

## Review record template

Each completed review should record the following details.

- Language, locale, and regional variety
- Reviewer names, language qualifications, and clinical or interpreter role
- Review date and source version or commit
- Phrases that were changed, with reasons and disposition
- Audio pronunciation findings and device or voice tested
- Reviewer sign-off and remaining limitations
