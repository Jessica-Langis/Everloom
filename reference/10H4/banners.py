"""Clean backgrounds for the painted banners, so a lost cloth leaves wall, sky
or field behind it. Run before materials.py: python3 reference/10H4/banners.py
Exemplar fill (Criminisi) from the same painting; the pole in front of a hanging
banner is kept. Writes reference/10H4/bare/<view>-<kind><index>.png and bare.json."""
import json
import os
import re
import subprocess
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

OUT = 'reference/10H4/bare'
PLATES = {'kingdom': 'art/acrylic/kingdom.webp', 'tournament': 'art/acrylic/tournament.webp',
          'panorama': 'art/acrylic/panorama.webp'}
R = 3  # patch radius
# Banners that hang behind a central pole; the others hang from a bar or bracket.
POLES = {'kingdom.banner1', 'kingdom.banner2', 'kingdom.banner3', 'kingdom.banner4'}


# Fills that pass review at native size. Only these cloths may tear or vanish;
# the rest stay up and fade, rather than leave a smear where they hung.
CLEAN = {'panorama.flag0', 'kingdom.banner0', 'kingdom.banner1'} \
    | {f'kingdom.flag{i}' for i in (1, 3, 4, 6, 7, 8, 9)} \
    | {f'tournament.flag{i}' for i in (0, 1, 3, 4, 5, 7, 8)} \
    | {f'tournament.banner{i}' for i in (2, 3, 4, 5, 6, 7)}


def fabric():
    """The surveyed banner list, read from the module that animates it."""
    src = open('engine/valley-motion.mjs').read()
    a = src.index('const tournamentPennants') if 'const tournamentPennants' in src and src.index('const tournamentPennants') < src.index('function valleyPennant') else src.index('function valleyPennant')
    b = src.index('\nfunction ', src.index('const valleyFabric=') + 20)
    b = src.rfind('\n}', 0, b) + 2
    js = src[a:b] + '\nconsole.log(JSON.stringify(valleyFabric))'
    return json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)


def inpaint(img, hole, rows):
    img = img.astype(np.float32)
    hole = hole.copy()
    conf = (~hole).astype(np.float32)
    H, W = hole.shape
    k = 2 * R + 1
    full = ~ndimage.binary_dilation(hole, iterations=R)
    full[:R] = full[-R:] = False
    full[:, :R] = full[:, -R:] = False
    # Never borrow another cloth or its gold.
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    cloth = ((r > g * 1.9) & (r > b * 1.5) & (r > 80)) | ((b > r * 1.6) & (b > g * 1.25) & (b < 165)) \
        | ((r > 185) & (g > 110) & (b < 70) & (r > g * 1.15))
    full &= ~ndimage.binary_dilation(cloth, iterations=R + 1)
    sy, sx = np.nonzero(full)
    views = np.lib.stride_tricks.sliding_window_view(img, (k, k), axis=(0, 1))
    source = views[sy - R, sx - R].copy()  # n, 3, k, k
    while hole.any():
        front = hole & ndimage.binary_dilation(~hole)
        fy, fx = np.nonzero(front)
        c = ndimage.uniform_filter(conf, k)[fy, fx]
        grey = img.mean(-1)
        gy, gx = np.gradient(np.where(hole, ndimage.uniform_filter(grey, k), grey))
        ny, nx = np.gradient(ndimage.uniform_filter(hole.astype(np.float32), 3))
        data = np.abs(-gx[fy, fx] * ny[fy, fx] + gy[fy, fx] * nx[fy, fx]) / 255 + .02
        i = int(np.argmax(c * data))
        y, x = fy[i], fx[i]
        known = ~hole[y - R:y + R + 1, x - R:x + R + 1]
        target = img[y - R:y + R + 1, x - R:x + R + 1].transpose(2, 0, 1)
        near = (np.abs(sy - y) <= 60) & (np.abs(sx - x) <= 60)
        pool = source[near]
        cost = (((pool - target) ** 2) * known).sum((1, 2, 3))
        cost += known.sum() * ((sy[near] - y) ** 2 * rows + (sx[near] - x) ** 2 * .03)
        best = np.nonzero(near)[0][int(np.argmin(cost))]
        patch = source[best].transpose(1, 2, 0)
        unknown = ~known
        img[y - R:y + R + 1, x - R:x + R + 1][unknown] = patch[unknown]
        conf[y - R:y + R + 1, x - R:x + R + 1][unknown] = c[i]
        hole[y - R:y + R + 1, x - R:x + R + 1] = False
    return np.clip(img, 0, 255).astype(np.uint8)


