"""Offline plate refinement: heal the standing stones and lay palette-knife strokes.

Run from the repository root, in this order:
    python3 reference/refinement/knife.py panorama coast
    python3 reference/whole/prepare.py
    python3 reference/refinement/knife.py whole

Inputs are always read from the pre-refinement commit, so reruns never stack strokes
and `git checkout BASE -- <file>` is the rollback. Stroke geometry is planned once per
composition and recoloured per plate, so seasonal cross-fades cannot double a stroke.
"""
import io, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE = '8ce4dd3'
SS = 2  # stroke supersampling


def original(path):
    data = subprocess.check_output(['git', 'show', BASE + ':' + path])
    return Image.open(io.BytesIO(data)).convert('RGB')


def array(im):
    return np.asarray(im, dtype=np.float32)


def image(a):
    return Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8))


def blur(a, radius):
    return array(image(a).filter(ImageFilter.GaussianBlur(radius)))


def polygon(size, shapes, soft=0):
    """Union of polygons (lists of points) and ellipses ((cx, cy, rx, ry) tuples)."""
    m = Image.new('L', size, 0)
    d = ImageDraw.Draw(m)
    for s in shapes:
        if isinstance(s, tuple):
            x, y, rx, ry = s
            d.ellipse([x - rx, y - ry, x + rx, y + ry], 255)
        else:
            d.polygon(s, 255)
    if soft:
        m = m.filter(ImageFilter.GaussianBlur(soft))
    return np.asarray(m, dtype=np.float32) / 255


def heal(a, boxes, offset, soft=2.0):
    """Cover each box with neighbouring ground, keeping the surroundings' own light."""
    h, w = a.shape[:2]
    mask = polygon((w, h), [[(x0, y0 + 3), (x0 + 3, y0), (x1 - 3, y0), (x1, y0 + 3), (x1, y1), (x0, y1)]
                            for x0, y0, x1, y1 in boxes], soft)
    dx, dy = offset
    source = np.roll(a, (-dy, -dx), (0, 1))
    hard = (mask > .02).astype(np.float32)

    def low(img, weight, radius=14):
        num = blur(img * weight[..., None], radius)
        den = blur(np.repeat((weight * 255)[..., None], 3, 2), radius) / 255
        return num / np.maximum(den, 1e-3)

    tone = low(a, 1 - hard) - low(source, 1 - np.roll(hard, (-dy, -dx), (0, 1)))
    ys, xs = np.nonzero(hard)
    region = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    out = a.copy()
    filled = np.clip(source + tone * .85, 0, 255)
    out[region] = a[region] + (filled[region] - a[region]) * mask[region][..., None]
    return out


