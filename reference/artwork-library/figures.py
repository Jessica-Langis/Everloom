"""Build the work-station atlases in art/worksites from the supplied figure sheets.
Run from the repository root: python3 reference/artwork-library/figures.py
Each pose is scaled by one factor per sheet and pinned by its feet, so a figure
never changes size or slides between frames."""
import numpy as np
from PIL import Image
from scipy import ndimage

CELL = (128, 104)
FEET = (64, 100)


def pose(a, labels, x, y):
    """The connected figure with most pixels around a point above its feet."""
    near = labels[max(0, y - 40):y + 40, max(0, x - 40):x + 40]
    ids, counts = np.unique(near[near > 0], return_counts=True)
    mask = ndimage.binary_dilation(labels == ids[counts.argmax()], iterations=2) & (a[..., 3] > 0)
    return mask


def build(name, source, standing, feet, solid=110):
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
    atlas.save(f'art/worksites/{name}.webp', quality=90, method=6)
    print(name, atlas.size)


# feet (x, y) and a point on the body (x, y), in sheet pixels
build('fishers', 'reference/artwork-library/source/fishers.png', 270, [
    (135, 294, 120, 140), (420, 294, 430, 130), (725, 294, 700, 120), (1045, 294, 1030, 120),
    (110, 605, 130, 470), (420, 605, 450, 450), (740, 605, 760, 440), (1080, 612, 1090, 430),
    (160, 912, 160, 750), (490, 912, 480, 750), (800, 912, 800, 750), (1120, 912, 1110, 750),
    (130, 1232, 150, 1090), (440, 1232, 450, 1060), (760, 1232, 750, 1080)])