def carry(img, hole):
    """Level courses (rails, sand, turf): carry each row across from both sides."""
    out = img.astype(np.float32)
    for y in range(img.shape[0]):
        xs = np.nonzero(hole[y])[0]
        if not len(xs):
            continue
        a, b = xs[0], xs[-1] + 1
        n = b - a
        for x in range(a, b):
            t = np.clip(((x - a) / max(1, n - 1) - .3) / .4, 0, 1)
            left = out[y, a - 1 - (x - a) % max(1, min(n, a))]
            right = out[y, b + (b - 1 - x) % max(1, min(n, img.shape[1] - b))]
            out[y, x] = left * (1 - t) + right * t
    return out.astype(np.uint8)


def box(spec, hanging):
    anchor, amp, sections = spec[:3]
    lo = min(s[1] for s in sections)
    hi = max(s[2] for s in sections)
    length = sections[-1][0]
    return (lo, anchor, hi, anchor + length) if hanging else (anchor, lo, anchor + length, hi)


def cloth_mask(rgb, x0, y0, x1, y1):
    """Dyed cloth inside the surveyed box, with its emblem and gold trim."""
    r, g, b = (rgb[..., i].astype(np.float32) for i in range(3))
    dye = ((r > g * 1.7) & (r > b * 1.4) & (r > 70)) | ((b > r * 1.4) & (b > g * 1.15) & (b > 60))
    near = np.zeros_like(dye)
    near[max(0, y0 - 5):y1 + 6, max(0, x0 - 5):x1 + 6] = True
    dye &= near
    labels, n = ndimage.label(ndimage.binary_closing(dye, iterations=2))
    if not n:
        return dye
    sizes = ndimage.sum(dye, labels, range(1, n + 1))
    keep = np.isin(labels, [i + 1 for i in range(n) if sizes[i] >= .12 * sizes.max()])
    keep = ndimage.binary_fill_holes(keep)
    # Fill between the two dyed edges of each row, for the pole and emblem.
    for y in range(keep.shape[0]):
        xs = np.nonzero(keep[y])[0]
        if len(xs):
            keep[y, xs[0]:xs[-1] + 1] = True
    return ndimage.binary_dilation(keep, iterations=3) & near


# 10H.5. Where the colour test missed emblems and trim, the cloth is traced by
# hand (plate pixels) and the ground behind it rebuilt patch by patch. The third
# value is the column of a pole that runs on behind the cloth.
HAND = {
    'kingdom.flag0': ('1234,122 1240,122 1246,125 1251,127 1259,128 1260,130 1252,132 1256,134 1261,137 1258,138 1250,137 1244,135 1234,135', 5, None),
    'kingdom.flag2': ('1536,128 1542,129 1546,132 1551,134 1557,133 1564,135 1564,138 1557,139 1561,141 1565,145 1562,145 1555,144 1550,144 1545,142 1536,141', 5, None),
    'kingdom.flag5': ('795,394 801,395 807,397 811,398 817,397 819,402 824,408 815,406 805,406 795,404', 5, None),
    'kingdom.banner2': ('833,396 853,396 853,447 849,443 843,432 840,434 836,447 833,431', 5, 843.6),
    'kingdom.banner3': ('1005,396 1029,396 1028,455 1026,455 1017.5,435 1008,456 1006,455', 5, 1017),
    'kingdom.banner4': ('1072,393 1093,393 1093,451 1090,451 1083,431 1073,452 1071,451', 5, 1083.5),
    'tournament.flag2': ('193,366 201,368 211,374 221,379 229,381 237,381 245,387 253,391 262,395 266,399 255,398 247,396 242,395 252,400 260,407 250,406 240,402 228,400 218,398 210,395 200,396 193,395', 7, None),
    'tournament.flag6': ('949,469 956,471 963,474 970,478 979,480 986,482 991,487 985,488 975,487 970,488 960,487 949,486', 5, None),
    'tournament.flag9': ('1323,487 1336,491 1349,495 1349,501 1335,500 1323,499', 5, None),
    'tournament.banner0': ('110,374 158,370 156,511 152,512 132,467 112,508 109,506', 5, None),
    'tournament.banner1': ('1421,384 1491,384 1488,467 1462,512 1458,512 1425,469', 6, None),
}

