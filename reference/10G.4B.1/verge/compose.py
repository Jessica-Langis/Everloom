#!/usr/bin/env python3
"""10G.4B.1 offline compositor for the Homestead foreground verge.

Reads placements.json (library ids, positions in PLATE pixels, scale, flip) and writes the
RGBA overlay the engine already expects: same 1672x941 size, same runtime placement
(drawImage(verge,-6,162,812,293), clipped to y>=295 units). Nothing is generated: every
pixel is a library sprite pixel (unchanged originals from reference/10G.4B/library),
resampled once (premultiplied alpha, Lanczos) and composited with the standard over
operator. The runtime squashes the overlay vertically, so sprites are pre-stretched by the
inverse of that mapping and read at their natural proportions on screen.

  python3 reference/10G.4B.1/verge/compose.py OUT.webp [--preview PLATE_BASE.png PREVIEW.png]
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
LIB = ROOT / 'reference/10G.4B'
REG = json.loads((ROOT / 'reference/10G.4B/registry.json').read_text())['materials']
BY_ID = {m['id']: m for m in REG}
W, H = 1672, 941
# Runtime: ctx.drawImage(verge,-6,162,812,293) in 800x450 units; plate = units * 1672/800.
U = W / 800
SX = 812 / W * U            # overlay x -> plate x
OX = -6 * U
SY = 293 / H * U            # overlay y -> plate y
OY = 162 * U

def to_overlay(px, py):
    return (px - OX) / SX, (py - OY) / SY

def load(mid):
    m = BY_ID[mid]
    if m.get('preparation_status') != 'prepared' or m.get('quality_concerns') or m.get('quarantine'):
        raise SystemExit(f'{mid} is not an unflagged prepared material (quarantined or needs-review): refused')
    return Image.open(LIB / m['variants']['original'])

def place(canvas, item):
    img = load(item['id'])
    if item.get('flip'):
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    s = item['scale']
    w_plate, h_plate = img.width * s * item.get('aspect', 1), img.height * s
    # destination box in overlay space (anisotropic: inverse of the runtime squash)
    w_o, h_o = w_plate / SX, h_plate / SY
    cx, by = to_overlay(item['x'], item['y'])          # x centre, y = base line in plate px
    sprite = img.convert('RGBa').resize((max(1, round(w_o)), max(1, round(h_o))), Image.LANCZOS).convert('RGBA')
    gain = item.get('shade')
    if gain is not None:                                 # optional per-instance shade (multiply RGB)
        a = np.asarray(sprite).astype(np.float32)
        a[..., :3] *= gain
        sprite = Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')
    layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    layer.paste(sprite, (round(cx - sprite.width / 2), round(by - sprite.height)))
    canvas.alpha_composite(layer)

def build(manifest):
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for item in sorted(manifest['placements'], key=lambda p: p['y'] + p.get('z', 0)):
        place(canvas, item)
    return canvas

def preview(overlay, plate, out):
    base = Image.open(plate).convert('RGBA')
    # same mapping the engine uses, squashed overlay drawn over the plate and clipped at y>=295
    squashed = overlay.resize((round(812 * U), round(293 * U)), Image.LANCZOS)
    layer = Image.new('RGBA', base.size, (0, 0, 0, 0))
    layer.paste(squashed, (round(OX), round(OY)))
    clip = Image.new('L', base.size, 0)
    clip.paste(255, (0, round(295 * U), W, H))
    r, g, b, a = layer.split()
    a = Image.fromarray(np.minimum(np.asarray(a), np.asarray(clip)))
    layer.putalpha(a)
    base.alpha_composite(layer)
    base.convert('RGB').save(out, quality=93)

if __name__ == '__main__':
    args = sys.argv[1:]
    out = args[0]
    manifest = json.loads((Path(__file__).parent / 'placements.json').read_text())
    overlay = build(manifest)
    if out != '-':
        overlay.save(out, lossless=True, quality=100, method=6)
    if '--preview' in args:
        i = args.index('--preview')
        preview(overlay, args[i + 1], args[i + 2])
