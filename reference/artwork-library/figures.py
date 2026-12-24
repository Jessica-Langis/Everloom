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


def creel(source):
    """10H.4C walk: eight poses, pinned by the cap so the carrier walks in place
    and the feet, not the body, do the moving."""
    a = np.asarray(Image.open(source).convert('RGBA')).copy()
    a[a[..., 3] < 24, 3] = 0
    labels, _ = ndimage.label(a[..., 3] > 110)
    ids = sorted(np.argsort(np.bincount(labels.ravel())[1:])[-8:] + 1, key=lambda i: np.nonzero(labels == i)[1].mean())
    atlas = Image.new('RGBA', (CELL[0] * 8, CELL[1]))
    scale = None
    for k, i in enumerate(ids):
        mask = ndimage.binary_dilation(labels == i, iterations=2) & (a[..., 3] > 0)
        ys, xs = np.nonzero(mask)
        part = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        part[~mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 3] = 0
        scale = scale or 80 / part.shape[0]
        pivot = xs[ys < ys.min() + 50].mean() - 40 - xs.min()
        im = Image.fromarray(part, 'RGBA').convert('RGBa')
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS).convert('RGBA')
        cell = Image.new('RGBA', CELL)
        cell.paste(im, (round(FEET[0] - pivot * scale), FEET[1] - im.height), im)
        atlas.paste(cell, (k * CELL[0], 0))
    save(atlas, 'creel', 'coast')
    print('creel', atlas.size)


creel('reference/artwork-library/source/creel.png')


def carry_key(source):
    """The mill sheet is painted on soft grey paper: watershed the figures off it."""
    a = np.asarray(Image.open(source).convert('RGB')).astype(np.float32)
    W=a.shape[1]/1536
    x0,y0,x1,y1=[int(v*W) for v in (20,108,930,280)]
    c=a[y0:y1,x0:x1]; g=c.mean(-1)
    std=np.sqrt(np.maximum(0,ndimage.uniform_filter(g*g,5)-ndimage.uniform_filter(g,5)**2))
    sat=c.max(-1)-c.min(-1)
    smooth=ndimage.gaussian_filter(c,(1,1,0))
    step=np.zeros(g.shape)
    for ax in (0,1):
        step=np.maximum(step,np.sqrt(((smooth-np.roll(smooth,1,ax))**2).sum(-1)))
        step=np.maximum(step,np.sqrt(((smooth-np.roll(smooth,-1,ax))**2).sum(-1)))
    soft=(step<7)&(std<9)
    lab,n=ndimage.label(soft)
    sizes=np.bincount(lab.ravel())
    border=set(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]))
    bg=np.isin(lab,[i for i in range(1,n+1) if i in border or sizes[i]>60])
    lum=ndimage.gaussian_filter(g,1)
    paper=np.stack([ndimage.uniform_filter(c[...,k]*bg,41) for k in range(3)],-1)/np.maximum(1e-6,ndimage.uniform_filter(bg.astype(float),41))[...,None]
    d=np.sqrt(((c-paper)**2).sum(-1))
    sure_fg=ndimage.binary_opening((d>55)|(lum<paper.mean(-1)-45),iterations=1)
    sure_bg=ndimage.binary_erosion(bg)&(d<16)
    grad=np.hypot(ndimage.sobel(ndimage.gaussian_filter(c.mean(-1),.7),0),ndimage.sobel(ndimage.gaussian_filter(c.mean(-1),.7),1))
    markers=np.zeros(g.shape,np.int16); markers[sure_bg]=1; markers[sure_fg]=2
    lab=ndimage.watershed_ift((np.clip(grad/grad.max()*255*3,0,255)).astype(np.uint8),markers)
    bg=lab!=2
    fg=ndimage.binary_opening(~bg,iterations=1)
    lab,n=ndimage.label(fg); sizes=np.bincount(lab.ravel()); keep=np.isin(lab,[i for i in range(1,n+1) if sizes[i]>1500])
    holes=ndimage.binary_fill_holes(keep)&~keep; l2,m=ndimage.label(holes); s2=np.bincount(l2.ravel())
    keep|=np.isin(l2,[i for i in range(1,m+1) if s2[i]<90])
    closed=ndimage.binary_closing(np.pad(keep,12),structure=np.ones((3,3)),iterations=7)[12:-12,12:-12]
    keep|=closed&((d>15)|(std>9))
    holes=ndimage.binary_fill_holes(keep)&~keep; l2,m=ndimage.label(holes); s2=np.bincount(l2.ravel())
    keep|=np.isin(l2,[i for i in range(1,m+1) if s2[i]<160])
    return np.dstack([c.astype(np.uint8), (ndimage.gaussian_filter(keep.astype(float), .7) * 255).astype(np.uint8)])


def mill(source):
    """10H.4C sack carrier. Pose 8 lost its front leg to the paper, so the cycle
    closes on pose 4, the same contact stride."""
    a = carry_key(source)
    labels, n = ndimage.label(a[..., 3] > 128)
    sizes = np.bincount(labels.ravel())[1:]
    ids = sorted(np.argsort(sizes)[-8:] + 1, key=lambda i: np.nonzero(labels == i)[1].mean())
    atlas = Image.new('RGBA', (CELL[0] * 8, CELL[1]))
    scale = None
    for k, i in enumerate(ids[:7] + [ids[3]]):
        mask = ndimage.binary_dilation(labels == i, iterations=2) & (a[..., 3] > 0)
        ys, xs = np.nonzero(mask)
        part = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        part[~mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 3] = 0
        scale = scale or 80 / part.shape[0]
        pivot = xs[ys < ys.min() + 22].mean() - 22 - xs.min()
        im = Image.fromarray(part, 'RGBA').convert('RGBa')
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS).convert('RGBA')
        cell = Image.new('RGBA', CELL)
        cell.paste(im, (round(FEET[0] - pivot * scale), FEET[1] - im.height), im)
        atlas.paste(cell, (k * CELL[0], 0))
    save(atlas, 'mill', 'coast')
    print('mill', atlas.size)


mill('reference/artwork-library/source/mill-workers.png')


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
