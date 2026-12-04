"""Word timestamps for a project's voice track.
Usage: python tools/align.py projects/<name> [model]   (model default: base.en)
Writes projects/<name>/words.json: {"duration": s, "words": [{"w": "word", "start": s, "end": s}, ...]}
"""
import json, re, sys
from pathlib import Path
from faster_whisper import WhisperModel

proj = Path(sys.argv[1])
model = WhisperModel(sys.argv[2] if len(sys.argv) > 2 else "base.en", device="cpu", compute_type="int8")
segments, info = model.transcribe(str(proj / "voice.wav"), word_timestamps=True, language="en")
words = []
for seg in segments:
    for w in seg.words:
        clean = re.sub(r"[^\w']", "", w.word).lower()
        if clean:
            words.append({"w": clean, "start": round(w.start, 3), "end": round(w.end, 3)})
out = {"duration": round(info.duration, 3), "words": words}
(proj / "words.json").write_text(json.dumps(out, indent=1))
print(f"{len(words)} words, {info.duration:.2f}s -> {proj / 'words.json'}")
