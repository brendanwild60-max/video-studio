"""Channel profile picture: lighthouse on night navy, in the channel palette. Writes brand/avatar.png (800x800).
Usage: python brand/avatar.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

C = dict(night=(15, 27, 45), dusk=(31, 53, 80), sea=(36, 71, 107), foam=(143, 179, 217), stone=(217, 210, 195),
         rock=(58, 63, 74), red=(200, 85, 61), light=(255, 210, 122), paper=(244, 239, 230))
S = 4  # draw at 4x and downsample for smooth edges
N = 800 * S
img = Image.new("RGB", (N, N))
d = ImageDraw.Draw(img)
for y in range(N):  # sky gradient night -> dusk
    p = y / N
    d.line([(0, y), (N, y)], fill=tuple(round(a + (b - a) * p) for a, b in zip(C["night"], C["dusk"])))
for i, (x, y) in enumerate([(120, 140), (220, 90), (640, 120), (700, 230), (90, 300), (560, 60), (330, 170)]):
    s = 9 if i % 3 == 0 else 6
    d.rectangle([x * S, y * S, (x + s) * S, (y + s) * S], fill=C["paper"])

def blend(col, alpha, draw_fn):
    layer = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer), col + (round(255 * alpha),))
    img.paste(layer, (0, 0), layer)

P = lambda pts: [(x * S, y * S) for x, y in pts]
blend(C["light"], 0.28, lambda g, c: g.polygon(P([(420, 250), (800, 140), (800, 380), (420, 280)]), fill=c))
blend(C["light"], 0.12, lambda g, c: g.ellipse([(420 - 120) * S, (265 - 120) * S, (420 + 120) * S, (265 + 120) * S], fill=c))
blend(C["light"], 0.35, lambda g, c: g.ellipse([(420 - 50) * S, (265 - 50) * S, (420 + 50) * S, (265 + 50) * S], fill=c))
d = ImageDraw.Draw(img)
d.rectangle([0, 600 * S, N, N], fill=C["sea"])
for r in range(4):
    for k in range(6):
        x = k * 150 + r * 40 - 20
        d.rectangle([x * S, (630 + r * 40) * S, (x + 60 + r * 10) * S, (635 + r * 40) * S], fill=(88, 120, 158))
d.polygon(P([(200, 640), (280, 590), (400, 570), (540, 585), (620, 640)]), fill=C["rock"])
tx, base, tt = 420, 600, 310
d.polygon(P([(tx - 70, base), (tx - 46, tt), (tx + 46, tt), (tx + 70, base)]), fill=C["stone"])
for a, b in [(0.2, 0.36), (0.58, 0.74)]:
    ya, yb = base - (base - tt) * a, base - (base - tt) * b
    wa, wb = 70 - 24 * a, 70 - 24 * b
    d.polygon(P([(tx - wa, ya), (tx - wb, yb), (tx + wb, yb), (tx + wa, ya)]), fill=C["red"])
d.rectangle([(tx - 62) * S, (tt - 14) * S, (tx + 62) * S, tt * S], fill=C["rock"])
d.rectangle([(tx - 14) * S, (base - 50) * S, (tx + 14) * S, base * S], fill=C["rock"])
d.rectangle([(tx - 36) * S, (tt - 74) * S, (tx + 36) * S, (tt - 14) * S], fill=C["light"])
for dx in (-36, -12, 12, 32):
    d.rectangle([(tx + dx) * S, (tt - 74) * S, (tx + dx + 4) * S, (tt - 14) * S], fill=C["rock"])
d.polygon(P([(tx - 46, tt - 74), (tx, tt - 118), (tx + 46, tt - 74)]), fill=C["red"])
out = Path(__file__).with_name("avatar.png")
img.resize((800, 800), Image.LANCZOS).save(out)
print("wrote", out)