# Where a fill may borrow paint (plate x0,y0,x1,y1 boxes) and its patch half-size.
DONORS = {
    'kingdom.flag0': ([(1240, 96, 1300, 121), (1262, 122, 1300, 136), (1190, 96, 1228, 150)], 3),
    'kingdom.flag2': ([(1546, 96, 1610, 127), (1568, 128, 1610, 162), (1490, 96, 1528, 150)], 3),
    'kingdom.flag5': ([(796, 368, 870, 392), (826, 395, 872, 420)], 3),
    'tournament.flag2': ([(196, 335, 300, 366), (255, 366, 300, 394), (196, 408, 262, 430)], 4),
    'tournament.banner1': ([(1390, 385, 1419, 530), (1494, 385, 1525, 530), (1420, 514, 1494, 550)], 6),
}


def patch_fill(img, hole, half=3, reach=34, allowed=None):
    """Exemplar fill: grow inward from the rim with whole painted patches, taking
    the most structured edge first so rails and courses carry through."""
    out = img.astype(np.float32).copy()
    hole = hole.copy()
    known = ~hole
    out[hole] = 0
    H, W = hole.shape
    size = 2 * half + 1
    source = ~ndimage.binary_dilation(hole, iterations=half + 1)
    source[:half] = source[-half:] = source[:, :half] = source[:, -half:] = False
    # Never borrow dyed cloth.
    r_, g_, b_ = (img[..., i].astype(np.float32) for i in range(3))
    dyed = ((r_ > 120) & (r_ > 1.9 * g_)) | ((b_ > 70) & (b_ > 1.45 * r_) & (b_ > 1.2 * g_) & (r_ < 80))
    source &= ~ndimage.binary_dilation(dyed, iterations=half)
    if allowed is not None:
        source &= allowed
    confidence = known.astype(np.float32)
    while hole.any():
        front = hole & ndimage.binary_dilation(~hole)
        grey = out.mean(2)
        gy, gx = np.gradient(grey)
        gy[hole], gx[hole] = 0, 0
        ny, nx = np.gradient(ndimage.gaussian_filter(hole.astype(np.float32), 1.2))
        worth = ndimage.uniform_filter(confidence, size)
        edge = np.abs(-gy * nx + gx * ny) / (np.hypot(nx, ny) + 1e-6) / 255
        score = np.where(front, worth * (edge + .03), -1)
        y, x = np.unravel_index(score.argmax(), score.shape)
        y, x = min(max(y, half), H - half - 1), min(max(x, half), W - half - 1)
        target = out[y - half:y + half + 1, x - half:x + half + 1]
        have = ~hole[y - half:y + half + 1, x - half:x + half + 1]
        best, choice = None, None
        r = reach
        while choice is None:
            ys, xs = np.nonzero(source[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1])
            for sy, sx in zip(ys + max(0, y - r), xs + max(0, x - r)):
                cand = out[sy - half:sy + half + 1, sx - half:sx + half + 1]
                cost = ((cand - target)[have] ** 2).sum() + 2 * ((sy - y) ** 2 + (sx - x) ** 2)
                if best is None or cost < best:
                    best, choice = cost, cand
            r *= 2
        fill = ~have
        target[fill] = choice[fill]
        confidence[y - half:y + half + 1, x - half:x + half + 1][fill] = worth[y, x]
        hole[y - half:y + half + 1, x - half:x + half + 1] = False
    return out.clip(0, 255).astype(np.uint8)


