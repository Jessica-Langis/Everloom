"""Replant the Homestead close-up verge with small native-looking woodland planting.

Run from the repository root:  python3 reference/refinement/verge.py
Writes art/homestead/acrylic/verge{,-spring,-autumn,-winter}.webp with the existing runtime
contract (1672x941 RGBA). Sprites come from the registered 10G.4B / 10G.6 libraries; they are
reduced, graded toward the yard plate, brushed with the knife strokes of knife.py and
bedded in blades coloured from the plate beneath. Rollback: the pre-change files are at 8ce4dd3.
"""
import io, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).parent))
sys.path.insert(0, str(ROOT / 'reference/10G.4B.1/verge'))
sys.path.insert(0, str(ROOT / 'reference/10G.6/verge'))
import knife
import compose as C
import seasons as S  # widens C.load to the 10G.6 oak and woodland-floor ids

W, H = 1672, 941
V, F = 'acr.veg.', 'acr10g6.floor.'
yard = Image.open(ROOT / 'art/homestead/acrylic/yard.webp').convert('RGB')
ground = np.asarray(yard, dtype=np.float32)


def overlay_xy(px, py):
    x, y = C.to_overlay(px, py)
    return x, y


def plate_at(ox, oy):
    px, py = C.OX + ox * C.SX, C.OY + oy * C.SY
    return ground[int(np.clip(py, 0, H - 1)), int(np.clip(px, 0, W - 1))]


# Irregular clusters: (centre x, base y, spread). Bare gaps between them show the yard.
CLUSTERS = {'left': (95, 940, 120), 'root': (255, 950, 70), 'mid': (500, 946, 110),
            'gate': (690, 955, 60), 'bloom': (975, 942, 120), 'far': (1190, 946, 80)}


def P(i, x, y, s, shade=.9, flip=False):
    return dict(id=i, x=x, y=y, scale=s * 1.2, shade=shade, **({'flip': True} if flip else {}))


PLANTS = {
    '': [P(V+'fern-green-small', 70, 948, .66), P(V+'grass-tuft-green', 150, 952, .55), P(V+'fern-green-small', 235, 955, .42, .86, True),
         P(V+'moss-mound-a', 150, 960, .5), P(V+'grass-tuft-green', 300, 958, .40), P(V+'ivy-trail', 450, 955, .55),
         P(V+'grass-tuft-green-b', 520, 950, .48, .9, True), P(V+'primrose-white', 560, 956, .34), P(V+'moss-mound-a', 640, 962, .4),
         P(V+'grass-tuft-green', 700, 958, .34), P(V+'grass-tuft-green', 920, 950, .42), P(V+'primrose-violet', 968, 954, .34),
         P(V+'daisy-white', 1030, 950, .40), P(V+'fern-green-small', 1095, 955, .45), P(V+'grass-tuft-green-b', 1190, 952, .50),
         P(V+'buttercup-yellow', 1238, 958, .28), P(V+'moss-mound-a', 1275, 964, .36)],
    'spring': [P(V+'fern-green-small', 70, 950, .55), P(V+'fiddlehead-pair', 140, 955, .5), P(V+'fiddlehead-pair', 215, 958, .38, .9, True),
               P(V+'moss-mound-a', 160, 960, .48), P(V+'primrose-white', 290, 956, .34), P(V+'ivy-trail', 450, 955, .52),
               P(V+'primrose-violet', 505, 954, .36), P(V+'seedling-sprout', 570, 958, .45), P(V+'grass-tuft-green', 655, 958, .34),
               P(V+'grass-tuft-green-b', 920, 950, .46), P(V+'daisy-white', 975, 952, .40), P(V+'buttercup-yellow', 1045, 956, .32),
               P(V+'fern-green-small', 1110, 958, .40, .9, True), P(V+'primrose-violet', 1180, 954, .30), P(V+'grass-tuft-green', 1225, 955, .42)],
    'autumn': [P(V+'fern-autumn-orange', 75, 950, .50, .72), P(V+'grass-tuft-green', 160, 955, .58, .82), P(V+'moss-mound-a', 235, 960, .48, .85),
               P(V+'grass-tuft-green', 450, 955, .42, .78, True), P(V+'ivy-trail', 505, 958, .52, .82),
               P(V+'grass-tuft-green-b', 590, 962, .34, .8, True), P(V+'grass-tuft-green', 680, 958, .34, .75), P(V+'grass-tuft-green', 935, 950, .52, .85),
               P(V+'fern-autumn-orange', 1025, 956, .34, .66, True), P(V+'grass-tuft-green', 975, 960, .36, .8), P(V+'moss-mound-a', 1105, 962, .42, .8),
               P(V+'grass-tuft-green', 1195, 952, .48, .8, True)],
    'winter': [P(V+'grass-tuft-green', 75, 952, .55, .62), P(V+'moss-mound-a', 170, 960, .52, .7), P(V+'grass-tuft-long', 260, 960, .48, .62),
               P(V+'ivy-trail', 450, 955, .50, .68), P(V+'grass-tuft-green', 540, 956, .40, .6, True), P(V+'moss-mound-a', 620, 968, .34, .7),
               P(V+'grass-tuft-long', 930, 952, .52, .62), P(V+'moss-mound-a', 1015, 962, .45, .7), P(V+'grass-tuft-green', 1100, 956, .42, .6),
               P(V+'ivy-trail', 1190, 958, .42, .65, True)],
}
BLADE_TINT = {'': (6, 10, -6), 'spring': (2, 16, -4), 'autumn': (22, 0, -20), 'winter': (-4, -10, 0)}


