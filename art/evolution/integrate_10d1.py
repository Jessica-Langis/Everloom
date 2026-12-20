"""10D.1: pack the sheet 07 cells used by guards and castle activity into art/people/guards.webp.

Run from the repository root:  python art/evolution/integrate_10d1.py
Needs only committed files (10D.webp, cells.tsv). No resampling: pixels are copied.
Conventions (see art/people/README.md, "Foot contact and ground anchors"):
  ground  = lowest opaque row of the trimmed cell (cell bottom edge)
  pivot   = locomotion groups: alpha-weighted x centroid of the whole silhouette (stable body centre)
            stance groups:     x centroid of the lowest 8 percent of opaque rows (the feet)
  k       = 64 / median body height of the group; body height ignores spears, plumes, banners
            and trumpets by counting only rows at least 35 percent as wide as the torso.
            Mounted groups reuse the foot guard k (same sheet scale).
Cell record: [x, y, w, h, pivot, k] in atlas pixels. Draw width w*k, height h*k, in 64-unit people units.
"""
import csv, json, statistics
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent
out = root.parent / 'people'
GROUPS = {  # name: (cell keys, kind, scale reference group)
    'guardStand': (['000', '001', '006', '007', '008', '010'], 'stance', None),
    'attendant': (['011', '012', '013'], 'stance', None),
    'guardWalk': (['002', '003', '004', '009', '005'], 'move', None),
    'mountedWalk': (['015', '016', '017', '018', '019'], 'move', 'guardWalk'),
    'mountedStand': (['022', '024'], 'stance', 'guardWalk'),
    'messengerWalk': (['034', '035', '036', '037', '038'], 'move', None),
    'messengerStand': (['039'], 'stance', None),
    'heraldWalk': (['072', '073', '079', '074'], 'move', None),
    'herald': (['069', '070', '071', '075', '077'], 'stance', None),
}

def body_height(a):
    alpha = a[:, :, 3] > 80
    width = alpha.sum(1)
    h = len(width)
    torso = np.median(width[int(h * .3):int(h * .7)])
    rows = np.nonzero(width >= torso * .35)[0]
    return int(rows[-1] - rows[0] + 1)

def trim(a):
    ys, xs = np.nonzero(a[:, :, 3] > 0)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def pivot(a, kind):
    alpha = a[:, :, 3].astype(float)
    if kind == 'move':
        cols = alpha.sum(0)
    else:
        rows = np.nonzero(alpha.sum(1) > 0)[0]
        n = max(2, int(len(rows) * .08))
        cols = alpha[rows[-n:]].sum(0)
    return round(float((cols * np.arange(len(cols))).sum() / cols.sum()), 1)

def build(groups=None, atlas_name='guards', cells_name='guard-cells', export='guardCells', sheet_no='07', W=512, height=None, sheet_file='10D.webp', task='10D'):
    groups = groups or GROUPS
    tsv = {r['key']: r for r in csv.DictReader((root / 'cells.tsv').open(), delimiter='\t')}
    sheet = Image.open(root / sheet_file).convert('RGBA')
    figures, order = {}, []
    for g, (keys, kind, ref) in groups.items():
        for k in keys:
            r = tsv[k if '.' in k else 's%s.' % sheet_no + k]
            assert r['task'] == task
            x, y, w, h = map(int, r['atlas_xywh'].split(','))
            a = trim(np.array(sheet.crop((x, y, x + w, y + h))))
            figures[(g, k)] = (a, r, pivot(a, kind))
        order.append(g)
    scale = {}
    for g, (keys, kind, ref) in groups.items():
        if isinstance(ref, float):  # props: fixed height in adults, from the cell's own height
            scale[g] = round(64 * ref / statistics.median(figures[(g, k)][0].shape[0] for k in keys), 4)
        elif not ref:
            scale[g] = round(64 / statistics.median(body_height(figures[(g, k)][0]) for k in keys), 4)
    for g, (keys, kind, ref) in groups.items():
        if isinstance(ref, str):
            scale[g] = scale[ref]
    u, v, shelf, cells = 2, 2, 0, {}
    placed = []
    for g in order:
        for k in groups[g][0]:
            a = figures[(g, k)][0]
            h, w = a.shape[:2]
            if u + w + 2 > W:
                u, v, shelf = 2, v + shelf + 3, 0
            placed.append((g, k, u, v))
            u += w + 3
            shelf = max(shelf, h)
    atlas = Image.new('RGBA', (W, v + shelf + 2))
    for g, k, x, y in placed:
        a, r, p = figures[(g, k)]
        atlas.paste(Image.fromarray(a), (x, y))
        cells.setdefault(g, []).append([x, y, a.shape[1], a.shape[0], p, scale[g]])
    atlas.save(out / (atlas_name + '.webp'), lossless=True, method=6)
    (out / (cells_name + '.mjs')).write_text('export const %s=' % export + json.dumps(cells, separators=(',', ':')) + '\n')
    print(atlas.size, {g: len(c) for g, c in cells.items()}, scale)

if __name__ == '__main__':
    build()
