"""10F.5B. Structural wear layers for every perspective.

Each layer is a transparent overlay registered to ONE view's plate. Procedural textures
(moss, stain, cracks, roof openings, chimney loss, masonry breach) are authored in a
canonical rectangle and mapped onto the surveyed quad of that component with a true
perspective transform. Doors, windows, gates and rubble come from the owner's sheets.
The engine only chooses alphas from the live component conditions; nothing is baked per era.
Surveys are in the owner painting's own pixel coordinates and are carried to the plate with
the registration matrix from plates.json.
"""
import sys, json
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

# ---- canonical textures ---------------------------------------------------------------------
RW, RH = 720, 240
def roof_tone():
    n = noise(RW, RH, 150, 11); v = np.linspace(0, 1, RH)[:, None]
    return rgba((88, 72, 52), np.clip((n - .38) * 1.7, 0, 1) * (.35 + .35 * v))
def roof_moss():
    n = noise(RW, RH, 60, 21); m = noise(RW, RH, 9, 22, 2); v = np.linspace(0, 1, RH)[:, None]; u = np.linspace(0, 1, RW)[None]
    a = np.clip((n * (.7 + .5 * v) + (1 - u) * .15 - .56) * 3.4, 0, 1) * (.6 + .4 * m)
    img = rgba((76, 100, 36), a); arr = np.asarray(img).copy()
    arr[..., 0] = (66 + 40 * m).astype('uint8'); arr[..., 1] = (92 + 36 * m).astype('uint8')
    return Image.fromarray(arr, 'RGBA')
