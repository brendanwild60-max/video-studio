"""Write closed captions (captions.srt) for YouTube: text from script.md, timing from words.json.
Usage: python tools/captions.py projects/<name>
Whisper spells some words its own way ("trophia", "400" for "four hundred"), so script words are
matched to whisper words with difflib, and unmatched script words take the time of their neighbors.
"""
import difflib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def ts(s):
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def aligned(p):
    """Script words with whisper times: [{"w", "start", "end"}]."""
    words = json.loads((p / "words.json").read_text())["words"]
    lines = [ln for ln in (p / "script.md").read_text(encoding="utf-8").splitlines() if ln.strip() and not ln.startswith(("#", ">"))]
    tokens = " ".join(lines).split()
    norm = lambda s: re.sub(r"[^\w']", "", s.lower())
    sm = difflib.SequenceMatcher(None, [norm(t) for t in tokens], [w["w"] for w in words], autojunk=False)
    start, end = [None] * len(tokens), [None] * len(tokens)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1): start[i1 + k], end[i1 + k] = words[j1 + k]["start"], words[j1 + k]["end"]
        elif j2 > j1:  # replaced span: spread the script words over the whisper span
            a, b = words[j1]["start"], words[j2 - 1]["end"]
            for k in range(i2 - i1): start[i1 + k], end[i1 + k] = a + (b - a) * k / (i2 - i1), a + (b - a) * (k + 1) / (i2 - i1)
    for i in range(len(tokens)):  # inserted words with no whisper match: borrow the previous end
        if start[i] is None: start[i] = end[i] = end[i - 1] if i else 0.0
    return [{"w": t, "start": a, "end": b} for t, a, b in zip(tokens, start, end)], sm


def main(proj):
    p = ROOT / proj
    al, sm = aligned(p)
    tokens, start, end = [x["w"] for x in al], [x["start"] for x in al], [x["end"] for x in al]
    cues, cur = [], []
    for i, tok in enumerate(tokens):
        cur.append(i)
        text = " ".join(tokens[j] for j in cur)
        nxt = start[i + 1] - end[i] if i + 1 < len(tokens) else 9
        if len(text) > 38 or re.search(r"[.!?]$", tok) or nxt > 0.5:
            cues.append((start[cur[0]], end[i], text))
            cur = []
    out = p / "captions.srt"
    out.write_text("\n".join(f"{n}\n{ts(a)} --> {ts(b)}\n{t}\n" for n, (a, b, t) in enumerate(cues, 1)), encoding="utf-8")
    assert all(b >= a for a, b, _ in cues) and all(cues[k][0] <= cues[k + 1][0] for k in range(len(cues) - 1)), "captions out of order"
    print(f"wrote {out} ({len(cues)} captions, {sum(1 for o in sm.get_opcodes() if o[0] != 'equal')} respelled spans)")


if __name__ == "__main__":
    main(sys.argv[1])
