#!/usr/bin/env python3
"""10G.13 localized brushwork transfer from the approved acrylic material library (reference/10G.4B/library, 252 materials extracted from the owner's sheets).
For each region of a production plate a class of existing material supplies the *knife relief and pigment variation*; the plate keeps its own colour, light,
silhouettes and detail. Nothing is generated and no procedural noise is used: the relief field is quilted from real swatches of the library.
  field(x,y)  = quilted, feathered crops of swatch high-pass luminance (ridges, strokes) and chroma deviation (pigment variation)
  out         = plate * (1 + gain * lum_relief) + chroma_gain * chroma_relief,  gain = class weight * depth * calm,  calm = 1 where the plate is smooth, 0 where it already has detail
Regions are soft class masks: a hand-drawn coarse polygon intersected with the class colour affinity of the plate itself."""
import json, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = Path.cwd(); LIB = ROOT/'reference/10G.4B/library'
REG = {m['id']: m for m in json.loads((ROOT/'reference/10G.4B/registry.json').read_text())['materials']}

import cv2
def blur(a, s):
    return cv2.GaussianBlur(np.ascontiguousarray(a, dtype=np.float32), (0, 0), s).astype(float)
CLOUDS = None
def swatch(mid):
    if mid.startswith('cloud:'):          # cell of the approved impasto cloud atlas (art/atmosphere/clouds.webp)
        global CLOUDS
        if CLOUDS is None:
            txt = (ROOT/'art/atmosphere/clouds.mjs').read_text()
            CLOUDS = (np.asarray(Image.open(ROOT/'art/atmosphere/clouds.webp').convert('RGBA'), float), [list(map(int, c)) for c in re.findall(r'\[(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\]', txt)])
        a, cells = CLOUDS; x, y, w, h = cells[int(mid[6:])]; a = a[y:y+h, x:x+w]
        alpha = a[..., 3]/255
        core = np.asarray(Image.fromarray((alpha > .9).astype('uint8')*255).filter(ImageFilter.MinFilter(9))) > 0
        return a[..., :3], core
    f = LIB/REG[mid]['family']/f'{mid}.webp'
    im = Image.open(f).convert('RGBA'); a = np.asarray(im, float)
    alpha = a[..., 3]/255
    # interior only: the sheets' torn paper edges and soft alpha rim are discarded
    core = np.asarray(Image.fromarray((alpha > .97).astype('uint8')*255).filter(ImageFilter.MinFilter(11))) > 0
    return a[..., :3], core
def relief_of(mid, hp=7.0):
    rgb, core = swatch(mid)
    lum = rgb @ [.299, .587, .114]; mean = lum[core].mean()
    hpl = lum - blur(lum, hp); hpl[~core] = 0
    chroma = rgb - lum[..., None]; ch = chroma - blur(chroma, hp*2); ch[~core] = 0
    sd = hpl[core].std() + 1e-6
    return hpl/sd, ch/sd, core
_cache = {}
def bank(mids, hp):
    k = (tuple(mids), hp)
    if k not in _cache: _cache[k] = [relief_of(m, hp) for m in mids]
    return _cache[k]