# ---------------------------------------------------------------- materials
def channels(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = .3 * r + .59 * g + .11 * b
    sat = a.max(-1) - a.min(-1)
    return r, g, b, lum, sat


def classes(a):
    r, g, b, lum, sat = channels(a)
    mean = blur(np.repeat(lum[..., None], 3, 2), 3)[..., 0]
    rough = np.sqrt(np.maximum(blur(np.repeat(((lum - mean) ** 2 / 16)[..., None], 3, 2), 3)[..., 0], 0)) * 4
    return {
        'water': (b > r + 8) & (b > 70),
        'veg': (g > b + 14) & (lum < 225),
        'rock': (sat < 48) & (lum > 72) & (lum < 215) & (b <= r + 8),
        'bloom': ((r > 215) & (g > 205) & (b > 185)) | ((b > g + 12) & (r > g + 4) & (lum > 80))
                 | ((r > 200) & (g > 150) & (b < 90) & (sat > 135)) | ((r > g + 45) & (b > g - 10) & (lum > 95)),
        'soil': (r > g + 14) & (g > b + 6) & (lum > 80) & (lum < 200),
        'rough': rough,
    }


# name: (length, width, angle, spread, spacing, strength, value jitter)
# Angles are degrees, clockwise from horizontal in image space.
STYLE = {
    'canopy': (10.5, 4.6, -18, 70, 3.4, .93, 15),
    'wood':   (6.0, 3.0, -15, 65, 2.6, .80, 12),
    'grass':  (17.0, 2.5, -52, 14, 3.6, .78, 13),
    'hill':   (15.0, 4.0, -12, 12, 4.6, .66, 8),
    'water':  (14.0, 2.4, 0, 4, 4.4, .72, 9),
    'rock':   (7.0, 4.8, -35, 80, 4.0, .84, 16),
    'bloom':  (4.0, 3.2, 0, 90, 2.3, .82, 10),
    'soil':   (9.0, 3.0, -8, 14, 3.6, .72, 11),
    'reed':   (15.0, 1.9, -83, 11, 2.8, .84, 15),
    'bark':   (7.0, 2.4, -86, 14, 2.4, .62, 14),
    'frond':  (11.0, 3.0, -40, 75, 3.2, .80, 14),
}


def plan(mask, style, scale, angle_at, seed):
    """Jittered-grid stroke list for one material: (x, y, length, width, angle, dv, hue)."""
    length, width, angle, spread, spacing, _, jitter = STYLE[style]
    rng = np.random.default_rng(seed)
    h, w = mask.shape
    out = []
    y = 0.0
    while y < h:
        s = scale(y)
        step = max(1.4, spacing * s)
        x = rng.random() * step
        while x < w:
            px, py = x + (rng.random() - .5) * step, y + (rng.random() - .5) * step
            ix, iy = int(min(max(px, 0), w - 1)), int(min(max(py, 0), h - 1))
            if mask[iy, ix] > .5:
                base = angle if angle_at is None or style not in ('hill', 'grass') else angle_at(px, py, angle)
                out.append((px, py, length * s * (.65 + .75 * rng.random()), width * s * (.75 + .55 * rng.random()),
                            np.radians(base + rng.normal(0, spread * .6)), rng.normal(0, jitter), rng.normal(0, 4)))
            x += step
        y += step
    return out


def paint(a, layers, seed=11):
    """Composite planned strokes onto `a`. Colour comes from the plate under each stroke."""
    h, w = a.shape[:2]
    source = blur(a, .8)
    out = a.copy()
    rng = np.random.default_rng(seed)
    for mask, style, strokes, gain, reach in layers:
        canvas = Image.new('RGBA', (w * SS, h * SS))
        d = ImageDraw.Draw(canvas)
        order = rng.permutation(len(strokes))
        for i in order:
            x, y, L, W, th, dv, hue = strokes[i]
            sx = int(min(max(x + rng.normal(0, W * .35), 0), w - 1))
            sy = int(min(max(y + rng.normal(0, W * .35), 0), h - 1))
            if mask[sy, sx] <= .5:
                sx, sy = int(min(max(x, 0), w - 1)), int(min(max(y, 0), h - 1))
            c = source[sy, sx] + dv + np.array([hue, hue * .4, -hue])
            c = np.clip(c, 0, 255)
            u = np.array([np.cos(th), np.sin(th)])
            v = np.array([-u[1], u[0]])
            o = np.array([x, y])

            # A knife dab: blunt ragged shoulder, tapered dragged tail.
            def pt(t, n):
                p = (o + u * (t * L) + v * (n * W)) * SS
                return (float(p[0]), float(p[1]))

            j = rng.random(8) - .5
            body = [pt(-.5, -.18 + j[0] * .3), pt(-.38 + j[1] * .12, -.52), pt(.05, -.55 + j[2] * .25),
                    pt(.5 + j[3] * .2, -.12), pt(.44, .2 + j[4] * .3), pt(.02, .55 + j[5] * .25),
                    pt(-.42 + j[6] * .12, .48)]

            def rgb(delta, alpha):
                q = np.clip(c + delta, 0, 255)
                return (int(q[0]), int(q[1]), int(q[2]), alpha)

            d.polygon(body, rgb(0, 255))
            # Upper-left light: the ridge of paint catches it, the lee edge sits darker.
            top = -.42 if v[1] > 0 else .42
            d.line([pt(-.36, top), pt(.3, top * .8)], fill=rgb(27, 235), width=max(1, int(W * SS * .2)))
            d.line([pt(-.3, -top), pt(.34, -top * .7)], fill=rgb(-27, 215), width=max(1, int(W * SS * .18)))
            if W > 3:
                d.line([pt(-.32, j[7] * .5), pt(.36, j[7] * .3)], fill=rgb(rng.normal(0, 13), 200), width=SS)
        layer = array(canvas.resize((w, h), Image.LANCZOS))
        allow = polygon_dilate(mask, reach)
        alpha = layer[..., 3] / 255 * allow * np.minimum(1, STYLE[style][5] * gain)
        out += (layer[..., :3] - out) * alpha[..., None]
    return out


def polygon_dilate(mask, reach):
    m = Image.fromarray((mask * 255).astype(np.uint8))
    if reach:
        m = m.filter(ImageFilter.MaxFilter(reach * 2 + 1))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(.8)), dtype=np.float32) / 255


