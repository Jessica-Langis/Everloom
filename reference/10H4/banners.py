"""Clean backgrounds for the painted banners, so a lost cloth leaves wall, sky
or field behind it. Run before materials.py: python3 reference/10H4/banners.py
Exemplar fill (Criminisi) from the same painting; the pole in front of a hanging
banner is kept. Writes reference/10H4/bare/<view>-<kind><index>.png and bare.json."""
import json
import os
import re
import subprocess
import numpy as np
from PIL import Image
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
                meta[f'{view}.{kind}{n}'] = [int(ax + x3), int(ay + y3), int(f'{view}.{kind}{n}' in CLEAN)]
    json.dump(meta, open(f'{OUT}/bare.json', 'w'), separators=(',', ':'))
    print(len(meta), 'banners')


if __name__ == '__main__':
    main()
