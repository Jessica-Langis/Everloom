#!/usr/bin/env python3
"""10G.9: build the Ancient Grove botany atlas (art/grove/botany_impasto.png) from approved impasto woodland materials.
From the repository root:  python3 art/grove/prepare_botany.py
Sources (unchanged, hashed into art/grove/botany_impasto.sources.json):
  reference/10G.6/library/oak/*       approved impasto oak sheet (10G.6)
  reference/10G.4B/library/vegetation approved impasto fern sheet (10G.4B)
  art/grass/botany.png cell 3         the bracket fungi, already impasto, copied byte for byte
No filter, tint or sharpening is applied; tiles are only scaled (LANCZOS) and, for the sapling, rotated upright (BICUBIC).
Cell layout (627 px cells, 2 columns): 0 fern clump, 1 hanging oak spray, 2 upright oak sapling, 3 brackets,
row 2: litter leaf, floating oak leaves, falling leaf.  Pivots are exported in PIVOTS and mirrored in the engine."""
import json, hashlib, math
from pathlib import Path
import numpy as np
from PIL import Image
from collections import deque

OAK = Path('reference/10G.6/library/oak'); VEG = Path('reference/10G.4B/library/vegetation')
OLD = Path('art/grass/botany.png'); OUT = Path('art/grove/botany_impasto.png')
CELL = 627
atlas = Image.new('RGBA', (2*CELL, 3*CELL), (0, 0, 0, 0))
piv = {}
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def put(tile, x, y):
    assert x >= 0 and y >= 0 and x+tile.width <= atlas.width and y+tile.height <= atlas.height, (x, y, tile.size)
    atlas.alpha_composite(tile, (x, y))
def ld(p): return Image.open(p).convert('RGBA')
def scaled(im, k): return im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS)

# cell 0: fern clump, base centre on the pivot
f = scaled(ld(VEG/'acr.veg.fern-green-small.webp'), 2.0)
put(f, 313-f.width//2, 565-f.height); piv['fern'] = [313, 565]
# cell 1: hanging oak spray; stem root (tile 6,18) is the pivot
b = scaled(ld(OAK/'summer-hanging-branch-left.webp'), 1.5)
ox, oy = 14, 8; put(b, CELL+ox, oy); piv['spray'] = [CELL+ox+round(6*1.5)-CELL, oy+round(18*1.5)]
# cell 2: oak sapling, the diagonal spray turned upright about its stem root
d = ld(OAK/'summer-spray-diagonal.webp'); root = (40, 325)
ang = 48; r = d.rotate(ang, expand=True, resample=Image.BICUBIC)
cx, cy = d.width/2, d.height/2; rx, ry = root[0]-cx, root[1]-cy
th = math.radians(ang); nx = rx*math.cos(th)+ry*math.sin(th); ny = -rx*math.sin(th)+ry*math.cos(th)
rp = (r.width/2+nx, r.height/2+ny); k = 1.15
r = scaled(r, k); rp = (rp[0]*k, rp[1]*k)
put(r, round(315-rp[0]), CELL+round(552-rp[1])); piv['sapling'] = [315, 552]
# cell 3: brackets, copied from the existing atlas cell
old = ld(OLD); atlas.alpha_composite(old.crop((CELL, CELL, 2*CELL, 2*CELL)), (CELL, CELL)); piv['brackets'] = [315, 295]

# cell 5 (row 2, right): sunlit gold oak cluster, pivot at its centre
g = scaled(ld(OAK/'early-autumn-gold-cluster.webp'), 1.4)
put(g, CELL+30, 2*CELL+160); piv['gold'] = [30+g.width//2, 160+g.height//2]

# row 2: single leaves cut from the approved sparse autumn branch (isolated leaves, own alpha, no twig)
br = ld(OAK/'autumn-branch-sparse.webp')
a = np.array(br)[..., 3] > 128
from PIL import ImageFilter
op = np.array(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9))) > 128
lab = np.zeros(op.shape, int); n = 0
for y in range(op.shape[0]):
    for x in range(op.shape[1]):
        if op[y, x] and not lab[y, x]:
            n += 1; q = deque([(y, x)]); lab[y, x] = n
            while q:
                cy2, cx2 = q.popleft()
                for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    ny2, nx2 = cy2+dy, cx2+dx
                    if 0 <= ny2 < op.shape[0] and 0 <= nx2 < op.shape[1] and op[ny2, nx2] and not lab[ny2, nx2]:
                        lab[ny2, nx2] = n; q.append((ny2, nx2))
def leaf(i):
    m = np.array(Image.fromarray(((lab == i)*255).astype('uint8')).filter(ImageFilter.MaxFilter(11))) > 128
    px = np.array(br).copy(); px[..., 3] = np.where(m & a, px[..., 3], 0)
    ys, xs = np.where(px[..., 3] > 0)
    return Image.fromarray(px).crop((xs.min(), ys.min(), xs.max()+1, ys.max()+1))
leaves = {'litter': leaf(4), 'floatA': leaf(7), 'floatB': leaf(5), 'fall': leaf(3)}
Y = 2*CELL+20
litter = leaves['litter'].resize((161, 208), Image.LANCZOS)      # fills the rectangle the litter stamps read
put(litter, 20, Y); piv['litterCut'] = [20, Y, 161, 208]
x = 220; rects = {}
for key in ('floatA', 'floatB', 'fall'):
    t = leaves[key]; put(t, x, Y); rects[key] = [x, Y, t.width, t.height]; x += t.width+24
piv['leaves'] = rects
atlas.save(OUT, optimize=True)
meta = {'atlas': str(OUT), 'size': list(atlas.size), 'pivots': piv,
        'sources': {str(p): sha(p) for p in [OAK/'summer-hanging-branch-left.webp', OAK/'summer-spray-diagonal.webp', OAK/'autumn-branch-sparse.webp',
                                              VEG/'acr.veg.fern-green-small.webp', OLD]}}
Path('art/grove/botany_impasto.sources.json').write_text(json.dumps(meta, indent=1))
print(json.dumps(piv))
