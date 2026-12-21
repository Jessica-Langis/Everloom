"""10G.4A reference package builder. Run from the repository root:

    python3 reference/10G.4A/build.py [--shots DIR]

Without --shots it builds a throwaway package into a temp dir (engine/build.py, as 10G.3E did),
renders every registered view with render.mjs, and assembles the package. It never writes to
art/, engine/, index.html or sw.js. Needs Pillow and Node + Playwright (render step only).
"""
import csv, hashlib, json, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, str(Path(__file__).parent))
import spec
import data

ROOT = Path.cwd()
OUT = Path(__file__).parent
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
COL = {'landmark': (255, 70, 60), 'landmark-visual': (255, 150, 40), 'window': (255, 215, 60), 'transition': (255, 60, 220),
       'water': (60, 160, 255), 'cloud': (230, 230, 255), 'canopy': (80, 230, 110), 'slot': (255, 140, 0),
       'occlusion': (190, 90, 255), 'animation': (0, 220, 220), 'repair': (255, 120, 120), 'seasonal': (170, 255, 90),
       'wear': (255, 190, 160), 'shoreline': (255, 255, 255), 'viewport': (255, 255, 255), 'region': (200, 200, 200)}

def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def font(size):
    return ImageFont.truetype(FONT, size)

# ---------------------------------------------------------------- registry and file facts
reg = json.loads((OUT / 'registry.json').read_text())
art_paths = {k: str((ROOT / 'engine' / v).resolve().relative_to(ROOT)) for k, v in reg['artwork'].items()}
for k, v in spec.EXTRA_PATHS.items():
    art_paths.setdefault(k, v)
for k in ['acorn', 'frog', 'dragonfly', 'owl', 'hollow', 'botany', 'visitors', 'turn', 'pool']:
    art_paths.setdefault(k, {'hollow': 'art/grove/hollow.png'}.get(k, ''))

def facts(path):
    p = ROOT / path
    im = Image.open(p)
    rec = {'path': path, 'size': list(im.size), 'mode': im.mode, 'bytes': p.stat().st_size, 'sha256': sha(p)}
    if 'A' in im.mode:
        a = im.getchannel('A')
        bb = a.getbbox()
        hist = a.histogram()
        total = im.size[0] * im.size[1]
        rec['alpha'] = {'bbox': list(bb) if bb else None, 'opaque_share': round(hist[255] / total, 3),
                        'transparent_share': round(hist[0] / total, 3)}
    else:
        rec['alpha'] = None
    return rec

_cache = {}
def F(path):
    if path not in _cache:
        _cache[path] = facts(path)
    return _cache[path]

# ---------------------------------------------------------------- clean scene renders
def get_shots():
    if '--shots' in sys.argv:
        return Path(sys.argv[sys.argv.index('--shots') + 1])
    tmp = Path(tempfile.mkdtemp())
    (tmp / 'build').mkdir()
    subprocess.check_call(['python3', 'engine/build.py', str(tmp / 'build')], cwd=ROOT, stdout=subprocess.DEVNULL)
    subprocess.check_call(['node', str(OUT / 'render.mjs'), str(tmp / 'build/index.html'), str(tmp / 'shots')], cwd=ROOT)
    return tmp / 'shots'

def clean_scenes(shots):
    meta = json.loads((shots / 'render.json').read_text())
    for v in reg['views']:
        d = OUT / 'destinations' / v['id'] / 'clean'
        d.mkdir(parents=True, exist_ok=True)
        im = Image.open(shots / (v['id'] + '.png')).convert('RGB')
        assert im.size == (1920, 1080), im.size
        im.save(d / 'scene_day.jpg', quality=90)
    return meta

# ---------------------------------------------------------------- annotation drawing
def scale_for(space, W, H):
    return {'u800': (W / 800, H / 450), 'pano': (724 / 450, 724 / 450), 'native': (1, 1)}[space]