def clean(mask):
    """Drop single-pixel speckle and close pinholes."""
    m = Image.fromarray((mask.astype(np.float32) * 255).astype(np.uint8))
    return np.asarray(m.filter(ImageFilter.MedianFilter(3)), dtype=np.float32) / 255


def flow(a, radius=9):
    """Local orientation of the painted forms, so hill strokes follow the contours."""
    lum = blur(np.repeat(channels(a)[3][..., None], 3, 2), 2)[..., 0]
    gy, gx = np.gradient(lum)

    def smooth(t):
        lo, hi = t.min(), t.max()
        k = 255 / max(hi - lo, 1e-6)
        return blur(np.repeat(((t - lo) * k)[..., None], 3, 2), radius)[..., 0] / k + lo

    jxx, jyy, jxy = smooth(gx * gx), smooth(gy * gy), smooth(gx * gy)
    theta = np.degrees(.5 * np.arctan2(2 * jxy, jxx - jyy)) + 90
    theta = (theta + 90) % 180 - 90

    def at(x, y, default):
        t = float(theta[min(int(y), theta.shape[0] - 1) if y > 0 else 0, min(int(x), theta.shape[1] - 1) if x > 0 else 0])
        # Contour flow, leaning toward the material's own wind direction.
        return default * .55 + max(-45, min(45, t)) * .45
    return at


# ---------------------------------------------------------------- compositions
def build(reference, config):
    """Masks and stroke plans from the reference (summer) plate."""
    h, w = reference.shape[:2]
    size = (w, h)
    k = classes(reference)
    protect = 1 - polygon(size, config['protect'])
    land = polygon(size, config['land']) * protect
    crowns = polygon(size, config['crowns']) * protect
    reeds = polygon(size, config['reeds']) * protect
    barks = polygon(size, config['bark']) * protect
    fronds = polygon(size, config.get('fronds', [])) * protect
    water = polygon(size, config['water']) * protect
    meadow = polygon(size, config['meadow']) * protect
    scale = config['scale']
    taken = np.zeros((h, w), bool)
    layers = []

    def add(name, m):
        nonlocal taken
        m = clean(m)
        layers.append((m, name))
        taken |= m > .5

    r, g, b, lum, sat = channels(reference)
    add('water', (water > .5) & k['water'])
    trunk = barks > .5
    add('bark', trunk & (r > g - 6) & (lum < 175))
    taken |= trunk
    limbs = (r > g + 10) & (lum < 130)
    road = (r > g + 9) & (g > b + 14) & (lum > 108) & (k['rough'] < 22)
    crown = (crowns > .5) & (g > b + 14) & ~k['water'] & ~limbs & ~taken
    reed = (reeds > .5) & k['veg'] & ~taken
    add('reed', reed)
    # Fronds keep their drawn leaflets; no strokes land on them (see `refine`).
    taken |= fronds > .5
    rock = (land > .5) & k['rock'] & ~crown & ~taken
    add('rock', rock)
    bloom = (meadow > .5) & k['bloom'] & ~crown & ~taken
    add('soil', (land > .5) & k['soil'] & ~crown & ~bloom & ~taken & (k['rough'] < 14))
    add('soil', (land > .5) & road & ~crown & ~taken)
    grass = (meadow > .5) & (k['veg'] | (g > b + 8)) & ~road & ~(crowns > .5) & ~crown & ~bloom & ~taken
    add('grass', grass)
    scrub = (land > .5) & k['veg'] & (k['rough'] > config['wood_rough']) & ~grass & ~crown & ~bloom & ~taken
    add('wood', scrub)
    hill = (land > .5) & (g > b + 8) & ~road & ~(crowns > .5) & ~crown & ~bloom & ~taken
    add('hill', hill)
    add('canopy', crown)
    add('bloom', bloom)

    angle_at = flow(reference)
    reach = {'canopy': 3, 'wood': 1, 'grass': 1, 'reed': 2, 'bloom': 1, 'frond': 2}
    planned = []
    for n, (m, name) in enumerate(layers):
        local = scale
        if name == 'canopy':
            local = lambda y: max(.68, scale(y))
        strokes = plan(m, name, local, angle_at, 100 + n)
        planned.append((m, name, strokes, config['gain'], reach.get(name, 0)))
    return planned


