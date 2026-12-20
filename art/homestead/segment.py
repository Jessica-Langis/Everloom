"""Connected-component segmentation of the alpha sprite sheets (numpy + Pillow)."""
import numpy as np
from PIL import Image, ImageFilter

def components(alpha, thresh=30, gap=3, min_area=150, down=2):
    """Return bounding boxes (x0,y0,x1,y1) of connected alpha regions, merging parts
    closer than `gap` px. Labeling runs on a down-sampled, dilated mask."""
    m = Image.fromarray(((alpha > thresh) * 255).astype('uint8'))
    sm = m.resize((m.width // down, m.height // down), Image.BOX).point(lambda v: 255 if v > 40 else 0)
    if gap:
        sm = sm.filter(ImageFilter.MaxFilter(2 * (gap // down) + 1))
    a = np.asarray(sm) > 0
    h, w = a.shape
    lab = np.zeros((h, w), np.int32)
    n = 0
    boxes = []
    for y in range(h):
        row = a[y]
        for x in np.flatnonzero(row & (lab[y] == 0)):
            if lab[y, x]: continue
            n += 1
            stack = [(y, x)]; lab[y, x] = n
            x0 = x1 = x; y0 = y1 = y; area = 0
            while stack:
                cy, cx = stack.pop(); area += 1
                x0 = min(x0, cx); x1 = max(x1, cx); y0 = min(y0, cy); y1 = max(y1, cy)
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and a[ny, nx] and not lab[ny, nx]:
                        lab[ny, nx] = n; stack.append((ny, nx))
            if area >= min_area // (down * down):
                boxes.append((x0 * down, y0 * down, (x1 + 1) * down, (y1 + 1) * down))
    return boxes

def tight(alpha, box, thresh=20):
    x0, y0, x1, y1 = box
    sub = alpha[y0:y1, x0:x1] > thresh
    ys, xs = np.where(sub)
    return (x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1)

def rows(boxes, tol=40):
    """Group boxes into rows by their vertical centre."""
    out = []
    for b in sorted(boxes, key=lambda b: (b[1] + b[3]) / 2):
        c = (b[1] + b[3]) / 2
        if out and abs(out[-1][0] - c) < tol:
            out[-1][1].append(b)
            out[-1][0] = (out[-1][0] * (len(out[-1][1]) - 1) + c) / len(out[-1][1])
        else:
            out.append([c, [b]])
    return [sorted(r[1], key=lambda b: b[0]) for r in out]

def split_band(alpha, y0, y1, x0=0, x1=None, thresh=30, gap=2, min_w=6):
    """Split a horizontal band into columns separated by empty columns; returns tight boxes."""
    x1 = x1 or alpha.shape[1]
    occ = (alpha[y0:y1, x0:x1] > thresh).any(0)
    out = []; start = None; blank = 0
    for i, v in enumerate(list(occ) + [False] * (gap + 1)):
        if v:
            if start is None: start = i
            blank = 0
        elif start is not None:
            blank += 1
            if blank > gap:
                end = i - blank + 1
                if end - start >= min_w:
                    out.append(tight(alpha, (x0 + start, y0, x0 + end, y1)))
                start = None
    return out

def split_at(alpha, y0, y1, edges, win=22, thresh=30):
    """Cut a band at the emptiest column near each guessed boundary; returns tight boxes."""
    occ = (alpha[y0:y1] > thresh).sum(0)
    cuts = []
    for e in edges:
        lo, hi = max(0, e - win), min(alpha.shape[1] - 1, e + win)
        cuts.append(lo + int(np.argmin(occ[lo:hi + 1])))
    bounds = [0] + cuts + [alpha.shape[1]]
    out = []
    for a, b in zip(bounds, bounds[1:]):
        if (alpha[y0:y1, a:b] > thresh).any():
            out.append(tight(alpha, (a, y0, b, y1)))
    return out
