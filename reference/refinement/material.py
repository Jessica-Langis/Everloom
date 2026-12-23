"""10H.1: lay approved painted impasto pieces over the two smooth landscape plates.

Run from the repository root:
    python3 reference/refinement/material.py panorama coast
    python3 reference/whole/prepare.py
    python3 reference/refinement/knife.py whole
    python3 reference/refinement/material.py whole

Every piece comes from the 10G.4B and 10G.6 libraries (no quarantined entry).
A piece lends its brushwork: its own light and shade ride on the colour already
under it, so composition, season and light stay the plate's. Plates are read from
the commit before this pass, so reruns never stack.
"""
import io, json, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
import knife

BASE = 'aaf179d'
LIB4, LIB6 = 'reference/10G.4B/library/', 'reference/10G.6/library/'
quarantined = {e['id'] for e in json.load(open('reference/10G.4B/registry.json'))['materials']
               if e.get('quarantine')}


def plate_at(path):
    data = subprocess.check_output(['git', 'show', f'{BASE}:{path}'])
    return np.asarray(Image.open(io.BytesIO(data)).convert('RGB'), np.float32)


def load(name):
    """'veg/x' style key: 10G.4B family/name, or 6:folder/name."""
    if name.startswith('6:'):
        path = LIB6 + name[2:] + '.webp'
    else:
        family, short = name.split('/')
        prefix = {'vegetation': 'veg', 'terrain': 'ter', 'water': 'wat', 'trees': 'tre', 'masonry': 'mas'}[family]
        ident = f'acr.{prefix}.{short}'
        assert ident not in quarantined, ident
        path = f'{LIB4}{family}/{ident}.webp'
    return Image.open(path).convert('RGBA')


def blur(a, radius):
    return knife.blur(a, radius)


def lay(out, tone, mask, pieces, scale, size, step, contrast, strength, seed, angle=(0, 0),
        anchor=.5, chroma=.18, lift=0, aspect=None):
    """Jittered grid of pieces. size=(w, h) and step are in plate pixels at scale 1."""
    rng = np.random.default_rng(seed)
    H, W = mask.shape
    y = 0.0
    while y < H:
        s = scale(y)
        dy = max(2.0, step * s)
        x = rng.random() * dy
        while x < W:
            px, py = x + (rng.random() - .5) * dy, y + (rng.random() - .5) * dy
            x += dy
            ix, iy = int(min(max(px, 0), W - 1)), int(min(max(py, 0), H - 1))
            if mask[iy, ix] <= .5:
                continue
            piece = pieces[rng.integers(len(pieces))]
            if rng.random() < .5:
                piece = piece.transpose(Image.FLIP_LEFT_RIGHT)
            grow = s * (.7 + .65 * rng.random())
            w, h = max(3, round(size[0] * grow)), max(3, round(size[1] * grow))
            small = piece.resize((w, h), Image.LANCZOS)
            turn = rng.normal(angle[0], angle[1])
            if abs(turn) > 1:
                small = small.rotate(turn, Image.BICUBIC, expand=True)
            a = np.asarray(small, np.float32)
            h, w = a.shape[:2]
            x0, y0 = int(px - w / 2), int(py - h * anchor)
            cx0, cy0, cx1, cy1 = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
            if cx1 <= cx0 or cy1 <= cy0:
                continue
            a = a[cy0 - y0:cy1 - y0, cx0 - x0:cx1 - x0]
            alpha = a[..., 3] / 255
            if alpha.sum() < 4:
                continue
            rgb = a[..., :3]
            lum = rgb @ [.3, .59, .11]
            mean = (lum * alpha).sum() / alpha.sum()
            colour = (rgb * alpha[..., None]).sum((0, 1)) / alpha.sum()
            hue = (rgb - lum[..., None]) - (colour - mean)
            base = tone[iy, ix] + lift + rng.normal(0, 6)
            paint = base + ((lum - mean) * contrast)[..., None] + hue * chroma
            alpha = (alpha * strength * mask.soft[cy0:cy1, cx0:cx1] if hasattr(mask, 'soft')
                     else alpha * strength)[..., None]
            region = out[cy0:cy1, cx0:cx1]
            out[cy0:cy1, cx0:cx1] = region + (np.clip(paint, 0, 255) - region) * alpha
        y += dy


class Mask(np.ndarray):
    pass


def reach(m, pixels):
    """A mask that also knows how far its pieces may break the silhouette."""
    out = (m > .5).astype(np.float32).view(Mask)
    out.soft = knife.polygon_dilate(np.asarray(out), pixels)
    return out