def refine(plate, layers, depth, fronds=None):
    """Paint, then soften the effect with distance."""
    painted = paint(plate, layers)
    # Keep part of the approved drawing: twigs, stems and edges under the pigment.
    painted = np.clip(painted + (plate - blur(plate, 1.3)) * .32, 0, 255)
    # Petals keep their own shapes and receive only a little of the neighbouring pigment.
    petals = blur(np.repeat((classes(plate)['bloom'] * 255.0)[..., None], 3, 2), .8)[..., :1] / 255
    painted += (plate - painted) * np.minimum(1, petals * 1.2) * .6
    ys = np.arange(plate.shape[0])
    weight = np.array([depth(y) for y in ys], dtype=np.float32)[:, None, None]
    out = plate + (painted - plate) * weight
    if fronds is not None:
        crisp = np.clip(plate + (plate - blur(plate, 1.6)) * .6, 0, 255)
        out += (crisp - out) * fronds[..., None]
    return out


def ramp(points):
    ys, vs = zip(*points)
    return lambda y: float(np.interp(y, ys, vs))


def panorama_config():
    crowns = [
        # Ancient Grove oaks and the wood behind them.
        (970, 105, 80, 62), (1052, 92, 40, 40), (1160, 75, 72, 66), (1262, 95, 48, 40), (1108, 150, 34, 28),
        (1240, 168, 52, 42), (700, 160, 62, 44), (765, 168, 70, 58), (855, 150, 62, 52), (800, 222, 66, 40),
        (690, 262, 52, 36), (740, 250, 36, 44), (905, 135, 60, 62), (1012, 170, 45, 40),
        # Homestead and hillside oaks.
        (580, 438, 110, 70), (850, 434, 110, 68), (1347, 438, 62, 46), (1188, 322, 52, 46), (1140, 360, 40, 34),
        # East bank and foreground clumps.
        (1842, 430, 50, 44), (2010, 530, 70, 66), (2135, 585, 50, 60), (1887, 590, 46, 34),
        # Scattered meadow and river trees.
        (505, 205, 22, 20), (425, 248, 30, 22), (562, 265, 34, 26), (600, 238, 22, 20), (622, 300, 40, 28),
        (500, 316, 30, 22), (444, 312, 16, 14), (545, 462, 26, 20), (1563, 368, 22, 26), (1583, 577, 32, 20),
        (1570, 472, 28, 24), (1600, 462, 26, 26), (2140, 300, 36, 28), (990, 235, 24, 18),
    ]
    buildings = [
        [(352, 338), (428, 338), (430, 420), (352, 420)], [(308, 372), (392, 372), (400, 418), (308, 420)],
        [(638, 450), (762, 450), (762, 528), (638, 528)], [(1306, 270), (1474, 270), (1474, 345), (1306, 345)],
        [(1386, 362), (1470, 362), (1470, 425), (1386, 425)], [(1562, 100), (1772, 100), (1772, 232), (1562, 232)],
        [(1598, 275), (1738, 275), (1738, 335), (1598, 335)], [(1762, 265), (1962, 265), (1962, 345), (1762, 345)],
        [(1482, 318), (1596, 318), (1596, 358), (1482, 358)], [(1560, 385), (1705, 385), (1705, 432), (1560, 432)],
        [(1825, 325), (1942, 325), (1942, 352), (1825, 352)], [(1985, 205), (2036, 205), (2036, 248), (1985, 248)],
        [(2084, 172), (2134, 172), (2134, 236), (2084, 236)], [(28, 230), (66, 230), (66, 266), (28, 266)],
        [(128, 220), (152, 220), (152, 243), (128, 243)],
    ]
    return dict(
        scale=ramp([(0, .42), (130, .45), (260, .62), (420, .82), (560, 1.05), (724, 1.3)]),
        gain=1.0, wood_rough=13,
        land=[[(0, 205), (150, 207), (230, 196), (380, 232), (470, 175), (620, 178), (700, 150), (860, 110),
               (980, 60), (1300, 40), (1420, 138), (1560, 134), (1680, 150), (1820, 130), (2000, 118),
               (2172, 112), (2172, 724), (0, 724)]],
        water=[[(0, 205), (400, 225), (420, 262), (240, 268), (260, 300), (600, 340), (700, 250), (880, 215),
                (940, 250), (760, 340), (640, 370), (480, 390), (400, 460), (340, 640), (0, 660)],
               [(1350, 262), (1440, 262), (1500, 340), (1570, 392), (1660, 420), (1700, 470), (1880, 480),
                (1900, 560), (1650, 580), (1450, 560), (1420, 470), (1500, 405), (1400, 330)]],
        reeds=[[(0, 432), (118, 440), (190, 470), (100, 486), (0, 500)],
               [(88, 478), (260, 476), (390, 530), (380, 548), (210, 515), (90, 500)],
               [(0, 545), (150, 548), (160, 590), (0, 598)], [(162, 550), (330, 552), (330, 592), (162, 592)],
               [(40, 512), (200, 516), (200, 535), (40, 532)]],
        bark=[[(972, 135), (1035, 135), (1048, 212), (955, 214)], [(1145, 110), (1185, 110), (1200, 190), (1130, 194)],
              [(548, 450), (590, 448), (592, 525), (538, 528)], [(815, 440), (880, 440), (875, 518), (826, 518)],
              [(742, 195), (775, 195), (780, 255), (736, 258)], [(1228, 190), (1258, 190), (1262, 232), (1220, 232)],
              [(1335, 450), (1362, 450), (1362, 488), (1332, 488)]],
        meadow=[[(880, 340), (1086, 270), (1150, 300), (1200, 380), (1260, 430), (1360, 500), (1420, 560),
                 (1500, 590), (1700, 660), (2172, 640), (2172, 724), (0, 724), (0, 650), (330, 640), (420, 560),
                 (700, 540), (760, 520), (860, 500), (940, 420)]],
        crowns=crowns, protect=buildings)


