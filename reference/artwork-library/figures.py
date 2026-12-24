"""Build the work-station atlases in art/worksites from the supplied figure sheets.
Run from the repository root: python3 reference/artwork-library/figures.py
Each pose is scaled by one factor per sheet and pinned by its feet, so a figure
never changes size or slides between frames."""
import numpy as np
from PIL import Image
from scipy import ndimage

from impasto import paint

CELL = (128, 104)
FEET = (64, 100)


def register(atlas, width, group):
    """Slide later poses so the planted part stays where the first pose put it."""
    a = np.asarray(atlas).copy()

    def planted(k):
        m = a[:, k * width:(k + 1) * width, 3] > 128
        ys = np.where(m.any(1))[0]
        m[:int(ys.max() - .35 * (ys.max() - ys.min()))] = False
        return m
    ref = planted(group[0])
    for k in group[1:]:
        m = planted(k)
        d = max(range(-24, 25), key=lambda d: (np.roll(m, d, 1) & ref).sum() / max(1, (np.roll(m, d, 1) | ref).sum()))
        cell = a[:, k * width:(k + 1) * width].copy()
        used = np.where(cell[..., 3].any(0))[0]
        d = int(np.clip(d, -used.min(), width - 1 - used.max()))
        a[:, k * width:(k + 1) * width] = np.roll(cell, d, 1)
    return Image.fromarray(a, 'RGBA')


def save(atlas, name, scene, groups=(), width=128):
    """Repaint every pose for the scene it stands in (see impasto.py). Baked here:
    a canvas filter at run time costs several times the whole frame."""
    for group in groups:
        atlas = register(atlas, width, group)
    out = Image.new('RGBA', atlas.size)
    for k in range(atlas.width // width):
        here = scene(k) if callable(scene) else scene
        out.paste(paint(atlas.crop((k * width, 0, (k + 1) * width, atlas.height)), here, seed=k), (k * width, 0))
    out.save(f'art/worksites/{name}.webp', quality=92, method=6)


def pose(a, labels, x, y):
    """The connected figure with most pixels around a point above its feet."""
    near = labels[max(0, y - 40):y + 40, max(0, x - 40):x + 40]
    ids, counts = np.unique(near[near > 0], return_counts=True)
    mask = ndimage.binary_dilation(labels == ids[counts.argmax()], iterations=2) & (a[..., 3] > 0)
    return mask


def build(name, source, standing, feet, scene, groups=(), solid=110):
    a = np.asarray(Image.open(source).convert('RGBA')).copy()
    a[a[..., 3] < 24, 3] = 0
    labels, _ = ndimage.label(a[..., 3] > solid)
    scale = 80 / standing
    atlas = Image.new('RGBA', (CELL[0] * len(feet), CELL[1]))
    for k, (fx, fy, px, py) in enumerate(feet):
        mask = pose(a, labels, px, py)
        ys, xs = np.where(mask)
        part = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        part[~mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 3] = 0
        im = Image.fromarray(part, 'RGBA').convert('RGBa')
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS).convert('RGBA')
        cell = Image.new('RGBA', CELL)
        cell.paste(im, (round(FEET[0] - (fx - xs.min()) * scale), round(FEET[1] - (ys.max() - ys.min()) * scale) - 1 + round((ys.max() - fy) * scale)), im)
        atlas.paste(cell, (k * CELL[0], 0))
    save(atlas, name, scene, groups)
    print(name, atlas.size)


# feet (x, y) and a point on the body (x, y), in sheet pixels
build('fishers', 'reference/artwork-library/source/fishers.png', 270, [
    (135, 294, 120, 140), (420, 294, 430, 130), (725, 294, 700, 120), (1045, 294, 1030, 120),
    (110, 605, 130, 470), (420, 605, 450, 450), (740, 605, 760, 440), (1080, 612, 1090, 430),
    (160, 912, 160, 750), (490, 912, 480, 750), (800, 912, 800, 750), (1120, 912, 1110, 750),
    (130, 1232, 150, 1090), (440, 1232, 450, 1060), (760, 1232, 750, 1080)],
    'coast', groups=[range(8), [12, 13, 14]])


