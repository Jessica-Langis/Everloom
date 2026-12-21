"""10G.4B segmentation primitives (numpy + Pillow only; scipy/OpenCV are not installed and not needed)."""
import numpy as np
from PIL import Image

def shift(a, dy, dx, fill=False):
    out = np.full_like(a, fill); h, w = a.shape[:2]
    ys, yd = (slice(dy, h), slice(0, h - dy)) if dy >= 0 else (slice(0, h + dy), slice(-dy, h))
    xs, xd = (slice(dx, w), slice(0, w - dx)) if dx >= 0 else (slice(0, w + dx), slice(-dx, w))
    out[ys, xs] = a[yd, xd]; return out

def dilate(m, r=1):
    """Square structuring element, separable."""
    for _ in range(r):
        m = m | shift(m, 1, 0) | shift(m, -1, 0)
    for _ in range(r):
        m = m | shift(m, 0, 1) | shift(m, 0, -1)
    return m

def erode(m, r=1): return ~dilate(~m, r)

def flood(seed, allowed):
    """4-connected flood fill of `allowed` from `seed` (numpy iteration)."""
    cur = seed & allowed
    while True:
        nxt = (cur | shift(cur, 1, 0) | shift(cur, -1, 0) | shift(cur, 0, 1) | shift(cur, 0, -1)) & allowed
        if (nxt == cur).all(): return cur
        cur = nxt

def label(mask):
    """Connected components (4-connectivity) by union-find on run segments. Returns (labels, n)."""
    h, w = mask.shape; lab = np.zeros((h, w), np.int32); parent = [0]; n = 0
    def find(x):
        while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
        return x
    prev = np.zeros(w, np.int32)
    for y in range(h):
        row = mask[y]; cur = np.zeros(w, np.int32)
        xs = np.flatnonzero(row)
        if xs.size:
            starts = xs[np.r_[True, np.diff(xs) > 1]]; ends = xs[np.r_[np.diff(xs) > 1, True]]
            for s, e in zip(starts, ends):
                above = np.unique(prev[s:e + 1]); above = above[above > 0]
                if above.size == 0:
                    n += 1; parent.append(n); l = n
                else:
                    l = find(int(above[0]))
                    for o in above[1:]:
                        ro = find(int(o))
                        if ro != l: parent[ro] = l
                cur[s:e + 1] = l
        lab[y] = cur; prev = cur
    roots = np.array([find(i) for i in range(n + 1)]); uniq = np.unique(roots[1:]); remap = np.zeros(n + 1, np.int32)
    remap[uniq] = np.arange(1, len(uniq) + 1); remap = remap[roots]
    return remap[lab], len(uniq)

def fill_colors(rgb, valid, iters=3):
    """Defringe: replace colour of non-valid pixels by nearest valid neighbours' mean, growing outwards."""
    rgb = rgb.astype(np.float32).copy(); known = valid.copy()
    for _ in range(iters):
        acc = np.zeros_like(rgb); cnt = np.zeros(valid.shape, np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            k = shift(known, dy, dx); acc += shift(rgb, dy, dx) * k[..., None]; cnt += k
        new = (~known) & (cnt > 0); rgb[new] = acc[new] / cnt[new][:, None]; known = known | new
    return rgb.clip(0, 255).astype(np.uint8)