SEASON_TONE = {'': (1, 1, 1), 'spring': (.99, 1.03, .97), 'autumn': (1.17, .97, .7), 'winter': (1.03, .97, .9)}


def grade(rgb, alpha):
    """Pull sprite colour toward the yard foreground and calm the glossy contrast."""
    target = ground[760:930, 80:1300].reshape(-1, 3)
    weight = alpha > .5
    mean = rgb[weight].mean(0)
    soft = mean + (rgb - mean) * .72
    soft += (target.mean(0) - mean) * .34
    lum = soft @ np.array([.3, .59, .11], dtype=np.float32)
    return np.clip(lum[..., None] + (soft - lum[..., None]) * .86, 0, 255)


def blades(season, seed):
    """Thin grass in front of each cluster, coloured from the ground it grows out of."""
    rng = np.random.default_rng(seed)
    ss = 2
    canvas = Image.new('RGBA', (W * ss, H * ss))
    d = ImageDraw.Draw(canvas)
    tint = np.array(BLADE_TINT[season])
    for cx, cy, spread in CLUSTERS.values():
        for _ in range(int(spread * 3.2)):
            px = cx + rng.normal(0, spread * .55)
            py = cy + rng.normal(8, 9)
            x, y = overlay_xy(px, py)
            height = rng.uniform(10, 38) * max(.45, 1 - abs(px - cx) / (spread * 1.6))
            lean = rng.normal(3, 8)
            colour = np.clip(plate_at(x, y - 4) + tint + rng.normal(0, 16), 0, 255).astype(int)
            mid = (x + lean * .35, y - height * .62 / C.SY)
            tip = (x + lean, y - height / C.SY)
            d.line([(x * ss, y * ss), (mid[0] * ss, mid[1] * ss)], fill=(*colour, 235), width=int(2.6 * ss))
            d.line([(mid[0] * ss, mid[1] * ss), (tip[0] * ss, tip[1] * ss)],
                   fill=(*np.clip(colour + 16, 0, 255), 215), width=int(1.4 * ss))
    return canvas.resize((W, H), Image.LANCZOS)


def build(season):
    canvas = C.build({'placements': PLANTS[season]})
    a = np.asarray(canvas, dtype=np.float32)
    rgb, alpha = a[..., :3], a[..., 3] / 255
    rgb = grade(rgb, alpha)
    rgb = np.clip(rgb * np.array(SEASON_TONE[season], dtype=np.float32), 0, 255)
    # Brush over the sprites so their outlines become paint rather than cut leaves.
    mask = (alpha > .45).astype(np.float32)
    strokes = knife.plan(mask, 'wood', lambda y: .95, None, 40 + len(season))
    brushed = knife.paint(rgb.copy(), [(mask, 'wood', strokes, .4, 1)], seed=5)
    rgb = np.where(mask[..., None] > 0, brushed, rgb)
    # Keep fronds and petals legible under the pigment.
    rgb = np.clip(rgb + (rgb - knife.blur(rgb, 1.6)) * .55, 0, 255)
    grown = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
                       .filter(ImageFilter.GaussianBlur(1.1)), dtype=np.float32) / 255
    # Break the silhouette and sink every base into the ground.
    rng = np.random.default_rng(9)
    noise = np.asarray(Image.fromarray((rng.random((H // 4, W // 4)) * 255).astype(np.uint8))
                       .resize((W, H), Image.BICUBIC), dtype=np.float32) / 255
    alpha = np.maximum(alpha, grown * (noise > .66))
    ys = np.arange(H)[:, None]
    for item in PLANTS[season]:
        x, base = overlay_xy(item['x'], item['y'])
        span = slice(max(0, int(x - 90)), min(W, int(x + 90)))
        alpha[:, span] = np.where((ys > base - 26) & (ys <= base + 2),
                                  alpha[:, span] * np.clip((base + 2 - ys) / 28 + .12, 0, 1), alpha[:, span])
    sprites = Image.fromarray(np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    out = Image.new('RGBA', (W, H))
    out.alpha_composite(sprites)
    out.alpha_composite(blades(season, 70 + len(season)))
    return out


if __name__ == '__main__':
    for season in PLANTS:
        name = 'verge' + ('-' + season if season else '') + '.webp'
        out = ROOT / 'art/homestead/acrylic' / name
        build(season).save(out, quality=94, alpha_quality=100, method=6)
        print(name, out.stat().st_size // 1024, 'KB')