def quilt(shape, mids, scale, seed, tile=96, hp=7.0, angle=None):
    """Quilt feathered crops of swatch relief to cover `shape` (h,w). Returns lum field (unit std) and chroma field (h,w,3)."""
    H, W = shape; rng = np.random.default_rng(seed); B = bank(mids, hp)
    lum = np.zeros((H, W)); ch = np.zeros((H, W, 3)); wsum = np.zeros((H, W)) + 1e-6
    yy, xx = np.mgrid[0:tile, 0:tile]; win = (np.sin(np.pi*(yy+.5)/tile)*np.sin(np.pi*(xx+.5)/tile))**2   # feather
    step = int(tile*.55)
    for y in range(-tile//2, H, step):
        for x in range(-tile//2, W, step):
            hpl, c, core = B[rng.integers(len(B))]
            sw = int(tile/scale)   # swatch pixels covered by one tile
            sh_, sw_ = hpl.shape
            if sw >= min(sh_, sw_) - 4: sw = min(sh_, sw_) - 5
            for _ in range(30):    # a crop wholly inside the painted interior
                sy = rng.integers(0, sh_-sw); sx = rng.integers(0, sw_-sw)
                if core[sy:sy+sw, sx:sx+sw].mean() > .98: break
            else: continue
            cl = Image.fromarray(hpl[sy:sy+sw, sx:sx+sw].astype('float32'), 'F').resize((tile, tile), Image.LANCZOS)
            cc = np.stack([np.asarray(Image.fromarray(c[sy:sy+sw, sx:sx+sw, i].astype('float32'), 'F').resize((tile, tile), Image.LANCZOS)) for i in range(3)], -1)
            cl = np.asarray(cl)
            ang = rng.integers(4) if angle is None else None
            if angle is None:
                cl = np.rot90(cl, ang); cc = np.rot90(cc, ang)
            if rng.random() < .5: cl = cl[:, ::-1]; cc = cc[:, ::-1]
            ys, xs = max(0, y), max(0, x); ye, xe = min(H, y+tile), min(W, x+tile)
            if ye <= ys or xe <= xs: continue
            sub = (slice(ys-y, ye-y), slice(xs-x, xe-x)); tgt = (slice(ys, ye), slice(xs, xe))
            lum[tgt] += cl[sub]*win[sub]; ch[tgt] += cc[sub]*win[sub][..., None]; wsum[tgt] += win[sub]
    lum /= wsum; ch /= wsum[..., None]
    return lum/ (lum.std()+1e-6), ch

def calm_of(rgb, s=2.0, ref=9.0):
    """1 where the plate is smooth at stroke scale, falling to 0 where it already carries strong detail (so existing painted detail is never doubled)."""
    lum = rgb @ [.299, .587, .114]
    g = np.hypot(*np.gradient(blur(lum, s))); e = blur(g, 6)
    return np.clip(1 - e/ref, 0, 1)**1.0
def affinity(rgb, kind):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = rgb.max(-1); mn = rgb.min(-1); sat = (mx-mn)/(mx+1e-6); val = mx/255
    ease = lambda v: np.clip(v, 0, 1)**2*(3-2*np.clip(v, 0, 1))
    if kind == 'any': a = np.ones_like(sat)
    elif kind == 'stone': a = ease((.55-sat)/.3)*ease((.8-val)/.25)*ease((val-.08)/.15)
    elif kind == 'green': a = ease((g-b-6)/30)*ease((g-r+25)/40)
    elif kind == 'warm': a = ease((r-b-10)/40)*ease((val-.25)/.2)
    elif kind == 'bark': a = ease((r-b-6)/30)*ease((.75-val)/.3)
    elif kind == 'cloud': a = ease((val-.62)/.2)*ease((.35-sat)/.25)    # lit cloud, not blue sky
    elif kind == 'teal': a = ease((b-r-6)/30)
    else: raise ValueError(kind)
    return blur(a, 2)

def refine(plate, regions, seedbase=1):
    """regions: dicts(poly or box in plate px, mids, kind, gain, scale, near/far depth ramp (y0->gain0, y1->gain1), hp, chroma)."""
    rgb = np.asarray(Image.open(plate).convert('RGB'), float); H, W = rgb.shape[:2]; out = rgb.copy()
    calm = calm_of(rgb); report = []
    for i, r in enumerate(regions):
        m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
        if 'box' in r: d.rectangle(r['box'], fill=255)
        else: d.polygon([tuple(p) for p in r['poly']], fill=255)
        m = np.asarray(m.filter(ImageFilter.GaussianBlur(r.get('feather', 10))), float)/255
        for hole in r.get('holes', []):
            h = Image.new('L', (W, H), 0); ImageDraw.Draw(h).polygon([tuple(p) for p in hole], fill=255)
            m *= 1 - np.asarray(h.filter(ImageFilter.GaussianBlur(4)), float)/255
        w = m*affinity(rgb, r['kind'])
        y0, y1 = r.get('ramp', (0, H)); g0, g1 = r.get('ramp_gain', (1, 1))
        yy = np.clip((np.arange(H)-y0)/(max(1, y1-y0)), 0, 1)[:, None]
        depth = g0 + (g1-g0)*yy
        ys, xs = np.nonzero(w > .02)
        if len(ys) == 0: report.append((i, r['kind'], 0)); continue
        y0b, y1b, x0b, x1b = ys.min(), ys.max()+1, xs.min(), xs.max()+1
        lum, ch = quilt((y1b-y0b, x1b-x0b), r['mids'], r.get('scale', .6), seedbase*1000+i, hp=r.get('hp', 7.0))
        sl = (slice(y0b, y1b), slice(x0b, x1b))
        # Edge-preserving base: the plate keeps its form, colour and every silhouette; its own fine (photographic) detail is partly
        # replaced by the swatch's knife structure (detail_keep = share of the plate's fine detail that stays).
        keep = r.get('detail_keep', 1.0)
        base = rgb[sl]
        if keep < 1:
            f = np.ascontiguousarray(base, dtype=np.float32)
            for _ in range(r.get('smooth_passes', 2)): f = cv2.bilateralFilter(f, 0, r.get('sigma_color', 30), r.get('sigma_space', 5))
            low = f.astype(float); fine = base - low
        else: low = base; fine = 0*base
        gain = r.get('gain', .22)*w[sl]*depth[y0b:y1b]*(r.get('calm_floor', .25) + (1-r.get('calm_floor', .25))*calm[sl])
        wm = np.clip(w[sl]*2, 0, 1)[..., None]
        painted = low*(1 + gain[..., None]*lum[..., None]) + keep*fine + r.get('chroma', .35)*gain[..., None]*ch*40
        out[sl] = out[sl]*(1-wm) + painted*wm
        report.append((i, r['kind'], round(float(gain.mean()), 4)))
    return Image.fromarray(np.clip(out, 0, 255).astype('uint8')), report
