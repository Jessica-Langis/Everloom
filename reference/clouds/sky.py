"""Prepare each painting's sky: RGB is a clear wash sampled from that painting's
own blue, alpha is where it replaces the baked clouds and where runtime clouds
may appear. Skylines are traced by hand; leaves that cross them are kept by colour.

    python reference/clouds/sky.py            # writes art/atmosphere/sky-*.webp
"""
import sys
import numpy as np
from lib import ROOT, load, save, label

def pts(s, ox=0, oy=0, k=1.0):
    return [(ox+float(a)*k, oy+float(b)*k) for a, b in (p.split(',') for p in s.split())]

COAST = pts('45,277 100,277 140,270 190,268 230,258 280,252 330,255 350,250 375,243 400,250 440,240 480,232 570,232 '
            '600,225 640,222 680,220 720,212 770,208 820,203 860,207 900,213 925,205 940,188 1000,170 1100,150 1200,100 '
            '1300,80 1400,68 1625,62')
# The seasonal coast surveys are a different painting from the framed cloth.
FOLD = pts('0,190 200,186 300,178 340,160 380,168 440,154 540,148 600,142 680,134 750,124 800,126 850,132 880,138 '
           '900,108 950,80 1000,60 1100,60 1200,42 1300,24 1400,30 1500,42 1600,22 1672,12')
PAN = (pts('0,190 100,190 150,183 220,185 260,178 300,182 350,176 400,172 430,168 470,157 520,162 560,155 600,150 '
           '640,147 690,146 700,140 720,128 750,118 800,122 830,112 880,108 905,95 950,85 1000,95 1070,100 1150,70 '
           '1230,90 1287,93')
       + pts('0,162 60,165 110,155 170,170 230,145 262,137 300,152 350,175 400,165 430,147 470,168 500,140 535,117 '
             '575,135 620,160 650,150 690,165 720,170 760,145 800,121 830,135 850,140 900,115 955,92 990,108 1040,140 '
             '1090,135 1140,118 1195,95 1230,110 1290,150 1340,130 1380,145 1420,175 1450,150 1495,142 1540,165 '
             '1580,170 1610,150 1665,135 1700,150 1768,155', 1288, 0, .5))
KING = pts('0,250 200,235 250,215 310,200 380,225 430,250 470,262 500,240 560,215 600,195 640,205 690,215 720,195 '
           '760,185 800,180 850,162 880,170 920,185 970,205 1000,215 1060,230 1110,240 1130,262 1195,255 1222,258 '
           '1225,240 1245,238 1253,252 1252,205 1270,195 1290,170 1285,148 1325,160 1305,185 1320,200 1345,195 '
           '1348,155 1365,155 1368,195 1400,188 1405,175 1440,175 1440,118 1478,105 1482,65 1495,65 1522,80 1495,90 '
           '1498,105 1538,118 1535,190 1575,195 1576,230 1605,225 1605,190 1622,187 1625,225 1635,200 1668,185 '
           '1670,158 1700,170 1685,190 1705,205 1712,250 1840,225', 200, 0, .8)
TOUR = pts('0,300 140,298 230,288 300,295 350,285 430,260 470,275 530,290 580,270 620,255 700,248 760,225 800,212 '
           '840,225 880,240 920,248 970,240 1000,250 1040,262 1072,262 1075,228 1085,215 1105,182 1105,150 1172,172 '
           '1136,182 1142,215 1147,255 1175,255 1180,222 1205,215 1235,190 1252,200 1256,163 1287,163 1292,190 '
           '1308,190 1308,128 1345,62 1348,20 1424,46 1385,54 1362,62 1388,116 1390,73 1442,61 1457,80 1457,123 '
           '1503,123 1506,83 1577,96 1577,145 1613,150 1618,120 1650,120 1645,95 1700,70 1750,0', 200, 0, .8)