P = {
    'canopy': ['6:oak/summer-cluster-large', '6:oak/summer-dense-cluster', '6:oak/summer-spray-diagonal',
               '6:oak/summer-leaf-spray-dark', '6:oak/early-autumn-gold-cluster'],
    'grass': ['vegetation/grass-tuft-green', 'vegetation/grass-tuft-green-b', 'vegetation/grass-tuft-long'],
    'fern': ['vegetation/fern-green-small'],
    'flower': ['vegetation/daisy-grass-clump', 'vegetation/buttercup-yellow', 'vegetation/cosmos-pink'],
    'rock': ['6:floor/moss-rocks', 'terrain/rocky-soil-slabs', 'terrain/rocky-soil-grey'],
    'bark': ['trees/bark-oak-rust', 'trees/bark-oak-moss-edge', 'trees/bark-moss-patches'],
    'earth': ['terrain/dirt-plain-a', 'terrain/path-worn-ruts', 'terrain/path-dry-orange'],
    'broad': ['terrain/dirt-plain-a', 'terrain/dirt-plain-b'],
}


def water_pieces():
    registry = json.load(open('reference/10G.4B/registry.json'))['materials']
    names = [e['name'] for e in registry if e['family'] == 'water' and not e.get('quarantine')
             and any(k in e['name'] for k in ('ripple', 'stroke', 'calm', 'flow', 'glint', 'stream', 'wave'))]
    return ['water/' + n for n in names[:14]]


def paint(plate, layers, scale, season, detail=True):
    """layers: {name: mask} from the knife plan."""
    pieces = {k: [load(n) for n in v] for k, v in P.items()}
    pieces['water'] = [load(n) for n in water_pieces()]
    tone = blur(plate, 1.6)
    out = plate.copy()
    get = lambda name: layers.get(name, np.zeros(plate.shape[:2], np.float32))
    wide = lambda y: max(.62, scale(y))
    # Ground first, then the forms that stand on it.
    lay(out, blur(plate, 4), reach(get('hill'), 1), pieces['broad'], scale, (46, 20), 17, .42, .8, 1, (-14, 9))
    lay(out, tone, reach(get('soil'), 1), pieces['earth'], scale, (26, 14), 10, .6, .85, 2, (-6, 8), chroma=.25)
    lay(out, tone, reach(get('water'), 0), pieces['water'], wide, (30, 9), 9, .55, .72, 3, (0, 3), chroma=.12)
    grass = np.maximum(get('grass'), get('reed'))
    lay(out, tone, reach(grass, 2), pieces['grass'], wide, (14, 20), 6.0, .7, .82, 4, (-26, 10), anchor=.8)
    lay(out, tone, reach(get('wood'), 2), pieces['canopy'], wide, (14, 12), 7, .7, .85, 5, (0, 30))
    lay(out, tone, reach(get('rock'), 1), pieces['rock'], wide, (16, 13), 7, .7, .88, 6, (0, 25), chroma=.1)
    lay(out, tone, reach(get('bark'), 0), pieces['bark'], wide, (9, 26), 6, .68, .85, 7, (0, 9))
    crown = reach(get('canopy'), 4)
    # Winter keeps its drawn branches: overlaid twig pieces read as separate thornbushes.
    if season != 'winter':
        lay(out, tone, crown, pieces['canopy'], wide, (19, 16), 8.5, .82, .9, 8, (0, 32))
        # A second, smaller pass of lit sprays breaks the rounded masses.
        lit = reach((np.asarray(get('canopy')) > .5) & (tone @ [.3, .59, .11] > 105), 4)
        lay(out, tone, lit, pieces['canopy'], wide, (13, 11), 10, .95, .9, 9, (0, 45), lift=13)
    return out


def layers_of(reference, config):
    found = {}
    for m, name, _, _, _ in knife.build(reference, config):
        found[name] = np.maximum(found[name], m) if name in found else m
    return found


def accents(out, plate, layers, scale, season, top, seed=31):
    """Ferns and flower heads in the near ground, keeping their own petals."""
    if season == 'winter':
        return
    near = (np.asarray(layers.get('grass', 0)) > .5).astype(np.float32)
    near[:top] = 0
    rng = np.random.default_rng(seed)
    ys, xs = np.nonzero(near)
    if not len(ys):
        return
    tone = blur(plate, 3)
    # Drifts, not a sprinkle: a few places, several plants of one kind in each.
    for kind, count, size, keep in (('fern', 16, (26, 20), .12), ('flower', 20, (13, 12), .45)):
        pieces = [load(n) for n in P[kind]]
        for _ in range(count):
            i = rng.integers(len(ys))
            own_piece = pieces[rng.integers(len(pieces))]
            for _ in range(rng.integers(3, 7)):
              y = int(ys[i] + rng.normal(0, 7) * scale(ys[i]))
              x = int(xs[i] + rng.normal(0, 20) * scale(ys[i]))
              if not (0 <= x < out.shape[1] and 0 <= y < out.shape[0]) or near[y, x] < .5:
                  continue
              s = scale(y) * (.6 + .6 * rng.random())
              piece = own_piece.resize((max(5, round(size[0] * s)), max(5, round(size[1] * s))), Image.LANCZOS)
              a = np.asarray(piece, np.float32)
              h, w = a.shape[:2]
              x0, y0 = x - w // 2, y - int(h * .85)
              if x0 < 0 or y0 < 0 or x0 + w > out.shape[1] or y0 + h > out.shape[0]:
                  continue
              alpha = a[..., 3:] / 255 * .84
              light = (tone[y, x] @ [.3, .59, .11]) / 140
              own = np.clip(a[..., :3] * light, 0, 255)
              graded = own * keep + (tone[y, x] + (own - own.mean((0, 1))) * .75) * (1 - keep)
              region = out[y0:y0 + h, x0:x0 + w]
              out[y0:y0 + h, x0:x0 + w] = region + (np.clip(graded, 0, 255) - region) * alpha


