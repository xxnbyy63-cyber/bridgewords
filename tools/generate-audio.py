#!/usr/bin/env python3
"""Pre-generate built-in voice audio for BridgeWords fixed phrases.

One MP3 sprite per language (audio/<lang>-v40.mp3) + audio/manifest.json
mapping normalized sentence -> [start, duration] seconds. The web app
lazy-loads only the language being spoken; the single-file build embeds
only the core subset as base64.

Voices (Piper, https://huggingface.co/rhasspy/piper-voices):
  en en_US-hifi_tts_92-medium  CC BY 4.0 (Hi-Fi TTS / LibriVox)
  zh zh_CN-chaowen-medium      CC0
  es es_ES-davefx-medium       CC0
  ar ar_JO-clartts-medium      CC BY 4.0
  fr fr_FR-siwis-medium        CC BY 4.0
  vi vi_VN-vais1000-medium     CC BY 4.0
Engine: piper-tts (GPL-3.0) run offline at build time only; no model
or engine code ships with the app, only the generated audio.

Usage:
  node tools/phrases.mjs > phrases.json
  python3 tools/generate-audio.py phrases.json <voices-dir> [lang...]
  python3 tools/generate-audio.py phrases.json --append-existing old-audio \
      --additions urgent-wavs --additions communication-wavs
Requires FFmpeg. Synthesis also requires piper-tts, pypinyin and unicode-rbnf.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import wave

VOICES = {
    "en": "en_US-hifi_tts_92-medium",
    "zh": "zh_CN-chaowen-medium",
    "es": "es_ES-davefx-medium",
    "ar": "ar_JO-clartts-medium",
    "fr": "fr_FR-siwis-medium",
    "vi": "vi_VN-vais1000-medium",
}
RATE = 22050
MP3_DELAY = 576  # LAME decoder delay when the Xing/Info header is omitted.
GAP = b"\x00\x00" * round(RATE * 0.5)
PAD = b"\x00\x00" * round(RATE * 0.12)

def normalize(text):
    t = re.sub(r"[⚠\u2066\u2069]", "", text)
    t = re.sub(r"\s+", " ", t)
    t = re.sub(r"\s+([.!?。！？؟:：;؛,،])", r"\1", t)
    t = re.sub(r"([:：])\s+", r"\1", t).strip()
    t = re.sub(r"[.!?。！？؟:：;؛,،\s]+$", "", t)
    return t.lower()

def patch_zh_phonemize(voice):
    # g2pW (BERT) phonemizer is extremely slow / hangs on small CPUs;
    # pypinyin supplies pinyin+tone syllables for the fixed
    # phrases. Numbers are spelled out digit by digit.
    from pypinyin import pinyin, Style
    from piper_tts.phonemize_chinese import (
        _normalize_g2pw_syllable, _split_initial_final_tone)
    digits = {"0": "零", "1": "一", "2": "二", "3": "三", "4": "四",
              "5": "五", "6": "六", "7": "七", "8": "八", "9": "九",
              ".": "点", "-": "负", "%": "百分之", "+": "加"}
    letters = {"A": "ei1", "B": "bi1", "O": "ou1"}
    def phonemize(text):
        text = "".join(digits.get(c, c) for c in text)
        out = []
        syllables = []
        # Keep letter names at a high level tone instead of borrowing the
        # lexical tone of a Chinese character such as 比.
        for segment in re.split(r"([ABO])", text):
            if segment in letters:
                syllables.append(letters[segment])
            else:
                syllables.extend(item[0] for item in pinyin(segment, style=Style.TONE3,
                                 heteronym=False, neutral_tone_with_five=True))
        for syl in syllables:
            if re.fullmatch(r"[\s，。！？：；、（）()/—,!?;:]+", syl):
                out.extend(char for char in syl if char in "，。！？：；、")
                continue
            if not re.fullmatch(r"[a-zü]+[1-5]", syl):
                raise ValueError(f"Unsupported Chinese speech token {syl!r} in {text!r}")
            ini, fin, tone = _split_initial_final_tone(_normalize_g2pw_syllable(syl))
            if not fin:
                raise ValueError(f"Unmapped pinyin syllable {syl!r} in {text!r}")
            out.extend([ini or "Ø", fin, tone])
        return [out]
    voice.phonemize = phonemize

def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def timing(start, size):
    # Round once, after computing absolute sample positions.
    return [round(start / RATE, 3), round(size / RATE, 3)]


def decode_existing(directory, lang):
    info = read_json(directory / "manifest.json")[lang]
    source = directory / info["file"]
    if digest(source) != info["sha256"]:
        raise ValueError(f"Hash mismatch for {source}")
    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", source, "-ac", "1", "-ar", str(RATE),
        "-f", "s16le", "pipe:1",
    ])
    entries = {normalize(key): times for key, times in info["clips"].items()}
    if len(entries) != len(info["clips"]):
        raise ValueError(f"Conflicting original clip keys for {lang}")
    return bytearray(pcm), entries


def append_wav(directory, lang, pcm, entries):
    """Preserve original coordinates except for explicitly replaced recordings."""
    info = read_json(directory / "manifest.json")[lang]
    source = directory / info["wav"]
    if info["voice"] != VOICES[lang] or digest(source) != info["wavSha256"]:
        raise ValueError(f"Voice or hash mismatch for {source}")
    with wave.open(str(source), "rb") as wav:
        if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) != (RATE, 1, 2):
            raise ValueError(f"Unexpected PCM format for {source}")
        frames = wav.readframes(wav.getnframes())
    if len(frames) != 2 * info["samples"]:
        raise ValueError(f"Unexpected length for {source}")
    offset, previous_end = len(pcm) // 2, 0
    for item in info["details"]:
        start, size = item["start_samples"], item["samples"]
        key = normalize(item["text"])
        if (start < previous_end or size <= 0 or start + size > info["samples"]
                or info.get("wavClips", info["clips"]).get(key) != timing(start, size)):
            raise ValueError(f"Invalid timing for {key} in {source}")
        if item.get("replace"):
            if key not in entries or not item.get("spokenText"):
                raise ValueError(f"Unmatched replacement for {key} in {source}")
            entries[key] = timing(offset + start, size)
        else:
            entries.setdefault(key, timing(offset + start, size))
        previous_end = start + size
    pcm.extend(frames)


def synthesize_missing(directory, lang, phrases, pcm, entries):
    from piper_tts import PiperVoice
    from piper_tts.config import SynthesisConfig

    voice = PiperVoice.load(directory / (VOICES[lang] + ".onnx"), download_dir=directory)
    if voice.config.sample_rate != RATE:
        raise ValueError(f"Expected {RATE} Hz for {lang}")
    if lang == "zh":
        patch_zh_phonemize(voice)
    # Piper may skip an unmapped phoneme after logging a warning. Fail the
    # build before a shortened utterance can be indexed as a complete clip.
    phonemize = voice.phonemize

    def checked_phonemize(text):
        sentences = phonemize(text)
        unknown = {token for sentence in sentences for token in sentence
                   if token not in voice.config.phoneme_id_map}
        if unknown or not any(sentences):
            raise ValueError(f"Unmapped or empty speech for {lang}: {text!r}, {unknown!r}")
        return sentences

    voice.phonemize = checked_phonemize
    config = SynthesisConfig(sentence_silence=0.18, length_scale=1.12 if lang == "zh" else 1.0)
    details = []
    pcm.extend(GAP)
    for item in phrases:
        text = item["text"]
        key = normalize(text)
        if key in entries:
            continue
        spoken = item.get("spokenText", text)
        phonemes = checked_phonemize(spoken)
        samples = memoryview(b"".join(chunk.audio_int16_bytes for chunk in
                                      voice.synthesize(spoken, config))).cast("h")
        lo, hi = 0, len(samples)
        while lo < hi and abs(samples[lo]) < 20:
            lo += 1
        while hi > lo and abs(samples[hi - 1]) < 20:
            hi -= 1
        if hi == lo:
            raise ValueError(f"Empty speech for {lang}: {text}")
        # Preserve Mandarin onset and quiet neutral-tone endings. A longer
        # silent lead also allows mobile output hardware to wake before speech.
        if lang == "zh":
            clip = b"\x00\x00" * round(RATE * 0.45) + samples.tobytes() + b"\x00\x00" * round(RATE * 0.18)
        else:
            clip = PAD + samples[lo:hi].tobytes() + PAD
        start, size = len(pcm) // 2, len(clip) // 2
        entries[key] = timing(start, size)
        details.append({"key": item.get("key", key), "text": text,
                        "start_samples": start, "samples": size,
                        "phonemes": phonemes})
        if "spokenText" in item:
            details[-1].update({"spokenText": spoken, "replace": bool(item.get("replace"))})
        pcm.extend(clip + GAP)
    return details


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("phrases", type=Path)
    parser.add_argument("voices", type=Path, nargs="?")
    parser.add_argument("langs", nargs="*")
    parser.add_argument("--append-existing", type=Path, help="Original versioned MP3s and manifest")
    parser.add_argument("--additions", type=Path, action="append", default=[],
                        help="WAVs and sample-level manifest, in playback order")
    parser.add_argument("--version", default="v40")
    parser.add_argument("--supplement", help="Write a reusable WAV addition such as urgent-v1")
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1] / "audio")
    args = parser.parse_args()
    if not re.fullmatch(r"v[0-9]+", args.version):
        parser.error("Use a numeric version such as v40")
    if not args.voices and not args.additions:
        parser.error("Provide a voices directory or at least one --additions directory")
    if args.supplement and (not re.fullmatch(r"[a-z0-9-]+", args.supplement)
                            or args.append_existing or args.additions or not args.voices):
        parser.error("--supplement requires voices and fresh phrases without existing audio")

    phrases = read_json(args.phrases)
    args.output.mkdir(parents=True, exist_ok=True)
    manifest_path = args.output / "manifest.json"
    manifest = read_json(manifest_path) if manifest_path.exists() else {}
    for lang in args.langs or VOICES:
        if lang not in VOICES or lang not in phrases:
            parser.error(f"Unsupported or missing language {lang}")
        pcm, entries = (decode_existing(args.append_existing, lang)
                        if args.append_existing else (bytearray(), {}))
        for directory in args.additions:
            append_wav(directory, lang, pcm, entries)
        if args.voices:
            details = synthesize_missing(args.voices, lang, phrases[lang], pcm, entries)
        missing = [p["text"] for p in phrases[lang] if normalize(p["text"]) not in entries]
        if missing:
            raise ValueError(f"Missing recordings for {lang}: {missing}")
        core = {normalize(p["text"]): entries[normalize(p["text"])]
                for p in phrases[lang] if p.get("core")}
        output = args.output / f"{lang}-{args.supplement or args.version}.mp3"
        subprocess.run([
            "ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1",
            "-i", "pipe:0", "-codec:a", "libmp3lame", "-b:a", "24k", "-map_metadata", "-1",
            "-write_xing", "0", output,
        ], input=pcm, check=True)
        # Index the decoded MP3, not the source PCM. Without a Xing header
        # the decoder exposes the encoder delay at the front of the file.
        mp3_entries = {key: [round(times[0] + MP3_DELAY / RATE, 3), times[1]]
                       for key, times in entries.items()}
        mp3_core = {key: mp3_entries[key] for key in core}
        manifest[lang] = {"file": output.name, "clips": mp3_entries, "core": mp3_core,
                          "bytes": output.stat().st_size, "sha256": digest(output)}
        if args.voices:
            (args.output / f"{lang}-{args.supplement or args.version}-phonemes.json").write_text(
                json.dumps({"sampleRate": RATE, "mp3DelaySamples": MP3_DELAY,
                            "lengthScale": 1.12 if lang == "zh" else 1.0, "details": details},
                           ensure_ascii=False, indent=2), encoding="utf-8")
        if args.supplement:
            wav_path = output.with_suffix(".wav")
            with wave.open(str(wav_path), "wb") as wav:
                wav.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
                wav.writeframes(pcm)
            manifest[lang].update({
                "wav": wav_path.name, "sampleRate": RATE, "samples": len(pcm) // 2,
                "wavSha256": digest(wav_path), "voice": VOICES[lang],
                "review": "unreviewed synthetic speech", "details": details,
                "wavClips": entries,
            })
        print(lang, len(entries), "clips,", len(core), "core,", output.stat().st_size,
              "bytes,", manifest[lang]["sha256"], flush=True)
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")),
                             encoding="utf-8")


if __name__ == "__main__":
    main()
