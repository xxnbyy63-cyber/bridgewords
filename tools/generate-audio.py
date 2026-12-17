#!/usr/bin/env python3
"""Pre-generate built-in voice audio for BridgeWords fixed phrases.

One MP3 sprite per language (audio/<lang>.mp3) + audio/manifest.json
mapping normalized sentence -> [start, duration] seconds. The web app
lazy-loads only the language being spoken; the single-file build embeds
only the core subset (emergency + answers + help) as base64.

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
Requires: piper-tts (+[zh] extra), ffmpeg.
"""
import json, os, subprocess, sys, wave
from piper import PiperVoice

VOICES = {
    "en": "en_US-hifi_tts_92-medium",
    "zh": "zh_CN-chaowen-medium",
    "es": "es_ES-davefx-medium",
    "ar": "ar_JO-clartts-medium",
    "fr": "fr_FR-siwis-medium",
    "vi": "vi_VN-vais1000-medium",
}
GAP = 0.25  # seconds of silence between clips in the sprite

def normalize(text):
    import re
    t = re.sub(r"[⚠\u2066\u2069]", "", text)
    t = re.sub(r"\s+", " ", t)
    t = re.sub(r"\s+([.!?。！？؟:：;؛,،])", r"\1", t)
    t = re.sub(r"([:：])\s+", r"\1", t).strip()
    t = re.sub(r"[.!?。！؟؟:：;؛,،\s]+$", "", t)
    return t.lower()

def patch_zh_phonemize(voice):
    # g2pW (BERT) phonemizer is extremely slow / hangs on small CPUs;
    # pypinyin gives the same pinyin+tone syllables for our fixed,
    # reviewed phrases. Numbers are spelled out digit by digit.
    from pypinyin import pinyin, Style
    from piper_tts.phonemize_chinese import (
        _normalize_g2pw_syllable, _split_initial_final_tone)
    digits = {"0": "零", "1": "一", "2": "二", "3": "三", "4": "四",
              "5": "五", "6": "六", "7": "七", "8": "八", "9": "九",
              ".": "点", "-": "负", "%": "百分之", "+": "加"}
    def phonemize(text):
        text = "".join(digits.get(c, c) for c in text)
        out = []
        for item in pinyin(text, style=Style.TONE3, heteronym=False):
            syl = item[0]
            if len(syl) == 1 and not syl.isascii():
                if syl in "，。！？：；、":
                    out.append(syl)
                continue
            ini, fin, tone = _split_initial_final_tone(_normalize_g2pw_syllable(syl))
            if not fin:
                continue
            out.extend([ini or "Ø", fin, tone])
        return [out]
    voice.phonemize = phonemize

def main():
    phrases_path, voices_dir = sys.argv[1], sys.argv[2]
    langs = sys.argv[3:] or list(VOICES)
    phrases = json.load(open(phrases_path, encoding="utf-8"))
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    audio_dir = os.path.join(root, "audio")
    os.makedirs(audio_dir, exist_ok=True)
    manifest_path = os.path.join(audio_dir, "manifest.json")
    manifest = {}
    if os.path.exists(manifest_path):
        manifest = json.load(open(manifest_path, encoding="utf-8"))

    for lang in langs:
        model = os.path.join(voices_dir, VOICES[lang] + ".onnx")
        voice = PiperVoice.load(model, download_dir=voices_dir)
        if lang == "zh":
            patch_zh_phonemize(voice)
        rate = voice.config.sample_rate
        pcm = bytearray()
        entries = {}
        core_entries = {}
        gap = b"\x00\x00" * int(rate * GAP)
        for i, item in enumerate(phrases[lang]):
            text = item["text"]
            clip = bytearray()
            for chunk in voice.synthesize(text):
                clip += chunk.audio_int16_bytes
            # Trim leading/trailing near-silence to save bytes.
            samples = memoryview(bytes(clip)).cast("h")
            lo, hi = 0, len(samples)
            while lo < hi and abs(samples[lo]) < 300:
                lo += 1
            while hi > lo and abs(samples[hi - 1]) < 300:
                hi -= 1
            clip = bytes(samples[lo:hi].tobytes()) if hi > lo else bytes(clip)
            start = len(pcm) / 2 / rate
            dur = len(clip) / 2 / rate
            entries[normalize(text)] = [round(start, 3), round(dur, 3)]
            if item.get("core"):
                core_entries[normalize(text)] = [round(start, 3), round(dur, 3)]
            pcm += clip + gap
            if i % 50 == 0:
                print(lang, i, "/", len(phrases[lang]), flush=True)
        wav_path = os.path.join(audio_dir, lang + ".wav")
        with wave.open(wav_path, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
            w.writeframes(bytes(pcm))
        mp3_path = os.path.join(audio_dir, lang + "-v30.mp3")
        # 24 kbps mono MP3: plays everywhere (incl. old Safari), tiny.
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav_path,
                        "-codec:a", "libmp3lame", "-b:a", "24k", "-ac", "1",
                        "-ar", "22050", mp3_path], check=True)
        os.remove(wav_path)
        manifest[lang] = {"file": lang + "-v30.mp3", "clips": entries, "core": core_entries}
        print(lang, "done", os.path.getsize(mp3_path), "bytes",
              round(len(pcm) / 2 / rate, 1), "s audio", flush=True)
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, separators=(",", ":"))
    print("manifest", os.path.getsize(manifest_path), "bytes")

if __name__ == "__main__":
    main()
