# Built-in voice audio — sources & licenses

Fixed phrases are pre-generated offline with Piper (piper-tts, GPL-3.0,
build-time only; no engine/model code ships with the app) from these
Piper voices (https://huggingface.co/rhasspy/piper-voices):

| Lang | Voice | Dataset license |
|---|---|---|
| en | en_US-hifi_tts_92-medium | CC BY 4.0 — Hi-Fi Multi-Speaker English TTS Dataset (NVIDIA), from LibriVox public-domain audiobooks; reader Cori Samuel |
| zh | zh_CN-chaowen-medium | CC0 (OHF-Voice voice-datasets) |
| es | es_ES-davefx-medium | CC0 (OHF-Voice voice-datasets) |
| ar | ar_JO-clartts-medium | CC BY 4.0 — Classical Arabic audiobook (clartts.com) |
| fr | fr_FR-siwis-medium | CC BY 4.0 — SIWIS French Speech Synthesis Database |
| vi | vi_VN-vais1000-medium | CC BY 4.0 — VAIS-1000 Vietnamese corpus |

Regenerate: `node tools/phrases.mjs > phrases.json` then
`python3 tools/generate-audio.py phrases.json <voices-dir>`
(requires piper-tts with the [zh] extra, and ffmpeg).

Format: one 24 kbps mono MP3 sprite per language (~1.8 MB, ~270 clips),
lazy-loaded only for the language being spoken and cached by the
service worker for offline use. The single-file build embeds only the
core subset (emergency + answers + help, 26 clips/language).
Sentences without a built-in clip (free text, numbers, dates) use the
device's own text-to-speech as fallback.