def coast_config():
    return dict(
        scale=ramp([(0, .5), (230, .5), (400, .72), (560, 1.0), (720, 1.3), (941, 1.75)]),
        gain=1.0, wood_rough=12,
        land=[[(0, 345), (90, 350), (170, 300), (290, 215), (380, 190), (520, 215), (640, 195), (760, 165),
               (880, 160), (920, 60), (1070, 20), (1672, 0), (1672, 941), (0, 941)]],
        water=[[(0, 195), (280, 200), (290, 240), (480, 250), (340, 300), (150, 330), (200, 380), (340, 400),
                (400, 440), (330, 520), (420, 560), (380, 700), (240, 790), (0, 815)],
               [(1000, 360), (1120, 330), (1180, 280), (1260, 250), (1250, 300), (1140, 370), (1050, 400)]],
        reeds=[[(0, 410), (150, 420), (110, 450), (0, 450)], [(0, 490), (200, 520), (260, 560), (0, 590)],
               [(60, 580), (420, 610), (400, 680), (60, 660)], [(0, 720), (180, 730), (180, 790), (0, 800)]],
        bark=[[(700, 500), (760, 470), (770, 600), (760, 640), (790, 690), (640, 705), (690, 640), (710, 580)],
              [(1400, 460), (1462, 460), (1462, 540), (1482, 612), (1388, 612), (1412, 540)],
              [(1310, 120), (1345, 120), (1365, 215), (1290, 215)]],
        meadow=[[(150, 800), (420, 690), (600, 640), (760, 600), (900, 560), (1000, 420), (1190, 330),
                 (1672, 230), (1672, 941), (0, 941), (0, 830)]],
        fronds=[[(0, 800), (260, 790), (420, 840), (470, 941), (0, 941)],
                [(1330, 830), (1500, 780), (1672, 760), (1672, 941), (1300, 941)]],
        crowns=[(765, 420, 175, 125), (640, 470, 70, 60), (900, 440, 80, 60), (1470, 420, 125, 90),
                (1360, 470, 55, 50), (1140, 190, 100, 110), (1280, 150, 95, 110), (1480, 90, 130, 92),
                (1630, 110, 70, 90), (1180, 80, 80, 60), (1055, 190, 75, 80), (1105, 325, 58, 52),
                (1270, 270, 55, 55), (1600, 185, 60, 45), (330, 340, 55, 30), (690, 240, 60, 26)],
        # The cottage, mill, bridge and vessel keep their approved drawing.
        protect=[[(840, 640), (990, 505), (1190, 455), (1195, 448), (1265, 448), (1340, 560), (1420, 620),
                  (1420, 690), (860, 690)], [(430, 410), (590, 410), (590, 500), (430, 540)],
                 [(298, 500), (580, 500), (580, 580), (298, 580)], [(35, 255), (68, 255), (68, 312), (35, 312)]])