def path_points(d):
    toks = re.findall(r'[MLHVQZ]|-?\d*\.?\d+', d)
    polys, cur, x, y, i = [], [], 0, 0, 0
    cmd = 'M'
    while i < len(toks):
        t = toks[i]
        if t in 'MLHVQZ':
            cmd = t; i += 1
            if cmd == 'Z':
                if cur: polys.append(cur); cur = []
                continue
        if cmd == 'M':
            if cur: polys.append(cur)
            x, y = float(toks[i]), float(toks[i + 1]); i += 2; cur = [(x, y)]; cmd = 'L'
        elif cmd == 'L':
            x, y = float(toks[i]), float(toks[i + 1]); i += 2; cur.append((x, y))
        elif cmd == 'H':
            x = float(toks[i]); i += 1; cur.append((x, y))
        elif cmd == 'V':
            y = float(toks[i]); i += 1; cur.append((x, y))
        elif cmd == 'Q':
            cx, cy, ex, ey = [float(v) for v in toks[i:i + 4]]; i += 4
            for s in range(1, 9):
                u = s / 8
                cur.append(((1 - u) ** 2 * x + 2 * u * (1 - u) * cx + u * u * ex, (1 - u) ** 2 * y + 2 * u * (1 - u) * cy + u * u * ey))
            x, y = ex, ey
    if cur: polys.append(cur)
    return polys

def base_plate(plate_key):
    """Active registered plate at native size, with state-driven cut-outs placed where the renderer places them."""
    P = spec.PLATES[plate_key]
    im = Image.open(ROOT / P['active']).convert('RGBA')
    over = {'panorama': ('art/homestead/panorama.webp', (614, 450)), 'fold': ('art/homestead/coast.webp', (770, 444)),
            'yard': ('art/homestead/acrylic/cottage.webp', (422, 51))}.get(plate_key)
    if over:
        c = Image.open(ROOT / over[0]).convert('RGBA')
        im.alpha_composite(c, over[1])
    return im.convert('RGB')

