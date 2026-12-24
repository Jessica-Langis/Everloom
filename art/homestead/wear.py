"""10F.5B. Structural wear layers for every perspective.

Each layer is a transparent overlay registered to ONE view's plate. Procedural textures
(moss, stain, cracks, roof openings, chimney loss, masonry breach) are authored in a
canonical rectangle and mapped onto the surveyed quad of that component with a true
perspective transform. Doors, windows, gates and rubble come from the owner's sheets.
The engine only chooses alphas from the live component conditions; nothing is baked per era.
Surveys are in the owner painting's own pixel coordinates and are carried to the plate with
the registration matrix from plates.json.
"""
import sys, json, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, str(Path(__file__).parent))
from register import pushpull

ROOT = Path(__file__).resolve().parents[2]

# ---- surveys in painting coordinates --------------------------------------------------------
SURVEY = {
 'homestead': dict(
   roof=[(705,232),(1222,168),(1185,386),(558,414)], chimney=(1217,88,1334,190),
   front=[(558,414),(1185,386),(1190,640),(555,660)],
   gable=[(1222,168),(1331,190),(1471,404),(1486,556),(1190,556),(1185,386)],
   windows=[(675,440,750,535),(1264,433,1350,540)], door=(868,436,976,650), gate=(446,450,570,580),
   rubble=[(1400,640),(1190,650),(600,690)], ground=700),
 'coast': dict(
   roof=[(953,463),(1198,434),(1177,555),(873,570)], chimney=(1198,374,1262,445),
   front=[(873,570),(1177,555),(1180,690),(870,700)],
   gable=[(1198,434),(1262,445),(1330,550),(1330,636),(1180,636),(1177,555)],
   windows=[(940,580,984,632),(1232,576,1280,628)], door=(1016,588,1072,682), gate=None,
   rubble=[(1300,650),(1180,665)], ground=720),
 'tapestry': dict(plate=True,
   roof=[(880,586),(965,585),(950,627),(853,626)], chimney=(956,567,977,588),
   front=[(855,626),(947,626),(947,670),(853,670)],
   gable=[(965,586),(1005,628),(1005,640),(1005,661),(947,661),(947,626)],
   windows=[(870,630,881,644),(896,628,915,651),(959,630,976,650)], door=(916,639,931,671), gate=None, rubble=[], ground=670),
 'panorama': dict(plate=True,
   roof=[(659,474),(721,472),(722,497),(634,506)], chimney=(715,457,732,475),
   front=[(634,506),(717,505),(717,542),(634,542)],
   gable=[(721,473),(757,507),(757,520),(757,537),(717,542),(717,505)],
   windows=[(647,509,657,520),(669,508,683,525),(719,508,732,525)], door=(683,514,696,542), gate=None, rubble=[], ground=542),
}

def homography(src, dst):
    A = []; b = []
    for (x, y), (u, v) in zip(src, dst):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    return np.linalg.solve(np.array(A, float), np.array(b, float))

def to_quad(tex, quad, ss=1):
    """Perspective-map an RGBA texture (canonical rect) onto a quad (TL, TR, BR, BL) in plate px.
    Returns (RGBA crop, (x, y))."""
    q = np.array(quad, float)
    x0, y0 = np.floor(q.min(0)).astype(int) - 2; x1, y1 = np.ceil(q.max(0)).astype(int) + 2
    w, h = tex.size
    local = q - [x0, y0]
    coef = homography(local, [(0, 0), (w, 0), (w, h), (0, h)])   # output px -> texture px
    pm = tex.convert('RGBA')
    # premultiply to avoid dark fringes while resampling
    arr = np.asarray(pm).astype(float); arr[..., :3] *= arr[..., 3:] / 255
    chans = [Image.fromarray(arr[..., i].astype('float32'), 'F').transform((x1 - x0, y1 - y0), Image.PERSPECTIVE, tuple(coef), Image.BICUBIC) for i in range(4)]
    out = np.stack([np.asarray(c) for c in chans], -1)
    a = out[..., 3:4].clip(0, 255)
    rgb = np.where(a > 0.5, out[..., :3] / np.maximum(a / 255, 1e-3), 0)
    res = np.concatenate([rgb.clip(0, 255), a], -1).astype('uint8')
    return Image.fromarray(res, 'RGBA'), (int(x0), int(y0))