def holes(spec, seed):
    ss = 2; rng = np.random.default_rng(seed)
    img = Image.new('RGBA', (RW * ss, RH * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for (u, v, w, h) in spec:
        cx, cy, rx, ry = u * RW * ss, v * RH * ss, w * ss / 2, h * ss / 2
        poly = jag(cx, cy, rx, ry, 11, rng)
        d.polygon(poly, fill=(26, 18, 12, 255))
        # rafters and laths seen through the opening
        mask = Image.new('L', img.size, 0); ImageDraw.Draw(mask).polygon(poly, fill=255)
        tex = Image.new('RGBA', img.size, (0, 0, 0, 0)); td = ImageDraw.Draw(tex)
        step = int(26 * ss)
        for x in range(int(cx - rx) - step, int(cx + rx) + step, step):
            td.rectangle([x, cy - ry - 4, x + 5 * ss, cy + ry + 4], fill=(118, 86, 52, 255))
        for y in range(int(cy - ry), int(cy + ry), 15 * ss):
            td.rectangle([cx - rx - 4, y, cx + rx + 4, y + 2 * ss], fill=(74, 54, 34, 255))
        img.paste(Image.composite(tex, Image.new('RGBA', img.size, (0, 0, 0, 0)), mask), (0, 0), Image.composite(tex, Image.new('RGBA', img.size, (0, 0, 0, 0)), mask))
        d.line(poly + [poly[0]], fill=(168, 88, 52, 255), width=2 * ss)           # broken tile lip
        d.line([(x, y - 2 * ss) for x, y in poly[len(poly) // 2:] + [poly[0]]], fill=(214, 128, 80, 200), width=ss)
    inner = img.filter(ImageFilter.GaussianBlur(1.2 * ss))
    return inner.resize((RW, RH), Image.LANCZOS)

HOLES = {
 1: [(.66, .46, 40, 28)],
 2: [(.30, .62, 46, 34), (.84, .36, 34, 26), (.50, .30, 30, 22)],
 3: [(.58, .52, 190, 110), (.22, .5, 100, 70), (.88, .62, 70, 50), (.40, .22, 64, 40)],
}

def fresh_roof():
    # New tiles laid over the three opening sites: brighter, cleaner courses with sharp seams.
    ss = 2; img = Image.new('RGBA', (RW * ss, RH * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(img); rng = np.random.default_rng(5)
    mask = Image.new('L', img.size, 0); md = ImageDraw.Draw(mask)
    for k in (1, 2, 3):
        for (u, v, w, h) in HOLES[k]:
            md.polygon(jag(u * RW * ss, v * RH * ss, w * ss * .75, h * ss * .8, 12, rng, .15), fill=255)
    tex = Image.new('RGBA', img.size, (196, 112, 72, 255)); td = ImageDraw.Draw(tex)
    for y in range(0, img.size[1], 14 * ss):
        td.line([(0, y), (img.size[0], y)], fill=(120, 62, 40, 255), width=2 * ss)
        for x in range((y // (14 * ss) % 2) * 9 * ss, img.size[0], 18 * ss):
            td.line([(x, y), (x, y + 14 * ss)], fill=(130, 70, 44, 255), width=ss)
    img = Image.composite(tex, img, mask.filter(ImageFilter.GaussianBlur(ss)))
    return img.resize((RW, RH), Image.LANCZOS)

WW, WH = 640, 220
def wall_stain():
    n = noise(WW, WH, 90, 31); streak = noise(WW, WH // 8, 16, 32, 2); streak = np.asarray(Image.fromarray(streak.astype('float32'), 'F').resize((WW, WH), Image.BICUBIC))
    v = np.linspace(0, 1, WH)[:, None]
    a = np.clip((streak - .45) * 2.2, 0, 1) * (1 - v) * .55 + np.clip((n - .45) * 1.6, 0, 1) * .25 * v
    return rgba((46, 38, 28), a)
def wall_moss():
    n = noise(WW, WH, 50, 41); v = np.linspace(0, 1, WH)[:, None]
    return rgba((78, 98, 40), np.clip((n * (.5 + .9 * v) - .5) * 3, 0, 1) * .6)
def wall_cracks():
    img = Image.new('RGBA', (WW * 2, WH * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(img); rng = np.random.default_rng(51)
    for (x, y, ln) in [(.18, .22, 90), (.52, .12, 110), (.78, .30, 80), (.36, .55, 70)]:
        px, py = x * WW * 2, y * WH * 2
        for i in range(8):
            nx, ny = px + rng.uniform(-14, 14) * 2, py + rng.uniform(10, ln / 6) * 2
            d.line([(px, py), (nx, ny)], fill=(24, 18, 12, 230), width=3); px, py = nx, ny
    return img.filter(ImageFilter.GaussianBlur(.8)).resize((WW, WH), Image.LANCZOS)
def fresh_wall():
    ss = 2; rng = np.random.default_rng(62); img = Image.new('RGBA', (WW * ss, WH * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for (u, v, rx, ry) in [(.37, .42, 30, 21), (.12, .30, 20, 14)]:
        for r in range(4):
            for c in range(7):
                x = (u * WW - rx + c * rx / 3.2 + (r % 2) * 6) * ss; y = (v * WH - ry + r * ry / 2.0) * ss
                d.rectangle([x, y, x + rx / 3.4 * ss, y + ry / 2.3 * ss], fill=(170 + int(rng.integers(0, 26)), 156 + int(rng.integers(0, 22)), 126, 255), outline=(96, 84, 66, 255))
    return img.filter(ImageFilter.GaussianBlur(.5 * ss)).resize((WW, WH), Image.LANCZOS)
def wall_breach(seed=61):
    ss = 2; rng = np.random.default_rng(seed)
    img = Image.new('RGBA', (WW * ss, WH * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for (u, v, rx, ry) in [(.37, .42, 22, 15), (.12, .30, 14, 10)]:
        poly = jag(u * WW * ss, v * WH * ss, rx * ss, ry * ss, 9, rng, .35)
        d.polygon(poly, fill=(58, 46, 34, 235))
        d.line(poly + [poly[0]], fill=(150, 128, 98, 255), width=2 * ss)
        # stones still standing inside the gap
        for k in range(7):
            sx, sy = u * WW * ss + rng.uniform(-rx, rx) * ss * .5, v * WH * ss + rng.uniform(-ry, ry) * ss * .5
            d.rectangle([sx, sy, sx + 14 * ss, sy + 9 * ss], fill=(112, 98, 78, 255))
    return img.filter(ImageFilter.GaussianBlur(.8 * ss)).resize((WW, WH), Image.LANCZOS)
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
