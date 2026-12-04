"""Cut vertical YouTube Shorts (1080x1920) out of a finished video, with a title band and burned-in captions.
Usage: python tools/shorts.py projects/<name>
Reads projects/<name>/shorts.json: [{"name", "start", "end", "title"}] (seconds in the long video)
and words.json for captions. Writes videos/<name>-short-<n>.mp4.
"""
import json, subprocess, sys, tempfile, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from captions import aligned

ROOT = Path(__file__).resolve().parent.parent
FONT = "C:/Windows/Fonts/consolab.ttf"
NIGHT, DUSK, PAPER, LIGHT = (15, 27, 45), (31, 53, 80), (244, 239, 230), (255, 210, 122)
W, H, VIDEO_Y, VIDEO_H = 1080, 1920, 560, 810


def band(title, channel, out):
    img = Image.new("RGB", (W, H), DUSK)
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 76)
    lines = textwrap.wrap(title.upper(), 22)
    y = 300 - len(lines) * 50
    for ln in lines:
        w = d.textlength(ln, font=f)
        d.rectangle([(W - w) / 2 - 24, y - 8, (W + w) / 2 + 24, y + 96], fill=NIGHT)
        d.text(((W - w) / 2, y), ln, font=f, fill=PAPER)
        y += 108
    f2 = ImageFont.truetype(FONT, 44)
    w = d.textlength(channel, font=f2)
    d.text(((W - w) / 2, 1760), channel, font=f2, fill=LIGHT)
    img.save(out)


def chunks(words, a, b, most=3):
    """Group spoken words in [a, b) into short caption chunks; break on pauses."""
    ws = [w for w in words if a <= w["start"] < b]
    out, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        gap = ws[i + 1]["start"] - w["end"] if i + 1 < len(ws) else 9
        if len(cur) == most or gap > 0.3:
            out.append((cur[0]["start"] - a, " ".join(x["w"] for x in cur)))
            cur = []
    return out


def caption_png(text, out):
    img = Image.new("RGBA", (W, 260), (0, 0, 0, 0))
    if text:
        d = ImageDraw.Draw(img)
        f = ImageFont.truetype(FONT, 76)
        w = d.textlength(text.upper(), font=f)
        d.rectangle([(W - w) / 2 - 22, 70, (W + w) / 2 + 22, 190], fill=NIGHT + (220,))
        d.text(((W - w) / 2, 84), text.upper(), font=f, fill=PAPER)
    img.save(out)


def main(proj):
    p = ROOT / proj
    name = p.name
    words, _ = aligned(p)  # script spelling, whisper timing
    video = ROOT / "videos" / f"{name}.mp4"
    for n, s in enumerate(json.loads((p / "shorts.json").read_text()), 1):
        a, b = s["start"], s["end"]
        dur = b - a
        assert dur <= 60, f"short {n} is {dur:.1f}s, Shorts must be 60 s or less"
        tmp = Path(tempfile.mkdtemp())
        band(s["title"], "FULL STORY: KEEPER'S LOG", tmp / "band.png")
        # caption stream: concat of PNGs with durations
        cs = chunks(words, a, b)
        caption_png("", tmp / "c0.png")
        lst = [f"file '{(tmp / 'c0.png').as_posix()}'", f"duration {max(0.04, cs[0][0] if cs else dur):.3f}"]
        for i, (t0, text) in enumerate(cs, 1):
            caption_png(text, tmp / f"c{i}.png")
            t1 = cs[i][0] if i < len(cs) else dur
            lst += [f"file '{(tmp / f'c{i}.png').as_posix()}'", f"duration {max(0.04, t1 - t0):.3f}"]
        lst.append(f"file '{(tmp / f'c{len(cs)}.png').as_posix()}'")  # concat demuxer needs the last file repeated
        (tmp / "caps.txt").write_text("\n".join(lst))
        out = ROOT / "videos" / f"{name}-short-{n}.mp4"
        fx = (f"[1:v]crop=1440:1080:240:0,scale={W}:{VIDEO_H},fade=in:st=0:d=0.3,fade=out:st={dur - 0.4:.2f}:d=0.4[v];"
              f"[0:v][v]overlay=0:{VIDEO_Y}[bg];[2:v]format=rgba[c];[bg][c]overlay=0:{VIDEO_Y + VIDEO_H + 20}:shortest=0,format=yuv420p[o]")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error",
                        "-loop", "1", "-framerate", "30", "-t", f"{dur:.3f}", "-i", str(tmp / "band.png"),
                        "-ss", f"{a:.3f}", "-t", f"{dur:.3f}", "-i", str(video),
                        "-f", "concat", "-safe", "0", "-i", str(tmp / "caps.txt"),
                        "-filter_complex", fx, "-map", "[o]", "-map", "1:a",
                        "-af", f"afade=out:st={dur - 0.5:.2f}:d=0.5", "-t", f"{dur:.3f}",
                        "-c:v", "libx264", "-crf", "23", "-preset", "medium", "-r", "30", "-c:a", "aac", "-b:a", "160k",
                        "-movflags", "+faststart", str(out)], check=True)
        print(f"wrote {out} ({dur:.1f}s, {out.stat().st_size / 1e6:.1f} MB) - {s['title']}")


if __name__ == "__main__":
    main(sys.argv[1])