YARD = pts('0,200 170,250 200,278 250,298 300,314 380,320 430,318 470,300 510,296 560,300 598,296 620,260 650,235 '
           '700,214 760,190 900,192 1000,180 1100,155 1146,148 1150,68 1231,66 1234,160 1300,235 1350,300 1400,260 '
           '1440,255 1500,270 1560,280 1672,280')
SHORE = pts('380,0 420,40 500,60 600,95 640,105 700,112 760,125 800,135 840,150 880,170 900,177 920,189 925,206 '
            '930,217 936,225 941,235 947,242 951,250 965,255 978,266 995,270 1005,260 1048,252 1100,266 1150,268 '
            '1200,265 1240,248 1260,256 1290,252 1320,264 1339,268 1345,258 1354,240 1355,228 1359,218 1365,215 '
            '1369,220 1374,214 1380,196 1393,185 1398,181 1410,181 1416,193 1428,196 1433,209 1440,207 1445,213 '
            '1450,235 1460,245 1480,250 1500,240 1503,232 1520,227 1532,228 1548,240 1570,246 1590,256 1610,268 '
            '1672,265')

def columns(line, w, h, x0, x1):
    """Sky is everything above the traced line between its first and last point."""
    edge = np.zeros(w)
    mask = np.zeros((h, w), bool)
    # Walk every segment; overhanging outlines (flags, towers) use a polygon fill.
    poly = [(line[0][0], -5)] + line + [(line[-1][0], -5)]
    ys = np.arange(h)[:, None]+.5
    xs = np.arange(w)[None, :]+.5
    for (ax, ay), (bx, by) in zip(poly, poly[1:]+poly[:1]):
        if ay == by:
            continue
        crosses = (ys >= min(ay, by)) & (ys < max(ay, by))
        at = ax+(ys-ay)*(bx-ax)/(by-ay)
        mask ^= crosses & (xs < at)
    mask[:, :x0] = False
    mask[:, x1:] = False
    return mask

def smooth(a, sx, sy):
    for axis, s in ((0, sy), (1, sx)):
        r = int(3*s)+1
        g = np.exp(-.5*(np.arange(-r, r+1)/s)**2)
        g /= g.sum()
        pad = [(r, r) if i == axis else (0, 0) for i in range(a.ndim)]
        p = np.pad(a, pad, mode='edge' if axis == 0 else 'reflect')
        a = sum(g[i]*np.take(p, range(i, i+a.shape[axis]), axis=axis) for i in range(len(g)))
    return a

