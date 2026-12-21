#!/usr/bin/env python3
"""Measure painted stroke scale (spectral centroid of luminance, cycles/px) for plates and library sprites.
A sprite drawn at scale s has frequency f/s, so the matching scale is s = f_sprite / f_plate.
  python3 reference/10G.4B.1/stroke_scale.py   -> reference/10G.4B.1/stroke_scale.json"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[2]

def centroid(lum, mask=None):
    h, w = lum.shape
    win = np.outer(np.hanning(h), np.hanning(w))
    f = np.abs(np.fft.fftshift(np.fft.fft2((lum - lum.mean()) * win))) ** 2
    fy = np.fft.fftshift(np.fft.fftfreq(h))[:, None]; fx = np.fft.fftshift(np.fft.fftfreq(w))[None, :]
    r = np.hypot(fx, fy)
    band = (r > 1 / 48) & (r < 0.25)           # strokes, not form or pixel noise
    return float((r[band] * f[band]).sum() / f[band].sum())

def lum(im): a = np.asarray(im.convert('RGB')).astype(np.float32); return .299 * a[..., 0] + .587 * a[..., 1] + .114 * a[..., 2]

plates = {  # (file, crop x0,y0,x1,y1 in plate px): open painted ground that is not a sprite or architecture
  'homestead-meadow': ('art/homestead/acrylic/yard.webp', (500, 640, 1300, 800)),
  'homestead-oak-canopy': ('art/homestead/acrylic/yard.webp', (1250, 40, 1650, 300)),
  'grove-floor': ('art/acrylic/hollow.webp', (400, 760, 1000, 920)),
  'grove-canopy': ('art/acrylic/hollow.webp', (700, 20, 1300, 220)),
  'kingdom-hillside': ('art/acrylic/kingdom.webp', (200, 600, 800, 780)),
}
out = {'method': 'spectral centroid of luminance, band 1/48..1/4 cycles/px', 'plates': {}, 'materials': {}}
for k, (f, (x0, y0, x1, y1)) in plates.items():
    out['plates'][k] = round(centroid(lum(Image.open(ROOT / f).crop((x0, y0, x1, y1)))), 4)
reg = json.loads((ROOT / 'reference/10G.4B/registry.json').read_text())['materials']
for m in reg:
    if m.get('quarantine'): continue
    im = Image.open(ROOT / 'reference/10G.4B' / m['variants']['original']).convert('RGBA')
    a = np.asarray(im)[..., 3] > 200
    ys, xs = np.nonzero(a)
    if len(xs) < 4000: continue
    x0, x1, y0, y1 = np.percentile(xs, 15), np.percentile(xs, 85), np.percentile(ys, 15), np.percentile(ys, 85)
    c = im.crop((int(x0), int(y0), int(x1), int(y1)))
    if c.width < 48 or c.height < 48: continue
    out['materials'][m['id']] = round(centroid(lum(c)), 4)
ref = {k: v for k, v in out['plates'].items()}
out['matching_scale'] = {mid: {p: round(f / ref[p], 2) for p in ('homestead-meadow', 'grove-floor', 'grove-canopy', 'kingdom-hillside')} for mid, f in out['materials'].items()}
(Path(__file__).parent / 'stroke_scale.json').write_text(json.dumps(out, indent=1))
print(out['plates'])
for mid in ['acr.veg.fern-green-small', 'acr.veg.grass-tuft-green-b', 'acr.veg.moss-mound-a', 'acr.tre.bark-oak-moss-edge', 'acr.tre.moss-on-bark-patch', 'acr.veg.moss-carpet', 'acr.ter.dirt-plain-a', 'acr.wat.water-calm-bands-b']:
    if mid in out['matching_scale']: print(mid, out['materials'][mid], out['matching_scale'][mid])
