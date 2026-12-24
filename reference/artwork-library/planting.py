"""Build art/planting/coast.webp from the supplied coastal vegetation sheet.
Run from the repository root: python3 reference/artwork-library/planting.py"""
import numpy as np
from PIL import Image
from scipy import ndimage

from impasto import paint

SOURCE = 'reference/artwork-library/source/coastal-vegetation.png'
CELL = (192, 160)
# A point inside each chosen plant on the 1536 x 1024 sheet, in atlas order.
PICKS = [(65, 520), (665, 515), (1270, 520), (75, 385),        # cattails, cattails, plumes, plumes
         (465, 255), (690, 260), (1235, 260), (865, 760),      # gorse, green, juniper, sea pinks
         (1250, 105), (85, 260)]                               # silver shrub, heather

image = Image.open(SOURCE).convert('RGBA')
a = np.asarray(image).copy()
a[a[..., 3] < 24, 3] = 0
labels, _ = ndimage.label(a[..., 3] > 90)
atlas = Image.new('RGBA', (CELL[0] * len(PICKS), CELL[1]))
for k, (x, y) in enumerate(PICKS):
    # The plant whose pixels lie nearest the chosen point.
    near = labels[max(0, y - 30):y + 30, max(0, x - 30):x + 30]
    ids, counts = np.unique(near[near > 0], return_counts=True)
    mask = ndimage.binary_dilation(labels == ids[counts.argmax()], iterations=3) & (a[..., 3] > 0)
    ys, xs = np.where(mask)
    part = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
    part[~mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 3] = 0
    plant = Image.fromarray(part, 'RGBA')
    plant.thumbnail((CELL[0] - 4, CELL[1] - 4), Image.LANCZOS)
    cell = Image.new('RGBA', CELL)
    cell.paste(plant, ((CELL[0] - plant.width) // 2, CELL[1] - 2 - plant.height))
    atlas.paste(paint(cell, 'coast', seed=k, dab=(7, 2.6), step=2.6), (k * CELL[0], 0))
    print(k, part.shape[1], part.shape[0])
atlas.save('art/planting/coast.webp', quality=90, method=6)
