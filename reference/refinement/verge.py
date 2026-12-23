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
            'gate': (690, 955, 60), 'bloom': (975, 942, 120), 'far': (1190, 946, 80),
            'sill': (850, 958, 70), 'edge': (1640, 950, 55)}


def P(i, x, y, s, shade=.9, flip=False):
    return dict(id=i, x=x, y=y, scale=s * 1.2, shade=shade, **({'flip': True} if flip else {}))


# Three depths, generated from one layout so all seasons share the same beds.
#   back: taller, slightly shaded, mostly at the two corners (framing)
#   mid:  the body of each bed
#   front: low cover, moss, litter and small flowers that close the gaps
# Each zone: (x0, x1, base y, count, scale factor). The lawn centre stays low and open.
ZONES = {
    'back':  [(0, 230, 915, 10, 1.34), (240, 330, 935, 2, .7), (1030, 1190, 930, 3, .62), (1590, 1672, 915, 4, 1.25)],
    'mid':   [(0, 340, 940, 15, 1.0), (400, 700, 950, 10, .78), (900, 1300, 946, 13, .85), (1560, 1672, 938, 4, .9)],
    'front': [(0, 800, 966, 30, 1.0), (800, 1330, 964, 19, 1.0), (1480, 1672, 964, 6, 1.0)],
}
SPECIES = {  # (id, base scale) per layer
    '': {'back': [(V+'fern-green-small', .56), (V+'lavender-clump', .42), (V+'grass-tuft-green', .52), (V+'shrub-low', .46), (V+'fern-green-small', .5), (V+'astilbe-pink', .36)],
         'mid': [(V+'fern-green-small', .42), (V+'grass-tuft-green-b', .42), (V+'grass-tuft-green', .38), (V+'daisy-grass-clump', .34), (V+'shrub-low', .34), (V+'primrose-white', .28), (V+'moss-mound-a', .38), (V+'primrose-violet', .27)],
         'front': [(V+'moss-mound-a', .34), (V+'ivy-trail', .42), (V+'grass-tuft-long', .34), (V+'grass-tuft-green', .27), (V+'primrose-violet', .20), (V+'daisy-white', .22), (V+'buttercup-yellow', .19), (V+'seedling-sprout', .26)]},
    'spring': {'back': [(V+'fern-green-small', .5), (V+'fiddlehead-pair', .42), (V+'grass-tuft-green', .5), (V+'shrub-low', .44), (V+'cosmos-pink', .34)],
               'mid': [(V+'fern-green-small', .36), (V+'fiddlehead-pair', .32), (V+'primrose-white', .29), (V+'primrose-violet', .30), (V+'daisy-grass-clump', .34), (V+'grass-tuft-green-b', .40), (V+'buttercup-yellow', .28), (V+'moss-mound-a', .36)],
               'front': [(V+'moss-mound-a', .34), (V+'ivy-trail', .40), (V+'seedling-sprout', .30), (V+'daisy-white', .23), (V+'primrose-violet', .21), (V+'primrose-white', .21), (V+'grass-tuft-green', .26)]},
    'autumn': {'back': [(V+'fern-autumn-orange', .5), (V+'grass-tuft-green', .54), (V+'fern-green-small', .46), (V+'shrub-low', .46), (V+'grass-tuft-long', .5)],
               'mid': [(V+'fern-autumn-orange', .34), (V+'grass-tuft-green', .42), (V+'grass-tuft-long', .42), (V+'moss-mound-a', .38), (V+'shrub-low', .32), (V+'fern-green-small', .34)],
               'front': [(V+'moss-mound-a', .34), (V+'fern-autumn-orange', .24), (V+'ivy-trail', .40), (V+'shrub-low', .26), (V+'grass-tuft-green', .27), (V+'grass-tuft-long', .32)]},
    'winter': {'back': [(V+'grass-tuft-long', .52), (V+'grass-tuft-green', .52), (V+'fern-autumn-orange', .40), (V+'shrub-low', .40)],
               'mid': [(V+'grass-tuft-long', .44), (V+'grass-tuft-green', .38), (V+'moss-mound-a', .40), (V+'ivy-trail', .36), (V+'fern-autumn-orange', .28)],
               'front': [(V+'moss-mound-a', .36), (V+'shrub-low', .24), (V+'ivy-trail', .38), (V+'grass-tuft-long', .32), (V+'grass-tuft-green', .25)]},
}
SHADE = {'back': .74, 'mid': .88, 'front': .93}
SEASON_SHADE = {'': 1, 'spring': 1.02, 'autumn': .9, 'winter': .72}


def layout(season):
    rng = np.random.default_rng(17)
    out = []
    for layer in ('back', 'mid', 'front'):
        for x0, x1, base, count, grow in ZONES[layer]:
            species = SPECIES[season][layer]
            order = rng.permutation(count)
            for i in range(count):
                x = x0 + (i + rng.uniform(.15, .85)) * (x1 - x0) / count
                ident, scale = species[(order[i] + len(out)) % len(species)]
                out.append(P(ident, round(x), round(base + rng.normal(0, 6)), scale * grow * rng.uniform(.82, 1.12),
                             round(SHADE[layer] * SEASON_SHADE[season] * rng.uniform(.93, 1.05), 2), bool(rng.integers(2))))
    return out


PLANTS = {season: layout(season) for season in SPECIES}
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
