#!/usr/bin/env python3
"""10G.6 preparation of the five oak/woodland/water sheets supplied after 10G.4B.
Extends the 10G.4B approach (crop of owner pixels, alpha from the sheet, no recolour, no sharpening); the registry stays
separate (reference/10G.6/registry.json) so the 252-material 10G.4B library and its check stay untouched.
Sheets with real alpha (water, oak, dappled light): connected bodies of alpha>64 inside their grid cell.
Sheets whose alpha is a ~25% haze over a painted backdrop (bark, floor): body = alpha>=200, cut apart along column minima,
eroded 2 px, soft 1.2 px edge. python3 reference/10G.6/prepare.py"""
import json, hashlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / '10G.4B'))
from seg import dilate, erode, flood, label
ROOT = Path(__file__).resolve().parents[2]; PKG = ROOT / 'reference/10G.6'; SRC = PKG / 'source'; LIB = PKG / 'library'
SHEETS = {
 'oak': ('Impasto Oak Branches and Leaves Asset Sheet.png', 4, 3, 'real', 'trees', ['summer-cluster-large','summer-spray-diagonal','early-autumn-gold-cluster','summer-hanging-branch-right','summer-hanging-branch-left','summer-acorn-cluster','autumn-cluster-orange','autumn-branch-sparse','winter-bare-twig-lichen','spring-bud-catkin-spray','summer-leaf-spray-dark','summer-dense-cluster']),
 'bark': ('Oak Bark and Root Study Sheet.png', 4, 2, 'haze', 'trees', ['limb-curved-left','limb-arch','limb-fork-y','limb-fork-x','root-flare-trunk','roots-ground-a','roots-ground-b','bark-plate-peeling']),
 'light': ('Woodland Dappled Light Elements.png', 4, 2, 'real', 'atmosphere', ['shaft-leaves-a','shaft-leaves-b','dapple-grass','dapple-litter-path','light-pool-bright','dapple-litter-grass','dapple-stones','dapple-shadow-leaf']),
 'floor': ('Woodland Floor Material Clusters.png', 4, 2, 'haze', 'terrain', ['litter-oak-dry','litter-oak-wet','acorns-and-leaf','twigs-and-litter','humus-dark','humus-moss-strips','moss-rocks','litter-on-moss']),
 'water': ('Forest Water Elements Sprite Sheet.png', 4, 2, 'real', 'water', ['stream-fern-rocks','cascade-rocks','pond-reflection-reeds','shallows-rocks','lilypad-pond','reeds-iris-rock','rapids-rocks','waterfall-ivy']),
}
FLAGS = {  # technical readiness (visual quality is judged separately): opaque olive backdrop survives inside or around the body
 'bark.limb-curved-left': 'olive sheet backdrop between foliage and limb; not separable by alpha',
 'bark.limb-arch': 'olive sheet backdrop between foliage and limb; not separable by alpha',
 'bark.limb-fork-y': 'olive sheet backdrop between foliage and limb; not separable by alpha',
 'bark.limb-fork-x': 'olive sheet backdrop between foliage and limb; touches sheet edge',
 'floor.acorns-and-leaf': 'ochre sheet backdrop around free-form body; needs a matte',
 'floor.twigs-and-litter': 'ochre sheet backdrop around free-form body; needs a matte'}
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def cuts(mask, n, W):
    xs = []
    proj = mask.sum(0).astype(float); proj = np.convolve(proj, np.ones(15) / 15, mode='same')
    for k in range(1, n):
        c = W * k // n; lo, hi = c - 70, c + 70
        xs.append(lo + int(np.argmin(proj[lo:hi])))
    return [0] + xs + [W]
def bodies(a, mode, rect_cols, rows, W, H):
    out = {}
    if mode == 'real':
        m = a > 64
    else:
        m = a >= 170
        m = dilate(erode(m, 2), 2)
    for r in range(rows):
        y0, y1 = H * r // rows, H * (r + 1) // rows
        band = m[y0:y1]
        xc = cuts(band, rect_cols, W)
        for c in range(rect_cols):
            sub = np.zeros_like(m); sub[y0:y1, xc[c]:xc[c + 1]] = band[:, xc[c]:xc[c + 1]]
            l2, k = label(sub)
            if not k: continue
            sizes = np.bincount(l2.ravel(), minlength=k + 1)[1:].astype(float); keep = np.isin(l2, [i + 1 for i, s in enumerate(sizes) if s > 0.002 * sub.size and (mode == 'real' or s == sizes.max())])
            if mode == 'real':   # attach detached fragments within 6 px of a body
                near = dilate(keep, 6) & (a > 8) & sub
                keep = keep | near
            out[r * rect_cols + c] = keep
    return out
def build():
    reg = []
    for key, (fn, cols, rows, mode, fam, names) in SHEETS.items():
        im = Image.open(SRC / fn).convert('RGBA'); A = np.asarray(im).copy(); H, W = A.shape[:2]
        for idx, keep in bodies(A[..., 3], mode, cols, rows, W, H).items():
            ys, xs = np.where(keep); bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            crop = A[bb[1]:bb[3], bb[0]:bb[2]].copy(); kp = keep[bb[1]:bb[3], bb[0]:bb[2]]
            if mode == 'real':
                al = crop[..., 3].astype(np.float32); al[~dilate(kp, 2)] = 0
                al[al < 9] = 0; crop[..., 3] = al.astype(np.uint8)
            else:
                outside = flood(np.pad(np.zeros_like(kp), 1, constant_values=True), np.pad(~kp, 1, constant_values=True))[1:-1, 1:-1]
                k2 = erode(~outside, 14)
                al = np.asarray(Image.fromarray((k2 * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)))
                crop[..., 3] = al
            name = names[idx]; flag = FLAGS.get(f'{key}.{name}'); mid = f'acr10g6.{key}.{name}'
            p = LIB / key; p.mkdir(exist_ok=True, parents=True)
            Image.fromarray(crop, 'RGBA').save(p / f'{name}.webp', lossless=True)
            a = crop[..., 3]
            edge = (ys.min() == 0) or (xs.min() == 0) or (ys.max() == H - 1) or (xs.max() == W - 1)
            reg.append(dict(id=mid, family=fam, sheet=fn, sheet_sha256=sha(SRC / fn), cell=idx, rect_xywh=[int(bb[0]), int(bb[1]), int(bb[2] - bb[0]), int(bb[3] - bb[1])],
                            size=[int(crop.shape[1]), int(crop.shape[0])], file=f'library/{key}/{name}.webp', alpha_mode=mode, opaque_share=round(float((a > 250).mean()), 3), touches_sheet_edge=bool(edge), status='needs-matte' if flag else 'prepared', concern=flag, owner_approval='pending'))
    (PKG / 'registry.json').write_text(json.dumps({'note': '10G.6 additions to the material library; 10G.4B registry unchanged', 'count': len(reg), 'materials': reg}, indent=1) + '\n')
    print(len(reg), 'materials')
if __name__ == '__main__': build()
