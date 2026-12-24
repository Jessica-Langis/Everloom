"""Build art/depths/dolphin.webp from the supplied 12-pose swim sheet.
Run from the repository root: python3 reference/artwork-library/dolphin.py
The sheet has a baked checkerboard, so paper connected to the edge is keyed out,
and poses are registered on the head and dorsal fin, which hold still in a swim."""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage, signal

SOURCE = 'reference/artwork-library/source/dolphin-swim.png'
CELL = (256, 176)

rgb = np.asarray(Image.open(SOURCE).convert('RGB')).astype(int)
paper = (rgb.min(2) > 232) & (rgb.max(2) - rgb.min(2) < 12)
labels, _ = ndimage.label(paper)
border = np.unique(np.r_[labels[0], labels[-1], labels[:, 0], labels[:, -1]])
body = ~np.isin(labels, border[border > 0])
body = ndimage.binary_erosion(body, iterations=2)   # the pale extraction fringe
labels, count = ndimage.label(body)
sizes = ndimage.sum(body, labels, range(1, count + 1))
parts = [i + 1 for i, s in enumerate(sizes) if s > 3000]
assert len(parts) == 12, len(parts)
boxes = ndimage.find_objects(labels)
parts.sort(key=lambda i: (boxes[i - 1][0].start // 200, boxes[i - 1][1].start))

poses = []
for i in parts:
    ys, xs = boxes[i - 1]
    mask = labels[ys, xs] == i
    poses.append(np.dstack([rgb[ys, xs], mask * 255]).astype(np.uint8))

def front(a):
    mask = (a[..., 3] > 0).astype(float)
    return mask[:, mask.shape[1] // 2:]

# Offset of each pose so that its front half lies on the level pose's.
base = front(poses[6])
offsets = []
for a in poses:
    f = front(a)
    c = signal.fftconvolve(base, f[::-1, ::-1])
    y, x = np.unravel_index(c.argmax(), c.shape)
    dy, dx = y - (f.shape[0] - 1), x - (f.shape[1] - 1)
    offsets.append((dx + poses[6].shape[1] // 2 - a.shape[1] // 2, dy))

left = min(x for x, _ in offsets)
top = min(y for _, y in offsets)
right = max(x + a.shape[1] for a, (x, _) in zip(poses, offsets))
bottom = max(y + a.shape[0] for a, (_, y) in zip(poses, offsets))
scale = min((CELL[0] - 4) / (right - left), (CELL[1] - 4) / (bottom - top))
strip = Image.new('RGBA', (CELL[0] * 12, CELL[1]))
pad = ((CELL[0] - (right - left) * scale) / 2, (CELL[1] - (bottom - top) * scale) / 2)
for k, (a, (x, y)) in enumerate(zip(poses, offsets)):
    sheet = Image.new('RGBA', (right - left, bottom - top))
    sheet.paste(Image.fromarray(a, 'RGBA'), (x - left, y - top))
    small = sheet.convert('RGBa').resize(
        (round(sheet.width * scale), round(sheet.height * scale)), Image.LANCZOS).convert('RGBA')
    strip.paste(small, (k * CELL[0] + round(pad[0]), round(pad[1])))

# Cells 12 and 13: the glide poses for rising and diving, keyed the same way and
# matched to the swim cycle's body size so a change of pose does not change scale.
def keyed(path, floor=222):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int)
    paper = (a.min(2) > floor) & (a.max(2) - a.min(2) < 12)
    labels, _ = ndimage.label(paper)
    border = np.unique(np.r_[labels[0], labels[-1], labels[:, 0], labels[:, -1]])
    body = ndimage.binary_erosion(~np.isin(labels, border[border > 0]), iterations=2)
    labels, count = ndimage.label(body)
    sizes = ndimage.sum(body, labels, range(1, count + 1))
    body = labels == 1 + int(np.argmax(sizes))
    ys, xs = ndimage.find_objects(body.astype(int))[0]
    return Image.fromarray(np.dstack([a[ys, xs], body[ys, xs] * 255]).astype(np.uint8), 'RGBA')

swim = np.median([(np.asarray(strip)[:, k * CELL[0]:(k + 1) * CELL[0], 3] > 127).sum() for k in range(12)])
full = Image.new('RGBA', (CELL[0] * 14, CELL[1]))
full.paste(strip, (0, 0))
for k, name in enumerate(('rise', 'dive'), 12):
    pose = keyed(f'reference/artwork-library/source/dolphin-{name}.png')
    size = min((swim / (np.asarray(pose)[..., 3] > 127).sum()) ** .5,
               (CELL[0] - 4) / pose.width, (CELL[1] - 4) / pose.height)
    small = pose.convert('RGBa').resize(
        (round(pose.width * size), round(pose.height * size)), Image.LANCZOS).convert('RGBA')
    full.paste(small, (k * CELL[0] + (CELL[0] - small.width) // 2, (CELL[1] - small.height) // 2))
strip = full
strip.save('art/depths/dolphin.webp', quality=90, method=6)
print('art/depths/dolphin.webp', strip.size)
