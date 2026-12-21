#!/usr/bin/env python3
"""10G.9 composition gate for replacement-plate candidates (read-only; writes only the report and overlay you name, never under art/).

  python3 reference/10G.9/candidate_check.py KEY CANDIDATE.png [--shipped MASTER.png] [--report OUT.json] [--overlay OUT.jpg]
  (--shipped names the master explicitly, for use outside the repository, e.g. inside a package ZIP)

KEY names the SHIPPED plate the candidate must keep the composition of: pondApproach, ancientSpring, hollow, sunkenSanctuary,
shorelineApproach, surfApproach, tournament, fold, yard.  Policy (10G.4B, restated by the owner for 10G.9): geometry and landmark
identity are protected, pixels are not.  A candidate that fails here is regenerated, not patched, and is never a production plate until
the owner approves it AND an integration pass registers it.  Thresholds are engineering proposals, not owner decisions.

Measures: exact size and the share of tiles whose structure the candidate still shares with the shipped plate and RGB mode; low-frequency luminance correlation (layout); per 128 px tile edge-map phase correlation against the shipped
plate (the same estimator as reference/10G.4A/registration/register_plate.py): share of confident tiles within 2 px and 4 px, the worst tiles
and the mean shift inside the protected-landmark mask when reference/10G.7/<scene> holds one.  The overlay paints each tile green (<= 2 px),
amber (<= 4 px) or red (> 4 px) over the candidate so the generator can be told where the composition moved."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
PLATES = {'pondApproach': 'art/journeys/pondApproach.webp', 'ancientSpring': 'art/acrylic/ancientSpring.webp', 'hollow': 'art/acrylic/hollow.webp',
          'sunkenSanctuary': 'art/depths/sunkenSanctuary.webp', 'shorelineApproach': 'art/journeys/shorelineApproach.webp',
          'surfApproach': 'art/journeys/surfApproach.webp', 'tournament': 'art/acrylic/tournament.webp', 'fold': 'gallery/fold.png',
          'yard': 'art/homestead/acrylic/yard.webp'}
MASK_DIR = {'hollow': 'grove', 'ancientSpring': 'ancientSpring', 'sunkenSanctuary': 'sunkenSanctuary', 'tournament': 'tournament', 'fold': 'coast', 'yard': 'homestead_seasons'}
THRESH = {'layout_corr': 0.90, 'within4_share': 0.85, 'within2_share': 0.60, 'confident_share': 0.70}   # proposals

def load_shifts():
    """The estimator of reference/10G.4A/registration/register_plate.py (copied: that file runs its CLI on import)."""
    def shifts(a, b, T=128):
        def g(im):
            x = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(3)), dtype=np.float32)
            gx = np.zeros_like(x); gy = np.zeros_like(x); gx[:, 1:-1] = x[:, 2:] - x[:, :-2]; gy[1:-1] = x[2:] - x[:-2]
            return np.hypot(gx, gy)
        A, B = g(a), g(b); H, W = A.shape; res = []
        win = np.outer(np.hanning(T), np.hanning(T))
        for y in range(0, H - T + 1, T):
            for x in range(0, W - T + 1, T):
                p, q = A[y:y+T, x:x+T], B[y:y+T, x:x+T]
                p = (p - p.mean()) * win; q = (q - q.mean()) * win
                F = np.fft.fft2(p) * np.conj(np.fft.fft2(q)); F /= np.abs(F) + 1e-9
                r = np.fft.ifft2(F).real; yy, xx = np.unravel_index(r.argmax(), r.shape)
                res.append((x, y, int(xx - T if xx > T // 2 else xx), int(yy - T if yy > T // 2 else yy), float(r.max())))
        return res
    return shifts

def lowfreq(im, size=(64, 36)):
    a = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(6)).resize(size, Image.LANCZOS), dtype=np.float32)
    return (a - a.mean()) / (a.std() + 1e-6)

def check(key, cand_path, T=128, conf_min=0.08, shipped=None):
    ref = Image.open(shipped or ROOT / PLATES[key]).convert('RGB'); cand_im = Image.open(cand_path); out = {'key': key, 'shipped': str(shipped or PLATES[key]), 'candidate': str(cand_path)}
    out['size_ok'] = cand_im.size == ref.size; out['mode'] = cand_im.mode; out['shipped_size'] = list(ref.size); out['candidate_size'] = list(cand_im.size)
    if not out['size_ok']:
        out['verdict'] = 'FAIL: wrong size'; return out, None
    cand = cand_im.convert('RGB'); shifts = load_shifts()
    out['layout_corr'] = round(float((lowfreq(ref) * lowfreq(cand)).mean()), 3)
    tiles = shifts(ref, cand, T)
    conf = [t for t in tiles if t[4] >= conf_min]
    mag = lambda t: float(np.hypot(t[2], t[3]))
    out['tiles'] = len(tiles); out['confident_tiles'] = len(conf)
    out['confident_share'] = round(len(conf) / max(1, len(tiles)), 3)
    out['within2_share'] = round(sum(mag(t) <= 2 for t in conf) / max(1, len(conf)), 3)
    out['within4_share'] = round(sum(mag(t) <= 4 for t in conf) / max(1, len(conf)), 3)
    out['worst_tiles'] = [dict(x=t[0], y=t[1], dx=t[2], dy=t[3], confidence=round(t[4], 2)) for t in sorted(conf, key=mag, reverse=True)[:8]]
    sc = MASK_DIR.get(key); mpaths = sorted((ROOT / 'reference/10G.7' / sc).glob('mask_protected_landmarks_*.png')) if sc else []
    if mpaths:
        m = np.asarray(Image.open(mpaths[0]).convert('L').resize(ref.size, Image.NEAREST)) > 0
        inside = [mag(t) for t in conf if m[t[1]:t[1] + T, t[0]:t[0] + T].mean() > 0.05]
        out['protected_tiles'] = len(inside); out['protected_mean_shift_px'] = round(float(np.mean(inside)), 2) if inside else None
    ok = out['confident_share'] >= THRESH['confident_share'] and out['layout_corr'] >= THRESH['layout_corr'] and out['within4_share'] >= THRESH['within4_share'] and out['within2_share'] >= THRESH['within2_share']
    out['thresholds_proposed'] = THRESH
    out['verdict'] = 'PASS (composition preserved; still needs owner approval and integration)' if ok else 'FAIL: composition deviates from the shipped plate; regenerate'
    ov = cand.convert('RGBA'); lay = Image.new('RGBA', ov.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for t in conf:
        s = mag(t); col = (60, 200, 90, 70) if s <= 2 else (240, 180, 30, 110) if s <= 4 else (230, 40, 40, 150)
        d.rectangle([t[0], t[1], t[0] + T - 1, t[1] + T - 1], fill=col)
        if s > 2: d.text((t[0] + 4, t[1] + 4), '%+d,%+d' % (t[2], t[3]), fill=(255, 255, 255, 255))
    return out, Image.alpha_composite(ov, lay).convert('RGB')

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in PLATES: sys.exit(__doc__)
    rep = a[a.index('--report') + 1] if '--report' in a else None; ov = a[a.index('--overlay') + 1] if '--overlay' in a else None
    out, img = check(a[0], a[1], shipped=a[a.index('--shipped') + 1] if '--shipped' in a else None)
    if rep: Path(rep).write_text(json.dumps(out, indent=1) + '\n')
    if ov and img is not None: img.save(ov, quality=86)
    print(json.dumps({k: v for k, v in out.items() if k != 'worst_tiles'}, indent=1)); print('verdict:', out['verdict'])
    sys.exit(0 if out['verdict'].startswith('PASS') else 1)
