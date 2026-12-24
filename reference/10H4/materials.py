"""Build art/structure/materials.webp and engine/structure-cells.mjs from the supplied sheets.
Run from the repository root: python3 reference/10H4/materials.py
`tile` cells are rectangular material swatches, used only inside a surveyed mask.
`keyed` cells are loose objects: the paper or baked checkerboard is flood-keyed away
and the edge is pulled in by a pixel so no pale halo survives."""
import json
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = 'reference/10H4/source/'
# name: (sheet, box, longest side in the atlas)
TILES = {
    'roofMoss': ('houses', (42, 552, 243, 692), 96), 'roofHole': ('houses', (791, 552, 973, 692), 96),
    'roofNew': ('houses', (1497, 552, 1637, 692), 96), 'shutterShut': ('houses', (282, 566, 440, 690), 64),
    'windowBroken': ('houses', (1020, 564, 1146, 690), 64), 'ivy': ('houses', (480, 552, 668, 692), 96),
    'stoneWeathered': ('homestead', (125, 662, 216, 725), 72), 'stoneDamaged': ('homestead', (229, 662, 321, 725), 72),
    'stoneRepaired': ('homestead', (334, 662, 429, 725), 72), 'timberNew': ('homestead', (774, 662, 868, 725), 72),
    'timberBroken': ('homestead', (668, 662, 762, 725), 72), 'shutterBoarded': ('homestead', (570, 778, 654, 837), 64),
    'doorBraced': ('homestead', (779, 778, 867, 837), 64),
    'scorch': ('curtain', (1833, 143, 1928, 238), 96), 'cracked': ('curtain', (1944, 143, 2038, 238), 96),
    'missing': ('curtain', (2056, 143, 2150, 238), 96), 'rafters': ('keep', (1460, 550, 1565, 659), 96),
}
KEYED = {
    'scaffold': ('bridge', (1588, 512, 1784, 712), 128), 'rubble': ('bridge', (946, 638, 1122, 714), 96),
    'timbers': ('bridge', (1180, 636, 1318, 708), 72), 'barrier': ('bridge', (1086, 514, 1308, 616), 96),
    'bridgeGrass': ('bridge', (1470, 648, 1582, 708), 64),
    'fern': ('garden', (948, 606, 1090, 708), 64), 'tuft': ('garden', (1096, 610, 1212, 706), 64),
    'leafy': ('garden', (642, 612, 790, 706), 64), 'mound': ('garden', (1392, 610, 1544, 706), 64),
    'bramble': ('garden', (1224, 618, 1372, 706), 64), 'flowers': ('garden', (186, 618, 326, 706), 64),
    'tornMask': ('banners', (726, 92, 978, 556), 128), 'raggedMask': ('banners', (1064, 92, 1308, 556), 128),
}


def keyed(a):
    """Alpha for an object on cream paper or a baked checkerboard."""
    rgb = a[..., :3].astype(np.int16)
    lo, spread = rgb.min(-1), rgb.max(-1) - rgb.min(-1)
    paper = (lo > 225) & (spread < 16) | (lo > 205) & (spread < 40) & (rgb[..., 0] >= rgb[..., 2])
    checker = (lo > 228) & (spread < 12)
    bg = checker if np.median(spread[:4]) < 8 else paper
    labels, n = ndimage.label(bg)
    sizes = np.bincount(labels.ravel(), minlength=n + 1)
    border = set(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    drop = np.array([i > 0 and (i in border or sizes[i] > 30) for i in range(n + 1)])
    solid = ~drop[labels]
    solid = ndimage.binary_erosion(solid, iterations=1)
    # Remove slivers of neighbouring pieces that only touch the box edge.
    labels, n = ndimage.label(solid)
    if n:
        sizes = np.bincount(labels.ravel())
        sizes[0] = 0
        edge = set(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
        for i in range(1, n + 1):
            if sizes[i] < 12 or i in edge and sizes[i] < .25 * sizes.max():
                solid[labels == i] = False
    return np.clip(ndimage.gaussian_filter(solid.astype(np.float32), .7) * 255, 0, 255).astype(np.uint8)


def main():
    sheets, cells, images = {}, {}, {}
    for group, table in (('tile', TILES), ('keyed', KEYED)):
        for name, (sheet, box, size) in table.items():
            im = sheets.setdefault(sheet, Image.open(f'{SRC}{sheet}.png').convert('RGB')).crop(box)
            a = np.asarray(im)
            solid = keyed(a) if group == 'keyed' else np.full(a.shape[:2], 255, np.uint8)
            if name == 'ivy':  # leaves only: the wall behind them must stay the painting's own
                r, g, b = (a[..., i].astype(np.int16) for i in range(3))
                solid = np.clip(ndimage.gaussian_filter(((g > r - 8) & (g > b + 18)).astype(np.float32), .8) * 290 - 30, 0, 255).astype(np.uint8)
            rgba = np.dstack([a, solid])
            out = Image.fromarray(rgba, 'RGBA')
            if group == 'keyed':
                out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
            out = out.convert('RGBa')
            out.thumbnail((size, size), Image.LANCZOS)
            images[name] = out.convert('RGBA')
    bare = json.load(open('reference/10H4/bare/bare.json'))
    for key in bare:
        images['bare.' + key] = Image.open(f"reference/10H4/bare/{key.replace('.', '-')}.png").convert('RGBA')
    # Shelf packing, tallest first.
    width, x, y, row = 768, 1, 1, 0
    for name, im in sorted(images.items(), key=lambda i: (-i[1].height, i[0])):
        if x + im.width + 1 > width:
            x, y, row = 1, y + row + 2, 0
        cells[name] = [x, y, im.width, im.height]
        x, row = x + im.width + 2, max(row, im.height)
    atlas = Image.new('RGBA', (width, y + row + 1))
    for name, (x, y, *_) in cells.items():
        atlas.paste(images[name], (x, y))
    atlas.save('art/structure/materials.webp', quality=90, method=6)
    with open('engine/structure-cells.mjs', 'w') as f:
        f.write('// Generated by reference/10H4/materials.py. Cells of art/structure/materials.webp.\n')
        f.write('export const structureCells=' + json.dumps(dict(sorted(cells.items())), separators=(',', ':')) + '\n')
        f.write('// Where each banner\'s bare background sits on its plate: x, y, clean enough to show.\n')
        f.write('export const bareBanners=' + json.dumps(bare, separators=(',', ':')) + '\n')
    print(atlas.size, len(cells))


main()
