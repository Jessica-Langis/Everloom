"""Give the two photographic shorelines the brush of the approved impasto world.

The composition stays put: each picture is repainted in strokes that follow its
own forms, then takes the paint relief of the approved Kingdom painting. Run
from the repository root:  python art/style/prepare.py
"""
from hashlib import sha256
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

here = Path(__file__).parent; art = here.parent
TEXTURE = art / 'acrylic/details/kingdom.webp'
# A patch of its thickly painted sky: brushwork only, no objects (fractions).
PATCH = (.54, .01, .70, .12)
FILES = {'shorelineApproach': art / 'acrylic/details/shorelineApproach.webp',
         'shoreOriginal': art / 'journeys/shorelineApproach.webp',
         'pondApproach': art / 'acrylic/details/pondApproach.webp',
         'pondOriginal': art / 'journeys/pondApproach.webp'}
LUMA = np.array([.2126, .7152, .0722], np.float32)


def box(a, r):
    """Mean over a (2r+1) square."""
    for axis in (0, 1):
        pad = [(r + 1, r) if i == axis else (0, 0) for i in range(a.ndim)]
        total = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis, dtype=np.float64)
        n = 2 * r + 1
        a = (np.take(total, range(n, total.shape[axis]), axis) -
             np.take(total, range(0, total.shape[axis] - n), axis)).astype(np.float32) / n
    return a


def grain(size):
    """Raised-paint detail lifted from the approved painting, as -1..1."""
    source = Image.open(TEXTURE).convert('L')
    tile = source.crop(tuple(int(f * source.size[i % 2]) for i, f in enumerate(PATCH)))
    lum = np.asarray(tile).astype(np.float32)
    high = np.clip((lum - box(lum, 4)) / 40, -1, 1)
    # Mirrored repeats leave no seam.
    high = np.block([[high, high[:, ::-1]], [high[::-1], high[::-1, ::-1]]])
    W, H = size
    return np.tile(high, (H // high.shape[0] + 1, W // high.shape[1] + 1))[:H, :W]


def repaint(image, seed):
    rgb = np.asarray(image.filter(ImageFilter.MedianFilter(5))).astype(np.float32)
    lum = box(rgb @ LUMA, 1)
    gy, gx = np.gradient(lum)
    jxx, jyy, jxy = (box(box(v, 5), 5) for v in (gx * gx, gy * gy, gx * gy))
    angle = .5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2
    H, W = lum.shape
    rng = np.random.default_rng(seed)
    out = Image.fromarray(rgb.astype(np.uint8)).convert('RGBA')
    S = 2
    layer = Image.new('RGBA', (W * S, H * S))
    draw = ImageDraw.Draw(layer)
    pts = [(x, y) for y in range(0, H, 5) for x in range(0, W, 5)]
    rng.shuffle(pts)
    for x, y in pts:
        x, y = min(W - 1, max(0, x + rng.integers(-2, 3))), min(H - 1, max(0, y + rng.integers(-2, 3)))
        colour = np.clip(rgb[y, x] * rng.normal(1, .07), 0, 255).astype(int)
        t = angle[y, x] + rng.normal(0, .18)
        u = np.array([np.cos(t), np.sin(t)]); v = np.array([-u[1], u[0]])
        length, width = 14 * rng.uniform(.6, 1.2), 5 * rng.uniform(.7, 1.2)
        c = np.array([x, y])
        quad = [c - u * length / 2, c - u * length * .22 + v * width / 2, c + u * length / 2,
                c + u * length * .22 - v * width / 2]
        draw.polygon([tuple(p * S) for p in quad], fill=(*colour, 215))
    out.alpha_composite(layer.resize((W, H), Image.LANCZOS))
    paint = np.asarray(out.convert('RGB')).astype(np.float32)
    height = box(paint @ LUMA, 1)
    relief = (height - np.roll(height, (2, 2), (0, 1))) * .3
    paint = paint + relief[..., None] + grain((W, H))[..., None] * 9
    # The Kingdom's clear, warm daylight.
    mean = (paint @ LUMA)[..., None]
    paint = (mean + (paint - mean) * 1.12) * np.array((1.04, 1.02, .96), np.float32) + 4
    return Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8))


for n, (name, source) in enumerate(FILES.items()):
    repaint(Image.open(source).convert('RGB'), 71 + n // 2).save(here / (name + '.webp'), quality=88, method=6)
    print(name, (here / (name + '.webp')).stat().st_size, source.stat().st_size)
(here / 'sources.json').write_text(json.dumps(
    {str(p.relative_to(art)).replace('\\', '/'): sha256(p.read_bytes()).hexdigest()
     for p in [TEXTURE, *FILES.values()]}, indent=2) + '\n')