def depth_blend(plate, painted, depth, guard):
    weight = np.array([depth(y) for y in range(plate.shape[0])], np.float32)[:, None, None]
    return plate + (painted - plate) * weight * guard[..., None]


def wheel(out, box, seed):
    """Weathered grain inside a painted wheel; the runtime turns these same pixels."""
    x, y, rx, ry = box
    bark = load('trees/bark-oak-rust').resize((int(rx * 2.6), int(ry * 2.6)), Image.LANCZOS)
    a = np.asarray(bark.crop((int(rx * .3), int(ry * .3), int(rx * .3) + int(rx * 2), int(ry * .3) + int(ry * 2))), np.float32)
    h, w = a.shape[:2]
    lum = a[..., :3] @ [.3, .59, .11]
    yy, xx = np.mgrid[:h, :w]
    inside = np.clip((1 - ((xx - w / 2) / rx) ** 2 - ((yy - h / 2) / ry) ** 2) * 4, 0, 1)
    x0, y0 = int(x - rx), int(y - ry)
    region = out[y0:y0 + h, x0:x0 + w]
    wood = np.clip((region @ [.3, .59, .11]) / 150, 0, 1)
    out[y0:y0 + h, x0:x0 + w] = np.clip(region + ((lum - lum.mean()) * .6 * inside * wood)[..., None], 0, 255)


def save(a, path):
    im = knife.image(a)
    if path.endswith('.png'):
        im.save(path, optimize=True)
    else:
        im.save(path, 'WEBP', quality=93, method=6)
    print(path, 'painted')


def run(name):
    if name == 'panorama':
        path = 'art/acrylic/panorama.webp'
        plate = plate_at(path)
        config = knife.panorama_config()
        layers = layers_of(plate, config)
        painted = paint(plate, layers, config['scale'], 'summer')
        accents(painted, plate, layers, config['scale'], 'summer', 480)
        guard = 1 - knife.polygon((plate.shape[1], plate.shape[0]), config['protect'], 2)
        out = depth_blend(plate, painted, knife.ramp([(0, .4), (150, .62), (330, .92), (724, 1)]), guard)
        wheel(out, (393 * 2172 / 1920, 381 * 724 / 640, 9, 13), 1)
        save(out, path)
    elif name == 'coast':
        config = knife.coast_config()
        reference = plate_at('gallery/fold.png')
        size = (reference.shape[1], reference.shape[0])
        layers = layers_of(reference, config)
        guard = 1 - knife.polygon(size, config['protect'] + config['fronds'], 3)
        depth = knife.ramp([(0, .35), (250, .55), (480, .85), (941, 1)])
        for path, season in (('gallery/fold.png', 'summer'), ('engine/spring.webp', 'spring'),
                             ('engine/autumn.webp', 'autumn'), ('engine/winter.webp', 'winter')):
            plate = plate_at(path)
            if (plate.shape[1], plate.shape[0]) != size:
                plate = np.asarray(knife.image(plate).resize(size, Image.LANCZOS), np.float32)
            painted = paint(plate, layers, config['scale'], season)
            accents(painted, plate, layers, config['scale'], season, 640)
            save(depth_blend(plate, painted, depth, guard), path)
    elif name == 'whole':
        path = 'art/acrylic/whole.webp'
        plate = np.asarray(Image.open(path).convert('RGB'), np.float32)
        h, w = plate.shape[:2]
        scale = knife.ramp([(0, 1), (724, 1.3), (h, 1.75)])
        ground = np.zeros((h, w), np.float32)
        ground[700:] = 1
        r, g, b = plate[..., 0], plate[..., 1], plate[..., 2]
        layers = {'grass': ground * (g > b + 8), 'rock': ground * ((plate.max(-1) - plate.min(-1) < 42) & (g > 80))}
        painted = paint(plate, layers, scale, 'summer')
        accents(painted, plate, layers, scale, 'summer', 760)
        save(depth_blend(plate, painted, knife.ramp([(700, 0), (760, .9), (h, 1)]), np.ones((h, w), np.float32)), path)


if __name__ == '__main__':
    sys.path.insert(0, 'reference/refinement')
    for target in sys.argv[1:]:
        run(target)
