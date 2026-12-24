"""Repaint a cut-out so it sits in one of the approved scenes: the scene's colour
and light, directional brush dabs, raised paint, a broken edge and a lit side.
Deterministic: the same source gives the same atlas."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

# saturation, warm/cool gain, contrast, and the colour the shadows lean towards
SCENES = {
    'kingdom': (1.2, (1.08, 1.06, .95), 1.14, (34, 52, 46)),   # hard golden noon
    'coast': (.98, (1.01, .98, .90), 1.07, (44, 48, 40)),     # soft olive-gold
}
LUMA = np.array([.2126, .7152, .0722], np.float32)


def grade(rgb, scene):
    sat, gain, contrast, shadow = SCENES[scene]
    lum = (rgb @ LUMA)[..., None]
    out = lum + (rgb - lum) * sat
    out = (out - 112) * contrast + 112
    out *= np.array(gain, np.float32)
    dark = np.clip(1 - lum / 110, 0, 1) * .34
    return np.clip(out * (1 - dark) + np.array(shadow, np.float32) * dark, 0, 255)


def paint(cell, scene, seed=0, dab=(6.2, 2.5), step=2.3):
    """`cell` is an RGBA image at atlas resolution."""
    a = np.asarray(cell.convert('RGBA')).astype(np.float32)
    alpha = a[..., 3] / 255
    if not alpha.any():
        return cell
    rng = np.random.default_rng(1009 + seed)
    rgb = grade(a[..., :3], scene)
    # Strokes run along the forms: across the strongest change in tone.
    lum = ndimage.gaussian_filter((rgb @ LUMA) * alpha, .7)
    gx, gy = ndimage.sobel(lum, 1), ndimage.sobel(lum, 0)
    jxx, jyy, jxy = (ndimage.gaussian_filter(v, 2.2) for v in (gx * gx, gy * gy, gx * gy))
    angle = .5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2
    H, W = alpha.shape
    S = 4
    base = np.dstack([rgb, alpha * 255]).round().astype(np.uint8)
    layer = Image.new('RGBA', (W * S, H * S))
    g = ImageDraw.Draw(layer)
    pts = [(x, y) for y in np.arange(0, H, step) for x in np.arange(0, W, step)]
    rng.shuffle(pts)
    for x, y in pts:
        x, y = x + rng.uniform(-1, 1), y + rng.uniform(-1, 1)
        i, j = min(H - 1, max(0, int(y))), min(W - 1, max(0, int(x)))
        if alpha[i, j] < .6:
            continue
        col = rgb[i, j] * rng.normal(1, .11) + rng.normal(0, 5, 3)
        t = angle[i, j] + rng.normal(0, .22)
        length, width = dab[0] * rng.uniform(.6, 1.15), dab[1] * rng.uniform(.75, 1.15)
        u, v = np.array([np.cos(t), np.sin(t)]), np.array([-np.sin(t), np.cos(t)])
        c = np.array([x, y])
        quad = [c - u * length / 2, c - u * length * .2 + v * width / 2, c + u * length / 2,
                c + u * length * .2 - v * width / 2]
        g.polygon([tuple(p * S) for p in quad], fill=(*np.clip(col, 0, 255).astype(int), 225))
    strokes = np.asarray(layer.resize((W, H), Image.LANCZOS)).astype(np.float32)
    under = base.astype(np.float32)
    k = strokes[..., 3:] / 255 * .82
    out_a = np.maximum(alpha, strokes[..., 3] / 255 * .95)
    colour = np.where(alpha[..., None] > .02, under[..., :3] * (1 - k) + strokes[..., :3] * k, strokes[..., :3])
    # Raised paint, lit from the upper left like both paintings.
    height = ndimage.gaussian_filter(colour @ LUMA, .6)
    relief = (height - ndimage.shift(height, (1, 1), order=0, mode='nearest')) * .38
    # The side towards the sun catches it; the far side turns away.
    inside = out_a > .5
    lit = inside & ~ndimage.shift(inside, (2, 2), order=0, cval=False)
    shade = inside & ~ndimage.shift(inside, (-2, -2), order=0, cval=False)
    colour = colour + relief[..., None]
    colour[lit] = colour[lit] * .68 + np.array((250, 224, 156), np.float32) * .32
    colour[shade] *= .72
    out = np.dstack([np.clip(colour, 0, 255), out_a * 255]).round().astype(np.uint8)
    return Image.fromarray(out, 'RGBA')