def build(name, source, line, depth, x0=0, x1=None, top=0, sun=None, offset=0, rocks=None):
    img = load(ROOT/source)
    w = img.shape[1]
    band = img[:depth, :, :3].astype(float)
    shifted = [(x-offset, y) for x, y in line]
    inside = columns(shifted, w, depth, x0, w if x1 is None else x1)
    inside[:top] = False
    r, g, b = band[..., 0], band[..., 1], band[..., 2]
    luma = .3*r+.59*g+.11*b
    leaf = ((b < .66*g) & (luma < 222)) | (b < .5*g) | ((luma < 88) & (b-r < 35)) | ((r-b > 42) & (luma < 138))
    # Right of `rocks` there is only traced stone, so dark storm cloud is not foliage.
    if rocks:
        leaf[:, rocks:] = False
    solid = inside & ~leaf
    # Only things rooted below or beside the sky are foreground; an isolated dark
    # patch inside the clouds is a cloud shadow and belongs to the sky.
    k = 2
    h2, w2 = depth//k*k, w//k*k
    other = (~solid[:h2, :w2]).reshape(h2//k, k, w2//k, k).any((1, 3))
    labels, n = label(other)
    rooted = set(labels[-1]) | set(labels[:, 0]) | set(labels[:, -1])
    rooted |= set(labels[np.kron(~inside[:h2, :w2], np.ones((1, 1), bool))[::k, ::k]])
    floating = np.kron((labels > 0) & ~np.isin(labels, list(rooted)), np.ones((k, k), bool))
    solid[:h2, :w2] |= floating & inside[:h2, :w2]
    # Wash: the painting's bluest sky pixels, spread smoothly.
    blue = b-r
    clear = solid & (blue >= np.percentile(blue[solid], 68))
    s = 8
    hs, ws = depth//s+1, w//s+1
    total = np.zeros((hs, ws, 3))
    weight = np.zeros((hs, ws, 1))
    yy, xx = np.nonzero(clear)
    np.add.at(total, (yy//s, xx//s), band[yy, xx])
    np.add.at(weight, (yy//s, xx//s), 1)
    near = smooth(total, 14, 2.5), smooth(weight, 14, 2.5)
    rows = total.sum(1, keepdims=True), weight.sum(1, keepdims=True)
    rows = smooth(rows[0], 1, 4), smooth(rows[1], 1, 4)
    wide = rows[0]/np.maximum(rows[1], 1e-9)
    empty = rows[1][:, 0, 0] < 1e-3
    for y in np.nonzero(empty)[0]:
        wide[y] = wide[np.argmin(np.where(empty, 1e9, abs(np.arange(hs)-y)))]
    wash = (near[0]+wide*6)/(near[1]+6)
    ys, xs = np.arange(depth)/s-.5, np.arange(w)/s-.5
    y0 = np.clip(ys.astype(int), 0, hs-2); x0i = np.clip(xs.astype(int), 0, ws-2)
    fy = np.clip(ys-y0, 0, 1)[:, None, None]; fx = np.clip(xs-x0i, 0, 1)[None, :, None]
    wash = ((wash[y0][:, x0i]*(1-fx)+wash[y0][:, x0i+1]*fx)*(1-fy)
            + (wash[y0+1][:, x0i]*(1-fx)+wash[y0+1][:, x0i+1]*fx)*fy)
    # Pull in one pixel and feather, so no cream halo is left against leaves.
    a = solid.astype(float)
    a = smooth(a, .8, .8)
    a = np.clip((a-.35)*1.8, 0, 1)
    if sun:
        d = np.hypot(np.arange(w)[None, :]-sun[0], np.arange(depth)[:, None]-sun[1])
        t = np.clip((d-sun[2])/(sun[3]-sun[2]), 0, 1)
        a *= t*t*(3-2*t)
    out = np.zeros((depth, w, 4), np.uint8)
    out[..., :3] = np.clip(wash+.5, 0, 255)
    out[..., 3] = np.clip(a*255+.5, 0, 255)
    save(ROOT/f'art/atmosphere/sky-{name}.webp', out, 92)
    # Review picture: the painting with its sky washed.
    shown = band*(1-a[..., None])+out[..., :3]*a[..., None]
    prev = np.full((depth, w, 4), 255, np.uint8); prev[..., :3] = np.clip(shown, 0, 255)
    save(ROOT/f'reference/clouds/washed-{name}.png', prev)

SURVEY = 'art/acrylic/survey/'
PLATES = {
    'coast': ('art/sharp/coast.webp', COAST, 300, {'x0': 45, 'x1': 1625, 'top': 58}),
    **{s: (SURVEY+s+'.webp', FOLD, 200, {}) for s in ('fold', 'autumn', 'winter', 'spring')},
    'panorama': ('art/sharp/panorama.webp', PAN, 200, {}),
    'whole': (SURVEY+'whole.webp', PAN, 200, {}),
    'eastern': (SURVEY+'easternPaint.webp', PAN, 200, {'offset': 1288}),
    'kingdom': ('art/acrylic/details/kingdom.webp', KING, 230, {}),
    'tournament': ('art/acrylic/details/tournament.webp', TOUR, 260, {}),
    'yard': ('art/sharp/yard.webp', YARD, 340, {}),
    'shore': ('art/journeys/shorelineApproach.webp', SHORE, 280, {'sun': (1388, 115, 28, 84), 'rocks': 900}),
}
for name in sys.argv[1:] or PLATES:
    source, line, depth, extra = PLATES[name]
    build(name, source, line, depth, **extra)
    print(name)