def draw_items(im, items, kinds, title, legend_kinds):
    W, H = im.size
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    big = max(14, W // 110)
    f = font(big)
    lw = max(2, W // 700)
    n = 0
    for it in items:
        if it['kind'] not in kinds: continue
        n += 1
        sx, sy = scale_for(it['space'], W, H)
        col = COL.get(it['kind'], COL['region'])
        fill = col + ({'slot': 38, 'water': 95, 'viewport': 0, 'canopy': 55}.get(it['kind'], 70),)
        out = col + (255,)
        if it['shape'] == 'poly':
            for poly in path_points(it['path']):
                pts = [(x * sx, y * sy) for x, y in poly]
                if len(pts) >= 3: d.polygon(pts, fill=fill, outline=out)
                if len(pts) >= 2: d.line(pts + [pts[0]], fill=out, width=lw)
            lab = path_points(it['path'])[0][0]; lx, ly = lab[0] * sx, lab[1] * sy
        elif it['shape'] == 'rect':
            x, y, w, h = it['box']
            d.rectangle([x * sx, y * sy, (x + w) * sx, (y + h) * sy], fill=fill, outline=out, width=lw)
            lx, ly = x * sx, y * sy
        else:
            x, y, r = it['at']
            r = max(r * (sx if it['space'] != 'u800' else sx), 6) if it['space'] != 'native' else max(r, 6)
            d.ellipse([x * sx - r, y * sy - r, x * sx + r, y * sy + r], fill=fill, outline=out, width=lw)
            lx, ly = x * sx + r, y * sy - r
        if it['kind'] not in ('window', 'canopy') and it.get('label'):
            tw = d.textlength(it['label'], font=f)
            d.rectangle([lx, ly - big - 2, lx + tw + 6, ly + 2], fill=(0, 0, 0, 170))
            d.text((lx + 3, ly - big - 1), it['label'], font=f, fill=out)
    im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
    # legend strip
    d = ImageDraw.Draw(im)
    lf = font(big + 2)
    y = 8
    d.rectangle([6, 4, 6 + int(d.textlength(title, font=lf)) + 14, 6 + big + 8], fill=(0, 0, 0))
    d.text((12, 8), title, font=lf, fill=(255, 255, 255))
    y = 12 + big + 8
    for k in legend_kinds:
        if any(i['kind'] == k for i in items if i['kind'] in kinds):
            d.rectangle([6, y, 24 + big + int(d.textlength(k, font=lf)), y + big + 6], fill=(0, 0, 0))
            d.rectangle([10, y + 3, 10 + big, y + 3 + big], fill=COL[k])
            d.text((16 + big, y + 2), k, font=lf, fill=(255, 255, 255))
            y += big + 8
    return im, n

LM_KINDS = ['landmark', 'landmark-visual', 'window', 'transition', 'shoreline', 'viewport']
AN_KINDS = ['water', 'cloud', 'canopy', 'slot', 'occlusion', 'animation', 'repair', 'seasonal', 'wear']

def annotate(plate_key):
    items_lm = spec.LM.get(plate_key, [])
    items_an = spec.AN.get(plate_key, [])
    plate = base_plate(plate_key)
    out = OUT / 'annotated' / plate_key
    out.mkdir(parents=True, exist_ok=True)
    res = {}
    for name, items, kinds, title in (('landmarks', items_lm + [i for i in items_an if i['kind'] == 'repair'], LM_KINDS + ['repair'], 'Landmark correspondence'),
                                      ('animation', items_an, AN_KINDS, 'Animation and occlusion')):
        im, n = draw_items(plate.copy(), items, kinds, '%s: %s (%dx%d native)' % (title, plate_key, *plate.size), kinds)
        im.save(out / (name + '.jpg'), quality=82)
        res[name] = {'path': str((out / (name + '.jpg')).relative_to(ROOT)), 'items': n, 'size': list(im.size)}
    return res

def camera_sheet():
    plate = base_plate('panorama')
    k = 724 / 450
    ov = Image.new('RGBA', plate.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov); f = font(30)
    for (name, (off, span)), col, row in zip(spec.CAMERAS.items(), [(255, 70, 60), (60, 160, 255), (255, 215, 60)], range(3)):
        x0, x1 = off * k, (off + span) * k
        y0, y1 = 20 + row * 14, 450 * k - 20 - row * 14
        d.rectangle([x0, y0, x1, y1], outline=col + (255,), width=5, fill=col + (22,))
        d.text((x0 + 12, y0 + 6 + row * 34), '%s  offset %d span %d (pano units)' % (name, off, span), font=f, fill=col + (255,))
    im = Image.alpha_composite(plate.convert('RGBA'), ov).convert('RGB')
    p = OUT / 'shared' / 'panorama'
    p.mkdir(parents=True, exist_ok=True)
    im.save(p / 'cameras.jpg', quality=86)
    return str((p / 'cameras.jpg').relative_to(ROOT))

def cottages_sheet():
    names = [('Layer 3 yard (hsHomestead, acrylic)', 'art/homestead/acrylic/cottage.webp'), ('Layer 2 coast (hsCoast)', 'art/homestead/coast.webp'),
             ('Tapestry cloth (hsTapestry)', 'art/homestead/tapestry.webp'), ('Panorama (hsPanorama)', 'art/homestead/panorama.webp')]
    H = 420; tiles = []
    for n, p in names:
        im = Image.open(ROOT / p).convert('RGBA'); bg = Image.new('RGBA', im.size, (196, 196, 196, 255)); bg.alpha_composite(im)
        tiles.append((n, bg.convert('RGB').resize((int(im.width * H / im.height), H), Image.LANCZOS), im.size))
    W = sum(t[1].width for t in tiles) + 14 * (len(tiles) + 1)
    S = Image.new('RGB', (W, H + 90), (24, 24, 24)); d = ImageDraw.Draw(S); f = font(22); x = 14
    d.text((14, 8), 'Same Fold cottage, four registrations (native cut-out sizes shown). Not corrected: continuity defect C1.', font=f, fill=(255, 255, 255))
    for n, t, sz in tiles:
        S.paste(t, (x, 70)); d.text((x, 40), '%s %dx%d' % (n, *sz), font=font(18), fill=(255, 215, 60)); x += t.width + 14
    S.save(OUT / 'shared' / 'cottages.jpg', quality=88)

# ---------------------------------------------------------------- transition sheets
def mark(im, pts, col, label, r=26):
    d = ImageDraw.Draw(im)
    f = font(30)
    for x, y in pts:
        X, Y = x * 2.4, y * 2.4
        d.ellipse([X - r, Y - r, X + r, Y + r], outline=col, width=6)
        d.line([X - r - 10, Y, X + r + 10, Y], fill=col, width=3); d.line([X, Y - r - 10, X, Y + r + 10], fill=col, width=3)
    if label:
        tw = d.textlength(label, font=f)
        X, Y = pts[0][0] * 2.4 + r + 8, pts[0][1] * 2.4 - 20
        d.rectangle([X, Y - 2, X + tw + 8, Y + 34], fill=(0, 0, 0)); d.text((X + 4, Y), label, font=f, fill=col)
    return im

def sheet(panels, name, caption):
    """panels: list of (PIL image, label). Fixed 640x360 panels, 2 per row."""
    pw, ph = 960, 540
    cols = 2 if len(panels) > 2 else len(panels)
    rows = (len(panels) + cols - 1) // cols
    S = Image.new('RGB', (cols * (pw + 12) + 12, rows * (ph + 56) + 52), (24, 24, 24))
    d = ImageDraw.Draw(S); f = font(26)
    d.text((14, 10), caption, font=f, fill=(255, 255, 255))
    for i, (im, lab) in enumerate(panels):
        x, y = 12 + (i % cols) * (pw + 12), 52 + (i // cols) * (ph + 56)
        S.paste(im.convert('RGB').resize((pw, ph), Image.LANCZOS), (x, y + 30))
        d.text((x, y), lab, font=f, fill=(255, 215, 60))
    p = OUT / 'shared' / 'transitions'
    p.mkdir(parents=True, exist_ok=True)
    S.save(p / (name + '.jpg'), quality=78)
    return str((p / (name + '.jpg')).relative_to(ROOT))

def transitions(shots):
    L = lambda n: Image.open(OUT / 'destinations' / n / 'clean' / 'scene_day.jpg').convert('RGB')
    out = {}
    R = (255, 70, 60); B = (60, 200, 255); Y = (255, 230, 60); M = (255, 60, 220)
    out['grove-route'] = sheet([
        (mark(L('tapestry'), [(584, 104)], R, 'Grove ridge [584,104] zoom 2.08'), 'tapestry (Western Realm)'),
        (mark(L('overview'), [(346, 139)], R, 'Grove ridge [346,139] zoom 2.65'), 'overview (Whole Tapestry)'),
        (mark(L('coast'), [(551, 98)], R, 'Grove ridge [551,98] zoom 1.87'), 'coast'),
        (L('grove'), 'grove (destination, fixed contain-fit)')],
        'grove-route', 'Grove route survey points (navigation.mjs groveRoutes), clean renders')
    out['spring-descent'] = sheet([
        (mark(L('grove'), [(580, 306)], M, 'dive entry [580,306]'), 'grove: fixed water landmark of the dive'),
        (Image.open(ROOT / 'art/journeys/pondApproach.webp'), 'pondApproach.webp (above-water plate used in the passage)'),
        (mark(L('ancientSpring'), [(580, 306), (400, 192.5)], M, 'entry / anchor [400,192.5]'), 'ancientSpring (destination)'),
        (L('ancientSpring').crop((0, 0, 1920, 540)), 'ancientSpring: surface split y=197 (top half)')],
        'spring-descent', 'Grove to Ancient Spring descent (8 s; entry in Grove view coordinates)')
    out['sanctuary-descent'] = sheet([
        (mark(L('coast'), [(167, 246)], M, 'dive entry [167,246]'), 'coast: fixed water landmark of the dive'),
        (Image.open(ROOT / 'art/journeys/shorelineApproach.webp'), 'shorelineApproach.webp (shore, start of passage)'),
        (Image.open(ROOT / 'art/journeys/surfApproach.webp'), 'surfApproach.webp (just under surface)'),
        (mark(L('sunkenSanctuary'), [(355, 160)], M, 'anchor [355,160]'), 'sunkenSanctuary (destination, surface y=28)')],
        'sanctuary-descent', 'Coast to Sunken Sanctuary descent (7.4 s; entry in Coast view coordinates)')
    out['fold-chain'] = sheet([
        (mark(L('tapestry'), [(450, 283)], R, 'anchor [450,283]'), 'tapestry: Fold cottage'),
        (mark(L('coast'), [(575, 237)], R, 'anchor [575,237]'), 'coast: Fold cottage'),
        (mark(L('homestead'), [(570, 54)], R, 'anchor [570,54]'), 'homestead: yard (cottage chimney [570,45])'),
        (L('overview'), 'overview (no landmark alignment: dissolves in place)')],
        'fold-chain', 'Fold landmark chain: scales 1 / 1.28 / 2.41, anchors are zoom pivots')
    out['keep-chain'] = sheet([
        (mark(L('east'), [(502, 110)], R, 'anchor [502,110]'), 'east: Keep (offset 550)'),
        (mark(L('kingdom'), [(687, 83)], R, 'anchor [687,83]'), 'kingdom: Keep'),
        (mark(L('tournament'), [(617, 76)], R, 'anchor [617,76]'), 'tournament: grounds below the Keep'),
        (L('overview'), 'overview')],
        'keep-chain', 'Keep landmark chain: scales 1 / 1.4 / 2.4, anchors are zoom pivots')
    return out

# ---------------------------------------------------------------- assemble
def main():
    shots = get_shots()
    meta = clean_scenes(shots)
    ann = {k: annotate(k) for k in spec.AN}
    cam = camera_sheet()
    trans = transitions(shots)
    cottages_sheet()
    data.write_all(OUT, ROOT, reg, art_paths, F, spec, ann, cam, trans, meta)
    print('package written', OUT)

if __name__ == '__main__':
    main()
