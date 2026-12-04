"""Free local neural narration with Kokoro (82M, runs on CPU).
Usage:
  python tools/voice.py projects/<name> [--voice am_michael] [--speed 0.95]
  python tools/voice.py --samples            # writes voice-samples/<voice>.wav for comparing
Reads narration from script.md (skips headings and "> CAMERA" lines). Writes voice.wav.
Paragraph breaks get a 0.45 s pause so scenes have room to breathe.
"""
import argparse, re
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
SAMPLE = ("In 1890, a lighthouse keeper named Ada climbed one hundred and twelve steps, every single night. "
          "If the light stopped, ships hit the rocks.")
SAMPLE_VOICES = ["am_michael", "am_onyx", "am_fenrir", "bm_george", "bm_fable", "af_heart", "af_bella", "bf_emma"]


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def two(n):
    return ONES[n] if n < 20 else TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")


def say_year(m):
    y = int(m.group(0))
    hi, lo = divmod(y, 100)
    if 2000 <= y <= 2009: return "two thousand" + (" " + ONES[lo] if lo else "")
    if lo == 0: return two(hi) + " hundred"
    return two(hi) + " " + ("oh-" + ONES[lo] if lo < 10 else two(lo))


def speakable(text):
    # 4-digit years read as years ("1890" -> "eighteen ninety"), not as quantities
    return re.sub(r"(?<![\d,.])(?:1[1-9]\d\d|20\d\d)(?!\d|,\d)", say_year, text)


def paragraphs(script: Path):
    paras, cur = [], []
    for line in script.read_text(encoding="utf-8").splitlines():
        s = line.strip()
        if s.startswith("#") or s.startswith(">"):
            continue
        if not s:
            if cur: paras.append(" ".join(cur)); cur = []
        else:
            cur.append(s)
    if cur: paras.append(" ".join(cur))
    return paras


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project", nargs="?")
    ap.add_argument("--voice", default="am_michael")
    ap.add_argument("--speed", type=float, default=0.95)
    ap.add_argument("--pause", type=float, default=0.45)
    ap.add_argument("--samples", action="store_true")
    a = ap.parse_args()
    k = Kokoro(str(ROOT / "models/kokoro-v1.0.onnx"), str(ROOT / "models/voices-v1.0.bin"))

    if a.samples:
        out = ROOT / "voice-samples"; out.mkdir(exist_ok=True)
        for v in SAMPLE_VOICES:
            lang = "en-gb" if v.startswith("b") else "en-us"
            audio, sr = k.create(speakable(SAMPLE), voice=v, speed=a.speed, lang=lang)
            sf.write(out / f"{v}.wav", audio, sr)
            print("wrote", out / f"{v}.wav")
        return

    proj = Path(a.project)
    lang = "en-gb" if a.voice.startswith("b") else "en-us"
    parts, sr = [], 24000
    for p in paragraphs(proj / "script.md"):
        audio, sr = k.create(speakable(p), voice=a.voice, speed=a.speed, lang=lang)
        parts += [audio, np.zeros(int(sr * a.pause), dtype=audio.dtype)]
    full = np.concatenate(parts[:-1])
    sf.write(proj / "voice.wav", full, sr)
    print(f"wrote {proj / 'voice.wav'} ({len(full) / sr:.2f}s, voice {a.voice}, speed {a.speed})")


if __name__ == "__main__":
    main()