def boxed(name, source, standing, boxes, width, scene, groups=(), cut=24, anchor='centre'):
    """Poses picked by a box on a 1300px-wide view of the sheet: every figure part
    centred in the box belongs to the pose. `anchor` holds the part that must not move."""
    im = Image.open(source).convert('RGBA')
    a = np.asarray(im).copy()
    a[a[..., 3] < cut, 3] = 0
    labels, n = ndimage.label(ndimage.binary_closing(a[..., 3] > 0, iterations=2))
    centres = ndimage.center_of_mass(labels > 0, labels, range(1, n + 1))
    sizes = np.bincount(labels.ravel())
    f, scale = a.shape[1] / 1300, 80 / standing
    atlas = Image.new('RGBA', (width * len(boxes), CELL[1]))
    for k, box in enumerate(boxes):
        x0, y0, x1, y1 = (v * f for v in box)
        ids = [i + 1 for i, (y, x) in enumerate(centres) if x0 <= x < x1 and y0 <= y < y1 and sizes[i + 1] > 120]
        mask = np.isin(labels, ids) & (a[..., 3] > 0)
        ys, xs = np.where(mask)
        part = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        part[~mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 3] = 0
        p = Image.fromarray(part, 'RGBA').convert('RGBa')
        p = p.resize((max(1, round(p.width * scale)), max(1, round(p.height * scale))), Image.LANCZOS).convert('RGBA')
        if p.width > width or p.height > FEET[1]:
            raise SystemExit(f'{name} {k} does not fit: {p.size}')
        x = {'left': 4, 'centre': (width - p.width) // 2, 'right': width - 4 - p.width}[anchor]
        cell = Image.new('RGBA', (width, CELL[1]))
        cell.paste(p, (x, FEET[1] - p.height))
        atlas.paste(cell, (k * width, 0))
    save(atlas, name, scene, groups, width)
    print(name, atlas.size)


SRC = 'reference/artwork-library/source/'
# Hammer blows 0-3, tongs 4, quench 5-6; the anvil on the right holds still.
boxed('smith', SRC + 'smith.png', 205, [(40, 0, 180, 165), (200, 0, 340, 165), (370, 0, 500, 165), (520, 0, 660, 165),
                                        (370, 330, 530, 488), (40, 488, 190, 650), (205, 488, 350, 650)], 128,
      'kingdom', groups=[range(4), [5, 6]], anchor='right')
boxed('forge', SRC + 'smith.png', 172, [(690, 165, 870, 325), (875, 165, 1060, 325), (1065, 165, 1250, 325)], 128, 'kingdom')
# Grooming 0-1, feeding 2-3.
boxed('stable', SRC + 'stable.png', 223, [(20, 0, 320, 240), (350, 0, 650, 240), (10, 250, 320, 480), (335, 250, 645, 480)], 128,
      'kingdom', groups=[[0, 1], [2, 3]], cut=215)
# Hoe 0-3, planting 4-5, scattering grain to hens 6-8.
boxed('farm', SRC + 'farm.png', 160, [(340, 0, 433, 175), (433, 0, 530, 175), (530, 0, 630, 175), (630, 0, 730, 175),
                                      (840, 40, 930, 175), (930, 40, 1018, 175),
                                      (950, 190, 1070, 345), (1070, 190, 1180, 345), (1180, 190, 1300, 345)], 128,
      lambda k: 'kingdom' if k >= 6 else 'coast', groups=[range(4), [4, 5], [6, 7, 8]], cut=215)
# Shepherd watching 0-1, pointing 2; sheep walking 3-6, grazing 7-9, standing 10, lying 11.
boxed('flock', SRC + 'shepherd.png', 158, [(20, 480, 170, 655), (190, 480, 345, 655), (360, 170, 510, 335),
                                           (20, 675, 135, 765), (135, 675, 245, 765), (245, 675, 355, 765), (355, 675, 460, 765),
                                           (800, 690, 900, 765), (905, 690, 1000, 765), (1005, 690, 1100, 765),
                                           (20, 770, 125, 867), (690, 780, 785, 867)], 128, 'coast', groups=[[0, 1], [7, 8, 9]], cut=215)


def props():
    """Still ground props for civilization states, one per 128 x 104 cell. `tall` is the
    height against an adult; boxes are in the pixels of the 1536 x 1024 sheets."""
    picks = [
        ('overgrown', (20, 290, 470, 545), 1.0),    # 0 broken cart
        ('overgrown', (875, 285, 1170, 500), .95),  # 1 split barrels
        ('overgrown', (360, 725, 830, 895), .6),    # 2 rubble
        ('overgrown', (10, 715, 350, 935), .8),     # 3 broken fence
        ('overgrown', (1170, 290, 1536, 500), .9),  # 4 wheel among stones
        ('defence', (295, 5, 668, 190), 1.0),       # 5 barricade
        ('defence', (5, 5, 265, 180), .9),          # 6 stake barrier
        ('reconstruction', (25, 550, 525, 768), .9),    # 7 stone cart
        ('reconstruction', (515, 400, 895, 548), .55),  # 8 roped timber
        ('reconstruction', (965, 572, 1258, 732), .6),  # 9 mortar sacks
        ('reconstruction', (890, 0, 1197, 382), 1.22),  # 10 hoist
        ('millwork', (540, 478, 725, 610), .7),     # 11 grain sacks
        ('millwork', (730, 480, 945, 610), .75),    # 12 flour barrels
        ('millwork', (340, 478, 545, 620), .8)]     # 13 loaded handcart
    atlas = Image.new('RGBA', (CELL[0] * len(picks), CELL[1]))
    for k, (sheet, (x0, y0, x1, y1), tall) in enumerate(picks):
        a = np.asarray(Image.open(f'{SRC}{sheet}.png').convert('RGBA')).copy()
        part = a[y0:y1, x0:x1].copy()
        part[part[..., 3] < 215, 3] = 0
        # Drop slivers of the neighbouring pieces that fall inside the box.
        labels, n = ndimage.label(part[..., 3] > 0)
        sizes = np.bincount(labels.ravel())
        edge = set(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
        for i in range(1, n + 1):
            if sizes[i] < 40 or i in edge and sizes[i] < .35 * sizes[1:].max():
                part[labels == i, 3] = 0
        ys, xs = np.where(part[..., 3] > 0)
        part = part[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        p = Image.fromarray(part, 'RGBA').convert('RGBa')
        p.thumbnail((124, round(80 * tall)), Image.LANCZOS)
        atlas.paste(p.convert('RGBA'), (k * CELL[0] + (CELL[0] - p.width) // 2, FEET[1] - p.height))
    save(atlas, 'props', 'coast')
    save(atlas, 'propsKingdom', 'kingdom')
    print('props', atlas.size)


props()
