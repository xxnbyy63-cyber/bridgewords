# Built-in voice audio sources and licenses

Fixed phrases are synthesized locally with [Piper](https://github.com/OHF-Voice/piper1-gpl)
using the official [Piper voice collection](https://huggingface.co/rhasspy/piper-voices).
The GPL-3.0 engine and model files are build-time dependencies. They are not distributed
with this application.

| Language | Voice | Dataset license |
|---|---|---|
| en | en_US-hifi_tts_92-medium | CC BY 4.0, Hi-Fi Multi-Speaker English TTS Dataset (NVIDIA), from LibriVox public-domain audiobooks, reader Cori Samuel |
| zh | zh_CN-chaowen-medium | CC0, OHF-Voice voice-datasets |
| es | es_ES-davefx-medium | CC0 |
| ar | ar_JO-clartts-medium | CC BY 4.0, Classical Arabic audiobook, clartts.com |
| fr | fr_FR-siwis-medium | CC BY 4.0, SIWIS French Speech Synthesis Database |
| vi | vi_VN-vais1000-medium | CC BY 4.0, VAIS-1000 Vietnamese corpus |

## Release v44 (v42 base plus item-only list clips)

All recordings are synthetic speech. Pronunciation, translation and clinical accuracy
are awaiting qualified human review. Technical checks do not establish linguistic or
clinical correctness.

Each language ships as one 22050 Hz mono MP3 at 24 kbps. All six files are included
in deployment archives. Builds validate their byte counts and SHA-256 hashes and
require no unpublished CDN assets.

The v30 audio was decoded to PCM and preserved at its original positions. The first five
supplemental WAVs were appended in order, containing seven caregiver urgent phrases,
four communication requests, three updated fixed sentences and four caregiver
teach-back statements, followed by eight replacement blood-type recordings per
language. This adds 108 recordings and replaces 48 across six languages.
Four repeated communication requests retain their former manifest coordinates.

The sixth WAV adds 127 recordings in each language for caregiver reports. These
cover 24 symptoms, six allergy options, six medicines, six conditions, 16 needs,
eight blood types, 11 pain scores and ten body locations with five choices of side
(unspecified, left, right, both or uncertain). The combined six-language release
contains 2,661 indexed clips. A seventh WAV adds the "Family member's words"
speaker announcement in each language. The 1,893 clips indexed in v39 retain their original
coordinates and decoded PCM samples.

The blood-type replacements address letter loss in Chinese and omitted minus
signs in other speech engines. Each written blood type keeps its original lookup
key and plays an explicit group letter or letters followed by a spoken positive
or negative result. All eight phoneme sequences differ within each language.
The original blood-type audio is no longer referenced by the manifest.
Chinese letter names use fixed pinyin sounds ei1, bi1 and ou1, with AB read
letter by letter. This avoids borrowing lexical tones from Chinese homophones.

Caregiver blood-type recordings also say the letters and positive or negative
result, without using the first person. The written and spoken forms are listed
in the release provenance. Review these pairs together, especially Chinese letter
names and Arabic vowel marks. Listen for the pain score and the patient's own
left or right side. The wording of requests to contact family also needs a check
for the intended speaker in each language.

The single-file build embeds 168 core recordings for English and Chinese and 167
for Spanish, Arabic, French and Vietnamese. It includes urgent requests, short
answers, four caregiver identities, four communication requests, all 31 fixed
staff questions, the eight quick symptoms, and preset allergies, medicines,
conditions and blood groups for both patients and caregivers. The full hosted
language packs also include other symptoms, pain, locations and caregiver
teach-back statements. Other text uses a matching device voice when available.

## Regenerating audio

Use Python 3.12, FFmpeg with libmp3lame, the official voice files above and
[audio/BUILD_REQUIREMENTS.txt](BUILD_REQUIREMENTS.txt). The release used FFmpeg 8.0.1.
Chinese uses pypinyin through Piper's Chinese phoneme mapping. Arabic uses Piper's
local diacritizer. No patient data or phrase text is sent to a speech service.

For a fresh full synthesis, run the following commands from the project root.

~~~sh
node tools/phrases.mjs > phrases.json
python tools/generate-audio.py phrases.json voices --version v40
~~~

To reproduce the merge order, keep the v30 manifest and MP3s in an unchanged
base-audio directory. Export and synthesize the additional phrase groups.

~~~sh
node tools/phrases.mjs --supplement caregiver-urgent > urgent.json
node tools/phrases.mjs --supplement communication > communication.json
node tools/phrases.mjs --supplement current-copy > current-copy.json
node tools/phrases.mjs --supplement caregiver-teachback > caregiver-teachback.json
node tools/phrases.mjs --supplement blood-types > blood-types.json
node tools/phrases.mjs --supplement caregiver-clinical > caregiver-clinical.json
node tools/phrases.mjs --supplement caregiver-speaker > caregiver-speaker.json
python tools/generate-audio.py urgent.json voices --supplement urgent-v1 --output urgent
python tools/generate-audio.py communication.json voices --supplement communication-v1 --output communication
python tools/generate-audio.py current-copy.json voices --supplement current-copy-v1 --output current-copy
python tools/generate-audio.py caregiver-teachback.json voices --supplement caregiver-teachback-v1 --output caregiver-teachback
python tools/generate-audio.py blood-types.json voices --supplement blood-types-v1 --output blood-types
python tools/generate-audio.py caregiver-clinical.json voices --supplement caregiver-clinical-v1 --output caregiver-clinical
python tools/generate-audio.py caregiver-speaker.json voices --supplement caregiver-speaker-v1 --output caregiver-speaker
python tools/generate-audio.py phrases.json --append-existing base-audio --additions urgent --additions communication --additions current-copy --additions caregiver-teachback --additions blood-types --additions caregiver-clinical --additions caregiver-speaker --version v40
~~~

Supplemental output retains WAVs and exact sample positions in its manifest.
Append mode uses those sample positions, normalizes lookup keys and preserves the
first recording for duplicate keys unless a replacement is explicitly marked.
Keep the original WAVs for an identical merge
with the same FFmpeg version. Fresh neural synthesis can vary and requires new
timestamps, hashes and listening review. Model checksums and the release's source
recordings are documented in [v44-provenance.json](v44-provenance.json).
