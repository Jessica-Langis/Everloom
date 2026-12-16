"""Assignment 6C: remove the turtle painted into the Sunken Sanctuary plate.

Localized repair only. The animated turtle strip (turtle.webp) is untouched.
Input is the pre-repair runtime plate kept in originals/; the external art
library (prepare.py) is not needed. Coordinates are native 1674 x 939 pixels.
Run: python3 art/depths/repair_turtle.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageStat

here = Path(__file__).resolve().parent
source = here/'originals'/'sunkenSanctuary.pre-6c.webp'
target = here/'sunkenSanctuary.webp'

# Outline of the shell, head and flippers, clear of the kelp tips below.
TURTLE = [(433,447),(450,433),(470,425),(495,423),(517,420),(525,423),(524,429),
          (513,435),(508,441),(506,455),(502,466),(501,472),(495,476),(489,473),(490,459),(482,454),
          (472,452),(460,451),(445,450)]
# Open water to the right at the same depth, clear of the turtle, the kelp
# blade near x 615 and the brightest light shafts.
OFFSET = (95, 4)

def repair(base):
    mask = Image.new('L', base.size)
    ImageDraw.Draw(mask).polygon(TURTLE, 255)
    mask = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3))
    x, y, r, b = mask.getbbox()
    dx, dy = OFFSET
    patch = base.crop((x+dx, y+dy, r+dx, b+dy))
    # Match the local tone: compare a ring around the hole with the same
    # ring in the donor area, and shift the patch by the mean difference.
    ring = ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(15)), mask).crop((x, y, r, b))
    here_mean = ImageStat.Stat(base.crop((x, y, r, b)), ring).mean
    donor_mean = ImageStat.Stat(patch, ring).mean
    shift = [round(h-d) for h, d in zip(here_mean, donor_mean)]
    patch = Image.merge('RGB', [band.point(lambda v, s=s: max(0, min(255, v+s)))
                                for band, s in zip(patch.split(), shift)])
    out = base.copy()
    out.paste(patch, (x, y), mask.crop((x, y, r, b)))
    return out, (x, y, r, b), shift

if __name__ == '__main__':
    base = Image.open(source).convert('RGB')
    out, box, shift = repair(base)
    out.save(target, quality=95, method=6)
    print('repaired', box, 'tone shift', shift)