def noise(w, h, scale, seed, octaves=4):
    rng = np.random.default_rng(seed); out = np.zeros((h, w)); amp = 1.0; tot = 0
    for o in range(octaves):
        g = max(2, int(max(w, h) / (scale / 2 ** o)))
        small = rng.random((g * h // max(w, h) + 2, g * w // max(w, h) + 2)).astype('float32')
        out += amp * np.asarray(Image.fromarray(small, 'F').resize((w, h), Image.BICUBIC)); tot += amp; amp *= .5
    out /= tot
    return (out - out.min()) / (out.max() - out.min())

def rgba(color, alpha):
    a = (np.clip(alpha, 0, 1) * 255).astype('uint8')
    arr = np.zeros(alpha.shape + (4,), 'uint8'); arr[..., :3] = color; arr[..., 3] = a
    return Image.fromarray(arr, 'RGBA')

def jag(cx, cy, rx, ry, n, rng, spread=.28):
    pts = []
    for i in range(n):
        t = 2 * np.pi * i / n
        r = 1 + rng.uniform(-spread, spread)
        pts.append((cx + rx * r * np.cos(t), cy + ry * r * np.sin(t)))
    return pts

# ---- painted materials (10H.5) --------------------------------------------------------------
# Damage and repair are cut from the same impasto material atlas as the other landmarks
# (art/structure/materials.webp), so they share its brushwork instead of flat vector shapes.
_CELLS = json.loads(re.search(r'structureCells=(\{.*?\})', (ROOT / 'engine/structure-cells.mjs').read_text()).group(1))
_ATLAS = Image.open(ROOT / 'art/structure/materials.webp').convert('RGBA')
def mat(name, size=None):
    x, y, w, h = _CELLS[name]
    img = _ATLAS.crop((x, y, x + w, y + h))
    return img.resize(size, Image.LANCZOS) if size else img
def tiled(name, W, H, scale, seed=0):
    """Cover W x H with a material, mirroring alternate tiles so no seam repeats."""
    cell = mat(name); cell = cell.resize((max(1, int(cell.width * scale)), max(1, int(cell.height * scale))), Image.LANCZOS)
    out = Image.new('RGBA', (W, H)); rng = np.random.default_rng(seed)
    for j, y in enumerate(range(0, H, cell.height)):
        for i, x in enumerate(range(-int(rng.integers(0, cell.width)), W, cell.width)):
            out.paste(cell.transpose(Image.FLIP_LEFT_RIGHT) if (i + j) % 2 else cell, (x, y))
    return out
def cut(tex, mask):
    out = tex.copy()
    a = np.asarray(out.getchannel('A'), float) * np.asarray(mask, float) / 255
    out.putalpha(Image.fromarray(a.clip(0, 255).astype('uint8')))
    return out
def blobs(W, H, spots, seed, soft=1.2, spread=.3):
    ss = 2; rng = np.random.default_rng(seed)
    m = Image.new('L', (W * ss, H * ss), 0); d = ImageDraw.Draw(m)
    for (u, v, rx, ry) in spots:
        d.polygon(jag(u * W * ss, v * H * ss, rx * ss, ry * ss, 13, rng, spread), fill=255)
    return m.filter(ImageFilter.GaussianBlur(soft * ss)).resize((W, H), Image.LANCZOS)
def shaded(img, mask, lip=(34, 22, 14), lit=(226, 160, 104), depth=5):
    """A broken edge: shadow under the upper lip, a lit lower lip."""
    m = np.asarray(mask, float) / 255
    top = np.clip(m - np.roll(m, depth, 0), 0, 1); low = np.clip(m - np.roll(m, -depth // 2 - 1, 0), 0, 1)
    a = np.asarray(img, float).copy()
    for edge, col, k in ((top, lip, .9), (low, lit, .7)):
        a[..., :3] = a[..., :3] * (1 - edge[..., None] * k) + np.array(col) * edge[..., None] * k
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def sprite(canvas, name, cx, base, height, flip=False, turn=0, upturn=False):
    img = mat(name); w = max(1, int(img.width * height / img.height))
    img = img.resize((w, max(1, int(height))), Image.LANCZOS)
    if flip: img = img.transpose(Image.FLIP_LEFT_RIGHT)
    if upturn: img = img.transpose(Image.FLIP_TOP_BOTTOM)
    if turn: img = img.rotate(turn, Image.BICUBIC, expand=True)
    canvas.alpha_composite(img, (int(cx - img.width / 2), int(base - img.height)))

RW, RH = 720, 240
SLIPPED = [(.12, .30, 17, 12), (.23, .74, 14, 16), (.37, .18, 20, 9), (.47, .66, 12, 14), (.63, .24, 16, 11),
           (.71, .80, 22, 10), (.79, .52, 11, 15), (.91, .68, 15, 12), (.06, .60, 12, 11), (.55, .88, 18, 9)]
def roof_tone():
    # Neglected tiles: grime that runs with the slope, and slipped tiles showing shadow.
    n = noise(RW, RH, 150, 11); v = np.linspace(0, 1, RH)[:, None]
    grime = rgba((66, 56, 44), np.clip((n - .34) * 1.8, 0, 1) * (.42 + .38 * v))
    m = blobs(RW, RH, SLIPPED, 12, .6, .2)
    gaps = shaded(cut(tiled('rafters', RW, RH, .55, 3), m), m)
    dark = np.asarray(gaps, float); dark[..., :3] *= .42
    grime.alpha_composite(Image.fromarray(dark.astype('uint8'), 'RGBA'))
    return grime
def roof_moss():
    n = noise(RW, RH, 70, 21); v = np.linspace(0, 1, RH)[:, None]; u = np.linspace(0, 1, RW)[None]
    a = np.clip((n * (.7 + .55 * v) + (1 - u) * .14 - .52) * 4.2, 0, 1)
    return cut(tiled('roofMoss', RW, RH, .62, 5), Image.fromarray((a * 235).astype('uint8')))
def holes(spec, seed):
    spots = [(u, v, w / 2 * 1.12, h / 2 * 1.12) for (u, v, w, h) in spec]
    m = blobs(RW, RH, spots, seed, .5)
    # Laths and rafters over the dark of the loft; the widest openings show the whole frame.
    under = Image.new('RGBA', (RW, RH), (22, 15, 10, 255))
    under.alpha_composite(tiled('rafters', RW, RH, .8, seed))
    a = np.asarray(under, float); a[..., :3] *= .72
    hole = shaded(cut(Image.fromarray(a.astype('uint8'), 'RGBA'), m), m, depth=8)
    # A ring of loosened, broken tiles round each opening.
    ring = blobs(RW, RH, [(u, v, rx * 1.45, ry * 1.55) for (u, v, rx, ry) in spots], seed + 1, .6, .42)
    ring = Image.fromarray(np.clip(np.asarray(ring, int) - np.asarray(m, int), 0, 255).astype('uint8'))
    loose = cut(tiled('roofHole', RW, RH, .7, seed + 2), ring)
    loose.alpha_composite(hole)
    return loose

HOLES = {
 1: [(.66, .46, 62, 44)],
 2: [(.30, .62, 74, 56), (.84, .36, 52, 40), (.50, .30, 46, 34)],
 3: [(.58, .52, 210, 130), (.22, .5, 118, 86), (.88, .62, 84, 62), (.40, .22, 76, 50)],
}

def fresh_roof():
    # Partial repairs: irregular patches of new tile over the three opening sites.
    spots = [(u, v, w * .66, h * .7) for k in (1, 2, 3) for (u, v, w, h) in HOLES[k]]
    spots = [(u, v, min(rx, 100), min(ry, 68)) for (u, v, rx, ry) in spots]
    m = blobs(RW, RH, spots, 5, .5, .24)
    return shaded(cut(tiled('roofNew', RW, RH, .62, 9), m), m, lit=(240, 188, 130), depth=4)

WW, WH = 640, 220
def wall_stain():
    n = noise(WW, WH, 90, 31); streak = noise(WW, WH // 8, 16, 32, 2); streak = np.asarray(Image.fromarray(streak.astype('float32'), 'F').resize((WW, WH), Image.BICUBIC))
    v = np.linspace(0, 1, WH)[:, None]
    a = np.clip((streak - .42) * 2.4, 0, 1) * (1 - v) * .7 + np.clip((n - .42) * 1.7, 0, 1) * .42 * v
    return rgba((52, 42, 30), a)
def wall_moss():
    # Ivy and creeper climbing from the foot of the wall.
    img = Image.new('RGBA', (WW, WH)); rng = np.random.default_rng(41)
    for i, u in enumerate((.09, .16, .29, .55, .63, .84, .91)):
        sprite(img, 'ivy', u * WW, WH - 2, WH * (.34 + .42 * rng.random()), flip=bool(i % 2), upturn=True)
    return img
def wall_cracks():
    img = Image.new('RGBA', (WW * 2, WH * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(img); rng = np.random.default_rng(51)
    for (x, y, ln) in [(.18, .22, 130), (.52, .08, 170), (.78, .26, 140), (.36, .52, 100), (.92, .1, 120)]:
        px, py = x * WW * 2, y * WH * 2
        for i in range(9):
            nx, ny = px + rng.uniform(-18, 18) * 2, py + rng.uniform(10, ln / 6) * 2
            wide = max(2, 9 - i)
            d.line([(px + 3, py + 2), (nx + 3, ny + 2)], fill=(236, 216, 180, 150), width=wide)
            d.line([(px, py), (nx, ny)], fill=(28, 20, 14, 240), width=wide); px, py = nx, ny
    return img.filter(ImageFilter.GaussianBlur(.9)).resize((WW, WH), Image.LANCZOS)
def fresh_wall():
    m = blobs(WW, WH, [(.37, .42, 62, 46), (.12, .30, 42, 36), (.82, .66, 54, 40)], 62, .5, .22)
    return shaded(cut(tiled('stoneRepaired', WW, WH, .7, 4), m), m, lit=(244, 226, 188), depth=4)
def wall_breach(seed=61):
    m = blobs(WW, WH, [(.37, .40, 52, 40), (.11, .28, 36, 30), (.80, .70, 44, 34)], seed, .5, .42)
    a = np.asarray(tiled('missing', WW, WH, .62, seed), float); a[..., :3] *= .7
    return shaded(cut(Image.fromarray(a.astype('uint8'), 'RGBA'), m), m, depth=9)
def foundation():
    # Stones shed from the footing, and growth taking hold among them.
    img = Image.new('RGBA', (WW, WH))
    for u, h in ((.09, 62), (.31, 40), (.74, 54), (.91, 44)):
        sprite(img, 'rubble', u * WW, WH - 2, h)
    for i, u in enumerate((.16, .24, .43, .6, .68, .84)):
        sprite(img, ('tuft', 'fern', 'mound')[i % 3], u * WW, WH - 2, 46 + 10 * (i % 2), flip=bool(i % 2))
    return img
def reclaimed():
    # The garden and doorstep given back to bramble and fern.
    img = Image.new('RGBA', (WW, WH)); rng = np.random.default_rng(91)
    names = ('bramble', 'leafy', 'fern', 'tuft', 'mound')
    for i in range(22):
        u = .09 + .82 * (i + rng.uniform(-.3, .3)) / 21
        sprite(img, names[int(rng.integers(0, 5))], u * WW, WH - rng.uniform(2, 28), rng.uniform(38, 82), flip=bool(rng.integers(0, 2)))
    return img
def supports():
    # Two raking timber shores against the failing wall.
    img = Image.new('RGBA', (300, 320)); grain = tiled('timberNew', 300, 320, .5, 2)
    m = Image.new('L', (900, 960), 0); d = ImageDraw.Draw(m)
    for a, b in (((40, 312), (204, 66)), ((118, 316), (262, 118))):
        d.line([(a[0] * 3, a[1] * 3), (b[0] * 3, b[1] * 3)], fill=255, width=54)
        d.line([(b[0] * 3 - 70, b[1] * 3), (b[0] * 3 + 50, b[1] * 3 - 34)], fill=255, width=46)
        d.ellipse([a[0] * 3 - 46, a[1] * 3 - 20, a[0] * 3 + 46, a[1] * 3 + 24], fill=255)
    m = m.resize((300, 320), Image.LANCZOS)
    g = np.asarray(grain, float); g[..., :3] *= .82
    img.alpha_composite(shaded(cut(Image.fromarray(g.astype('uint8'), 'RGBA'), m), m, lit=(232, 190, 130), depth=4))
    return img.transpose(Image.FLIP_LEFT_RIGHT)

CW, CH = 150, 150
def chimney_moss():
    n = noise(CW, CH, 20, 71)
    return rgba((78, 98, 42), np.clip((n - .4) * 2.4, 0, 1) * .7)
def chimney_cracks():
    img = Image.new('RGBA', (CW * 3, CH * 3), (0, 0, 0, 0)); d = ImageDraw.Draw(img); rng = np.random.default_rng(81)
    for x in (.3, .64):
        px, py = x * CW * 3, .1 * CH * 3
        for i in range(10):
            nx, ny = px + rng.uniform(-10, 10) * 3, py + rng.uniform(6, 14) * 3
            d.line([(px, py), (nx, ny)], fill=(26, 20, 14, 235), width=4); px, py = nx, ny
    return img.filter(ImageFilter.GaussianBlur(1)).resize((CW, CH), Image.LANCZOS)

# ---- keyed sprites from the parchment sheet ---------------------------------------------------
def key_sprite(sheet, box, thr=46, soft=30):
    x0, y0, x1, y1 = box
    sub = sheet[y0:y1, x0:x1].astype(float)
    ring = np.concatenate([sub[:3].reshape(-1, 3), sub[-3:].reshape(-1, 3), sub[:, :3].reshape(-1, 3), sub[:, -3:].reshape(-1, 3)])
    d = np.sqrt(((sub - np.median(ring, 0)) ** 2).sum(-1))
    a = np.clip((d - thr) / soft, 0, 1)
    alpha = Image.fromarray((a * 255).astype('uint8'))
    alpha = alpha.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))   # close pin-holes
    alpha = Image.fromarray(np.maximum(np.asarray(alpha), (a * 255).astype('uint8')))
    out = Image.fromarray(np.dstack([sub, np.asarray(alpha)]).astype('uint8'), 'RGBA')
    bb = out.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
    return out.crop(bb)

def build(view, src, build_dir, out, rng_seed=7):
    sv = SURVEY[view]
    plates = {p['view']: p for p in json.loads((build_dir / 'plates.json').read_text())}
    m = np.array(plates[view]['matrix']) if not sv.get('plate') else np.array([[1., 0, 0], [0, 1., 0]])
    P = lambda pt: tuple((m[:, :2] @ np.array(pt, float)) + m[:, 2])
    quad = lambda q: [P(p) for p in q]
    sheet = np.asarray(Image.open(src / 'a/Everloom Homestead Restoration Asset Sheet-1.png').convert('RGB'))
    bg = np.load(build_dir / f'bg_{view}.npy')
    layers = {}
    def put(lid, part, img_pos, rule):
        img, (x, y) = img_pos
        if img.getchannel('A').getbbox() is None: return
        layers[lid] = dict(part=part, img=img, x=x, y=y, **rule)

    S = m[0, 0]  # plate px per painting px (uniform scale)
    # roof (condition of cottage.roof): tone -> moss -> openings
    put('roofTone', 'roof', to_quad(roof_tone(), quad(sv['roof'])), dict(on=.92, full=.55))
    put('roofMoss', 'roof', to_quad(roof_moss(), quad(sv['roof'])), dict(on=.84, full=.45))
    for k, (on, full) in {1: (.66, .5), 2: (.52, .36), 3: (.38, .18)}.items():
        put(f'roofOpen{k}', 'roof', to_quad(holes(HOLES[k], 90 + k), quad(sv['roof'])), dict(on=on, full=full))
    put('roofFresh', 'roof', to_quad(fresh_roof(), quad(sv['roof'])), dict(on=-1, full=-1, kind='fresh'))
    # masonry: front wall and gable share the masonry condition
    for nm, tex, rule in [('wallStain', wall_stain(), dict(on=.9, full=.55)), ('wallMoss', wall_moss(), dict(on=.8, full=.4)),
                          ('wallCracks', wall_cracks(), dict(on=.62, full=.4)), ('wallBreach', wall_breach(), dict(on=.46, full=.26))]:
        put(nm + 'F', 'masonry', to_quad(tex, quad(sv['front'])), rule)
        g = sv['gable']; gq = [g[0], g[1], g[-2] if len(g) > 4 else g[2], g[-1]]
        put(nm + 'G', 'masonry', to_quad(tex.transpose(Image.FLIP_LEFT_RIGHT), quad([g[0], g[1], g[3], g[-1]])), rule)
    put('wallFreshF', 'masonry', to_quad(fresh_wall(), quad(sv['front'])), dict(on=-1, full=-1, kind='fresh'))
    put('wallFreshG', 'masonry', to_quad(fresh_wall().transpose(Image.FLIP_LEFT_RIGHT), quad([sv['gable'][0], sv['gable'][1], sv['gable'][3], sv['gable'][-1]])), dict(on=-1, full=-1, kind='fresh'))
    # footing, shores, returning growth and damaged shutters (10H.5)
    front = sv['front']
    fx0, fx1 = front[0][0], front[1][0]; foot = max(front[2][1], front[3][1]); tall = foot - min(front[0][1], front[1][1])
    band = lambda x0, x1, up, down: quad([(x0, foot - up), (x1, foot - up), (x1, foot + down), (x0, foot + down)])
    gx = max(p[0] for p in sv['gable'])
    put('footing', 'masonry', to_quad(foundation(), band(fx0 - .05 * (fx1 - fx0), gx, tall * .34, tall * .06)), dict(on=.84, full=.5))
    put('overgrowth', 'masonry', to_quad(reclaimed(), band(fx0 - .14 * (fx1 - fx0), gx + .1 * (fx1 - fx0), tall * .62, tall * .2)), dict(on=.66, full=.36))
    put('shores', 'masonry', to_quad(supports(), quad([(gx - tall * .42, foot - tall * .86), (gx + tall * .2, foot - tall * .86), (gx + tall * .2, foot - tall * .02), (gx - tall * .42, foot - tall * .02)])), dict(on=.56, full=.4))
    for i, (x0, y0, x1, y1) in enumerate(sv['windows']):
        leaf = mat('shutterBoarded'); leaf = leaf.crop((0, 0, leaf.width // 2, leaf.height)).rotate(-9 if i % 2 else 8, Image.BICUBIC, expand=True)
        ww = x1 - x0
        q = quad([(x0 - ww * .62, y0 - ww * .04), (x0 + ww * .02, y0 - ww * .04), (x0 + ww * .02, y1 + ww * .2), (x0 - ww * .62, y1 + ww * .2)])
        put(f'win{i}Shutter', 'windows', to_quad(leaf, q), dict(on=.64, full=.44, slot=i))
    # chimney
    cx0, cy0, cx1, cy1 = sv['chimney']
    cq = quad([(cx0, cy0), (cx1, cy0), (cx1, cy1), (cx0, cy1)])
    put('chimneyMoss', 'chimney', to_quad(chimney_moss(), cq), dict(on=.88, full=.5))
    put('chimneyCracks', 'chimney', to_quad(chimney_cracks(), cq), dict(on=.6, full=.35))
    # windows (sheet states: weathered, cracked, broken)
    wins = {'weathered': (212, 715, 275, 808), 'cracked': (302, 715, 370, 808), 'broken': (390, 715, 462, 808)}
    for state, (on, full) in {'weathered': (.7, .5), 'cracked': (.5, .34), 'broken': (.36, .2)}.items():
        spr = key_sprite(sheet, wins[state])
        for i, (x0, y0, x1, y1) in enumerate(sv['windows']):
            pad = .14 * (x1 - x0)
            q = quad([(x0 - pad, y0 - pad), (x1 + pad, y0 - pad), (x1 + pad, y1 + pad * 1.3), (x0 - pad, y1 + pad * 1.3)])
            put(f'win{i}{state.title()}', 'windows', to_quad(spr, q), dict(on=on, full=full, slot=i))
    # door (sheet states: weathered, damaged, broken)
    dx0, dy0, dx1, dy1 = sv['door']
    # explicit door boxes on the sheet (x ranges measured on the parchment sheet)
    door_boxes = {'weathered': (603, 714, 678, 810), 'damaged': (698, 714, 772, 810), 'broken': (794, 714, 868, 810)}
    for state, (on, full) in {'weathered': (.72, .55), 'damaged': (.5, .34), 'broken': (.34, .16)}.items():
        spr = key_sprite(sheet, door_boxes[state])
        q = quad([(dx0, dy0), (dx1, dy0), (dx1, dy1), (dx0, dy1)])
        put('door' + state.title(), 'door', to_quad(spr, q), dict(on=on, full=full))
    # gate: background patch + sheet states
    if sv.get('gate'):
        # the gate belongs to the original Homestead plate, so its rectangle is in plate pixels
        gx0, gy0, gx1, gy1 = sv['gate']
        # Sheet gate sprites carry their own posts, which double the plate's posts, and a synthetic
        # gap fill reads muddy, so gate decline is expressed as weathering of the plate's own gate.
        gq = quad_plate = [(gx0 + 24, gy0 + 4), (gx1 - 2, gy0 + 4), (gx1 - 2, gy1 - 6), (gx0 + 24, gy1 - 6)]
        put('gateTone', 'gate', to_quad(roof_tone().resize((300, 300)), gq), dict(on=.86, full=.5))
        put('gateMoss', 'gate', to_quad(roof_moss().resize((300, 300)), gq), dict(on=.74, full=.35))
        put('gateRot', 'gate', to_quad(wall_cracks().resize((300, 300)), gq), dict(on=.5, full=.25))
    return layers

def pack(view, layers, out):
    PAD = 2; W = 2048; x = y = rowh = 0; cells = {}; items = []
    for lid, L in layers.items():
        w, h = L['img'].size
        if x + w + PAD > W: x = 0; y += rowh + PAD; rowh = 0
        items.append((L['img'], x, y)); cells[lid] = dict(rect=[x, y, w, h], at=[L['x'], L['y']], part=L['part'], on=L['on'], full=L['full'], **{k: L[k] for k in ('slot', 'kind') if k in L})
        x += w + PAD; rowh = max(rowh, h)
    atlas = Image.new('RGBA', (W, y + rowh + PAD), (0, 0, 0, 0))
    for img, ax, ay in items: atlas.paste(img, (ax, ay))
    atlas.save(out / f'wear-{view}.png', optimize=True)
    atlas.save(out / f'wear-{view}.webp', quality=93, method=6)
    return cells

if __name__ == '__main__':
    src, bdir, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    allcells = {}
    for v in (sys.argv[4:] or list(SURVEY)):
        layers = build(v, src, bdir, out)
        allcells[v] = pack(v, layers, out)
        print(v, len(layers), 'layers')
    (out / 'wear-cells.json').write_text(json.dumps(allcells))
