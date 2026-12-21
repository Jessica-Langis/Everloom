"""10G.4B stage 1: find every item on each owner sheet. Writes nothing into the sources.
Alpha sheets: components of alpha>8 grouped with a dilation so detached droplets stay with their wave.
Opaque boards: paper = everything reachable from the border through pixels within a tolerance of the border
colour; every other pixel (including cream-coloured paint inside a swatch) is foreground."""
import numpy as np
from PIL import Image
from seg import dilate, erode, flood, label

def grow(seed_lab, allowed, steps):
    """Assign `allowed` pixels to the nearest seed label by simultaneous 4-neighbour growth (at most `steps` pixels)."""
    from seg import shift
    lab = seed_lab.copy()
    for _ in range(steps):
        empty = (lab == 0) & allowed
        if not empty.any(): break
        cand = np.zeros_like(lab)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            cand = np.maximum(cand, shift(lab, dy, dx, 0))
        lab[empty] = cand[empty]
    return lab

def reading_order(items):
    items.sort(key=lambda r: (r['y0'] + r['y1']) / 2); rows = []
    for r in items:
        cy = (r['y0'] + r['y1']) / 2
        for row in rows:
            if abs(cy - row['cy']) < max(30, 0.5 * row['h']): row['items'].append(r); break
        else: rows.append(dict(cy=cy, h=r['y1'] - r['y0'], items=[r]))
    out = []
    for ri, row in enumerate(sorted(rows, key=lambda r: r['cy'])):
        for ci, r in enumerate(sorted(row['items'], key=lambda r: r['x0'])): r['row'], r['col'] = ri, ci; out.append(r)
    return out

def detect(path, kind, attach=True):
    """Returns (items, labels). labels: int32 map, 0 = not part of any item."""
    rgba = np.asarray(Image.open(path).convert('RGBA'))
    if kind == 'alpha':
        a = rgba[..., 3]; allowed = a > 8
        l, n = label(a > 200); sz = np.bincount(l.ravel()); big = [i for i in range(1, n + 1) if sz[i] >= 4000]
        # seeds: big bodies; small seeds join a big body within 40 px, otherwise stand alone (small clouds, wisps, drops)
        seeds = np.zeros_like(l); k = 0; remap = {}
        for i in big: k += 1; remap[i] = k
        near = dilate(np.isin(l, big), 20)
        for i in range(1, n + 1):
            if i in remap or sz[i] < 150: continue
            m = l == i
            if attach and (m & near).any():
                # attach to the nearest big body later by growth; mark as seed of nearest label
                ys, xs = np.nonzero(m); cy, cx = int(ys.mean()), int(xs.mean())
                best = None
                for b in big:
                    yb, xb = np.nonzero(l == b); d = np.min((yb - cy) ** 2 + (xb - cx) ** 2)
                    if best is None or d < best[0]: best = (d, b)
                remap[i] = remap[best[1]]
            else: k += 1; remap[i] = k
        for i, v in remap.items(): seeds[l == i] = v
        lab = grow(seeds, allowed, 16)
    else:
        a = rgba[..., :3].astype(np.int16)
        ring = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
        bg = np.median(ring, 0); d = np.abs(a - bg).sum(2)
        border = np.zeros(d.shape, bool); border[0] = border[-1] = border[:, 0] = border[:, -1] = True
        fg = erode(dilate(~flood(border, d < 45), 1), 1)          # exact edges (tight tolerance)
        sp = erode(dilate(~flood(border, d < 70), 1), 1)           # looser paper test, used only to find seeds
        res = []
        for r in range(0, 22, 2):
            e = erode(sp, r) if r else sp; l, n = label(e); sz = np.bincount(l.ravel())[1:]; res.append((r, int((sz > 5000).sum()), e))
        top = max(c for _, c, _ in res); r, _, e = next(t for t in res if t[1] >= 0.88 * top)
        l, n = label(e); sz = np.bincount(l.ravel()); keep = np.zeros(n + 1, np.int32); k = 0
        for i in range(1, n + 1):
            if sz[i] > 5000: k += 1; keep[i] = k
        lab = grow(keep[l], fg, r + 8)
    if kind == 'alpha': fg = allowed
    return finish(lab), lab, fg

def finish(lab):
    items = []
    for i in range(1, int(lab.max()) + 1):
        ys, xs = np.nonzero(lab == i)
        if len(ys) < 600: continue
        items.append(dict(x0=int(xs.min()), y0=int(ys.min()), x1=int(xs.max()) + 1, y1=int(ys.max()) + 1, area=int(len(ys)), lab=i))
    return reading_order(items)

def apply_hints(items, lab, fg, hints, rgb=None):
    """hints: list of dict(replace=[(row,col),...], rect=(x0,y0,x1,y1)). Re-cuts items the automatic pass got wrong
    (touching swatches, cream paint close to the paper colour). New pixels = pixels of the replaced items plus
    unassigned foreground inside the rect; replaced pixels outside every rect are released."""
    lab = lab.copy(); nxt = int(lab.max()) + 1; byrc = {(r['row'], r['col']): r['lab'] for r in items}
    olds = sorted({byrc[rc] for h in hints for rc in h['replace']}); src = np.isin(lab, olds); free = (lab == 0) & fg
    lab[src] = 0
    for h in hints:
        x0, y0, x1, y1 = h['rect']; box = np.zeros(lab.shape, bool); box[y0:y1, x0:x1] = True
        old = [byrc[rc] for rc in h['replace']]
        if h.get('tol'):                      # pale paint close to the paper colour: local paper estimate and tighter tolerance
            sub = rgb[y0:y1, x0:x1, :3].astype(np.int16); ring = np.concatenate([sub[:4].reshape(-1, 3), sub[-4:].reshape(-1, 3), sub[:, :4].reshape(-1, 3), sub[:, -4:].reshape(-1, 3)])
            dd = np.abs(sub - np.median(ring, 0)).sum(2); bd = np.zeros(dd.shape, bool); bd[0] = bd[-1] = bd[:, 0] = bd[:, -1] = True
            loc = erode(dilate(~flood(bd, dd < h['tol']), 1), 1); l2, n2 = label(loc); sz2 = np.bincount(l2.ravel()); sz2[0] = 0
            keep = l2 == int(sz2.argmax()); keep |= (l2 > 0) & (sz2[l2] > 1500)
            m = np.zeros(lab.shape, bool); m[y0:y1, x0:x1] = keep; new = m & (lab == 0)
        else: new = box & (src | free) & (lab == 0)
        lab[new] = nxt; nxt += 1
    return finish(lab), lab
