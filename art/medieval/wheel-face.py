"""Build art/medieval/wheel-face.webp, the water wheel seen square on, from the
painted timber of art/medieval/wheel-wood.webp. Twelve straight spokes meet one
hub, so the face turns about its true centre in every view.
Run from the repository root: python3 art/medieval/wheel-face.py"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
WOOD = Image.open(HERE / 'wheel-wood.webp').convert('RGB')
S = 1024
C = S / 2
rng = np.random.default_rng(11)

def timber(w, h, tone, seed, along=None):
    """A board built from short loaded-brush dabs. `along(x, y)` gives the grain
    direction in degrees; straight boards run along their length."""
    r = np.random.default_rng(seed)
    tone = np.array(tone, float)
    paint = np.array(WOOD.resize((64, 64))).reshape(-1, 3).astype(float)
    paint -= paint.mean(0)
    img = Image.new('RGB', (w, h), tuple(int(v) for v in tone * .82))
    d = ImageDraw.Draw(img)
    for _ in range(max(40, w * h // 230)):
        x, y = r.uniform(0, w), r.uniform(0, h)
        a = np.radians((along(x, y) if along else 0) + r.uniform(-9, 9))
        long, thick = r.uniform(12, 34), r.uniform(6, 12)
        # Value varies more than hue, as in the painting's timber.
        colour = tone * r.uniform(.72, 1.24) + paint[r.integers(len(paint))] * .3
        u = np.array([np.cos(a), np.sin(a)]) * long / 2
        for lift, c in ((2.5, colour * 1.2 + 10), (-2, colour * .68), (0, colour)):
            p0, p1 = (x - u[0], y - u[1] - lift), (x + u[0], y + u[1] - lift)
            d.line((p0, p1), fill=tuple(int(v) for v in c.clip(0, 255)),
                   width=int(thick) if not lift else max(2, int(thick * .5)))
    return img.convert('RGBA')

def board(canvas, poly_mask, tex, lit=(214, 176, 118), edge=6):
    """Lay a textured part with a lifted leading edge and a shaded trailing one."""
    m = poly_mask
    hi = ImageChops.subtract(m, ImageChops.offset(m, edge, edge))
    lo = ImageChops.subtract(m, ImageChops.offset(m, -edge, -edge))
    part = tex.copy()
    part.paste(Image.new('RGBA', part.size, lit + (255,)), (0, 0), hi.point(lambda v: v * 80 // 255))
    part.paste(Image.new('RGBA', part.size, (30, 18, 10, 255)), (0, 0), lo.point(lambda v: v * 170 // 255))
    shadow = Image.new('RGBA', (S, S), (8, 5, 3, 0))
    shadow.putalpha(ImageChops.offset(m, 10, 14).filter(ImageFilter.GaussianBlur(7)).point(lambda v: v * 150 // 255))
    canvas.alpha_composite(shadow)
    part.putalpha(m)
    canvas.alpha_composite(part)

def mask(draw):
    m = Image.new('L', (S, S), 0)
    draw(ImageDraw.Draw(m))
    return m

def ring(outer, inner):
    def draw(d):
        d.ellipse((C - outer, C - outer, C + outer, C + outer), fill=255)
        d.ellipse((C - inner, C - inner, C + inner, C + inner), fill=0)
    return mask(draw)

def round_grain(x, y):
    return np.degrees(np.arctan2(y - C, x - C)) + 90

def laid(tex, deg):
    sheet = Image.new('RGBA', (S, S))
    sheet.paste(tex, (int(C), int(C - tex.height / 2)))
    return sheet.rotate(-deg, center=(C, C), resample=Image.BICUBIC)

# The shaded inside of the drum.
face = Image.new('RGBA', (S, S))
dark = timber(S, S, (48, 34, 23), 3, round_grain).filter(ImageFilter.GaussianBlur(5))
dark.putalpha(ring(C - 2, 0))
face.alpha_composite(dark)

for i in range(12):
    deg = i * 30 + rng.uniform(-.8, .8)
    tex = laid(timber(int(C * .82), 78, (148 + rng.integers(-14, 14), 103, 60), 20 + i), deg)
    a = np.radians(deg)
    u, v = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)])
    def spoke(d, u=u, v=v):
        p = [C + u * r + v * w for r, w in ((C * .14, 31), (C * .80, 21), (C * .80, -21), (C * .14, -31))]
        d.polygon([tuple(q) for q in p], fill=255)
    board(face, mask(spoke), tex)

# Inner brace ring, then the felloes: twelve curved boards with open joints.
board(face, ring(C * .50, C * .435), timber(S, S, (118, 82, 50), 5, round_grain), edge=5)
for i in range(12):
    def felloe(d, i=i):
        d.pieslice((2, 2, S - 2, S - 2), i * 30 + 15.6, i * 30 + 44.4, fill=255)
        d.ellipse((C - C * .76, C - C * .76, C + C * .76, C + C * .76), fill=0)
    tex = timber(S, S, (128 + int(rng.integers(-12, 12)), 88, 52), 40 + i, round_grain)
    board(face, mask(felloe), tex, edge=7)
    a = np.radians(i * 30 + 30)
    d = ImageDraw.Draw(face)
    for r in (C * .82, C * .93):
        x, y = C + r * np.cos(a), C + r * np.sin(a)
        d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=(34, 24, 18, 255))
        d.ellipse((x - 7, y - 7, x + 1, y + 1), fill=(150, 126, 100, 255))

board(face, ring(C * .21, 0), timber(S, S, (140, 96, 56), 7), edge=9)
board(face, ring(C * .11, 0), timber(S, S, (104, 70, 44), 8), edge=8)
d = ImageDraw.Draw(face)
d.ellipse((C - 26, C - 26, C + 26, C + 26), fill=(38, 30, 26, 255))
d.ellipse((C - 18, C - 18, C + 6, C + 6), fill=(132, 116, 100, 255))
# Broken colour at the edges instead of ruled outlines.
face = face.filter(ImageFilter.ModeFilter(7)).filter(ImageFilter.UnsharpMask(2, 60, 2))
rgb = np.asarray(face, float)
rgb[..., :3] = (rgb[..., :3] * np.array([1.3, 1.25, 1.14])).clip(0, 255)
face = Image.fromarray(rgb.astype(np.uint8), 'RGBA')
face.resize((256, 256), Image.LANCZOS).save(HERE / 'wheel-face.webp', quality=92, method=6)