def traced(plate, key):
    """Bare background and cloth mask for a hand-traced banner."""
    points, _, pole = HAND[key]
    pts = [tuple(map(float, p.split(','))) for p in points.split()]
    boxes, half = DONORS.get(key, (None, 3))
    M = 110 if boxes else 44
    ax = max(0, int(min(x for x, _ in pts)) - M)
    ay = max(0, int(min(y for _, y in pts)) - M)
    crop = plate[ay:int(max(y for _, y in pts)) + M, ax:int(max(x for x, _ in pts)) + M].copy()
    big = Image.new('L', (crop.shape[1] * 4, crop.shape[0] * 4), 0)
    ImageDraw.Draw(big).polygon([((x - ax) * 4, (y - ay) * 4) for x, y in pts], fill=255)
    mask = np.asarray(big.resize((crop.shape[1], crop.shape[0]), Image.BOX)) > 90
    # Cover the dark outline round the dyed cloth as well.
    hole = ndimage.binary_dilation(mask)
    allowed = None
    if boxes:
        allowed = np.zeros(hole.shape, bool)
        for x0, y0, x1, y1 in boxes:
            allowed[max(0, y0 - ay):y1 - ay, max(0, x0 - ax):x1 - ax] = True
        allowed &= ~ndimage.binary_dilation(hole, iterations=half + 1)
    filled = patch_fill(crop, hole, half, allowed=allowed)
    if pole is not None:
        x = int(round(pole - ax))
        ys, _ = np.nonzero(hole)
        below = crop[ys.max() + 2:ys.max() + 10, x - 1:x + 2]
        reps = int(np.ceil((ys.max() - ys.min() + 2) / len(below))) + 1
        stem = np.concatenate([below, below[::-1]] * reps)
        soft = np.array([.6, 1, .6])[None, :, None]
        for i, y in enumerate(range(ys.min(), ys.max() + 2)):
            filled[y, x - 1:x + 2] = (filled[y, x - 1:x + 2] * (1 - soft[0]) + stem[i] * soft[0]).astype(np.uint8)
    return ax, ay, crop, filled, hole


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for view, lists in fabric().items():
        if view not in PLATES:
            continue
        plate = np.asarray(Image.open(PLATES[view]).convert('RGB'))
        for kind, specs in (('flag', lists['flags']), ('banner', lists['banners'])):
            hanging = kind == 'banner'
            for n, spec in enumerate(specs):
                x0, y0, x1, y1 = (int(round(v)) for v in box(spec, hanging))
                key = f'{view}.{kind}{n}'
                if key in HAND:
                    ax, ay, crop, filled, mask = traced(plate, key)
                    ys, xs = np.nonzero(mask)
                    alpha = (ndimage.gaussian_filter(mask.astype(np.float32), .6) * 255).astype(np.uint8)
                    alpha[mask] = 255
                else:
                    M = 44
                    ax, ay = max(0, x0 - M), max(0, y0 - M)
                    crop = plate[ay:y1 + M, ax:x1 + M].copy()
                    mask = cloth_mask(crop, x0 - ax, y0 - ay, x1 - ax, y1 - ay)
                    if not mask.any():
                        continue
                    ys, xs = np.nonzero(mask)
                    hole = mask.copy()
                    pole = None
                    if f'{view}.{kind}{n}' in POLES:
                        # The pole shows below the cloth; where it does, leave it standing.
                        below = crop[ys.max() + 3:ys.max() + 12].astype(np.float32).mean(0)
                        cx = (xs.min() + xs.max()) // 2
                        span = range(cx - 4, cx + 5)
                        pole = max(span, key=lambda c: (below[c, 0] - below[c, 1]) - .02 * below[c].sum())
                    # Fences, rails and masonry courses run level, so look along the row.
                    rail = view == 'tournament' and hanging and n >= 2
                    filled = carry(crop, hole) if rail else inpaint(crop, hole, .03)
                    if pole is not None:
                        top, bottom = ys.min(), ys.max()
                        stem = crop[bottom + 3:bottom + 15, pole - 1:pole + 2]
                        reps = int(np.ceil((bottom - top + 4) / len(stem)))
                        stem = np.concatenate([stem, stem[::-1]] * reps)[:bottom - top + 4]
                        seg = filled[top:top + len(stem), pole - 1:pole + 2]
                        soft = np.array([.55, 1, .55])[None, :, None]
                        seg[:] = (seg * (1 - soft) + stem[:len(seg)] * soft).astype(np.uint8)
                    alpha = (ndimage.gaussian_filter(mask.astype(np.float32), .6) * 255).astype(np.uint8)
                    alpha[mask] = 255
                y2, x2 = ys.max() + 2, xs.max() + 2
                y3, x3 = max(0, ys.min() - 1), max(0, xs.min() - 1)
                rgba = np.dstack([filled, alpha])[y3:y2, x3:x2]
                name = f'{view}-{kind}{n}'
                Image.fromarray(rgba, 'RGBA').save(f'{OUT}/{name}.png')
                meta[f'{view}.{kind}{n}'] = [int(ax + x3), int(ay + y3), int(f'{view}.{kind}{n}' in CLEAN or f'{view}.{kind}{n}' in HAND)]
    json.dump(meta, open(f'{OUT}/bare.json', 'w'), separators=(',', ':'))
    print(len(meta), 'banners')


if __name__ == '__main__':
    main()