STONES = {
    'art/acrylic/panorama.webp': ([(1075, 216, 1093, 243), (1094, 216, 1109, 243), (1110, 215, 1129, 242)], (54, 4)),
    'gallery/fold.png': ([(1520, 201, 1548, 231), (1549, 201, 1575, 231), (1578, 195, 1606, 230)], (-92, 12)),
}
for _name in ('spring', 'autumn', 'winter'):
    STONES['engine/%s.webp' % _name] = STONES['gallery/fold.png']


def save(a, path):
    im = image(a)
    if path.endswith('.png'):
        im.save(path, optimize=True)
    else:
        im.save(path, 'WEBP', quality=95, method=6)


def healed(path):
    return heal(array(original(path)), *STONES[path])


def run(name):
    if name == 'panorama':
        path = 'art/acrylic/panorama.webp'
        plate = healed(path)
        layers = build(plate, panorama_config())
        save(refine(plate, layers, ramp([(0, .5), (150, .72), (330, .92), (724, 1)])), path)
        print(path, sum(len(s) for _, _, s, _, _ in layers), 'strokes')
    elif name == 'coast':
        reference = healed('gallery/fold.png')
        layers = build(reference, coast_config())
        depth = ramp([(0, .45), (250, .62), (480, .88), (941, 1)])
        for path in ['gallery/fold.png', 'engine/spring.webp', 'engine/autumn.webp', 'engine/winter.webp']:
            plate = healed(path)
            h, w = plate.shape[:2]
            if (w, h) != (reference.shape[1], reference.shape[0]):
                plate = array(image(plate).resize((reference.shape[1], reference.shape[0]), Image.LANCZOS))
            ferns = polygon((plate.shape[1], plate.shape[0]), coast_config()['fronds'], 6)
            save(refine(plate, layers, depth, ferns), path)
            print(path, 'done')
    elif name == 'whole':
        # Run directly after reference/whole/prepare.py, which rebuilds this file
        # from scratch: only the added foreground below the panorama is stroked.
        path = 'art/acrylic/whole.webp'
        plate = array(Image.open(path).convert('RGB'))
        h, w = plate.shape[:2]
        config = dict(scale=ramp([(0, 1), (724, 1.3), (h, 1.75)]), gain=1.0, wood_rough=12,
                      land=[[(0, 700), (w, 700), (w, h), (0, h)]], meadow=[[(0, 700), (w, 700), (w, h), (0, h)]],
                      crowns=[], reeds=[], bark=[], water=[], protect=[])
        save(refine(plate, build(plate, config), ramp([(700, 0), (760, .9), (h, 1)])), path)
        print(path, 'foreground')


if __name__ == '__main__':
    for target in sys.argv[1:] or ['coast']:
        run(target)
