"""From repo root: python -X utf8 reference/refinement/western.py
A registered underpainting for the west camera only. No resampling of geography.
"""
import numpy as np
from PIL import Image
import knife
import material

size = (1288, 724)
config = knife.panorama_config()
def mask(name, feather=0):
    return knife.polygon(size, config[name], feather)

# Recover the original branching and banks, retaining the standing-stone repair.
plate = knife.healed('art/acrylic/panorama.webp')[:, :size[0]].copy()
under = knife.array(Image.open('art/acrylic/panorama.webp'))[:, :size[0]]
y, x = np.indices(plate.shape[:2])
r, g, b = plate.transpose(2, 0, 1)
land = mask('land', 5)
wood = mask('bark', 2)
buildings = mask('protect', 1)
green = (g > b + 16) & (g > 54) & (r < g + 66)
crown = mask('crowns', 4) * green * (1-buildings)
meadow = mask('meadow', 6) * (1-mask('crowns', 4)) * green * (1-buildings)
water = mask('water') * (b > r + 5) * (1-buildings)
# Leave some of the existing broken ground colour in the quieter passages.
mix = (.20 + .14*np.sin(x/39+y/22)**2) * (1-.8*wood) * (1-.95*buildings)
out = plate + (under-plate)*mix[..., None]

# Follow the slope in broad sweeps, leaving islands of flowers and rock.
def wind(x, y, angle):
    return -32 + 14*np.sin(x/72+y/34) + 7*np.sin(y/12-x/32)

def depth(y):
    return .52 + .00091*y

layers = []
for i, (field, style, gain) in enumerate([
        (meadow, 'grass', .87), (water, 'water', .43),
        (crown, 'canopy', .46), (wood*(1-crown), 'bark', .36)]):
    strokes = knife.plan(field, style, depth, wind, 261+i)
    layers.append((field, style, strokes, gain, 0))
out = knife.paint(out, layers, seed=75)

# Let distinct sprays ride the lit planes. Never cover the dark branch forks.
tone = knife.blur(plate, 1)
for field, names, dims, spacing, strength, angle in [
        (crown*(g>109), material.P['canopy'], (32,23), 17, .61, (-38,38)),
        (wood*(g<125), material.P['bark'], (10,30), 8, .46, (-9,9))]:
    material.lay(out, tone, material.reach(field, 0), [material.load(n) for n in names],
                 depth, dims, spacing, .76, strength, spacing, angle)

# Relief confined to individual roof, masonry and timber planes.
for name, shapes, strength in [
        ('roof-tile-terracotta', [[(640,506),(665,482),(717,474),(693,503)],
                                  [(356,364),(373,346),(402,346),(385,365)]], .28),
        ('fieldstone-wall-sandstone', [[(357,367),(383,369),(383,390),(357,383)],
                                       [(694,508),(725,475),(751,515),(698,522)],
                                       [(311,389),(352,383),(390,396),(390,401),(354,390),(311,394)]], .23),
        ('timber-dark-knot', [[(384,366),(406,343),(425,369),(420,371),(406,350),(387,369)],
                              [(723,474),(727,471),(756,508),(752,509)]], .32)]:
    family = 'masonry' if name.startswith('field') else 'architecture'
    swatch = Image.open(f'reference/10G.4B/library/{family}/acr.{family[:3]}.{name}.webp')
    patch = knife.array(swatch.convert('L').crop(tuple(int(t) for t in
        (.24*swatch.width,.24*swatch.height,.76*swatch.width,.76*swatch.height))).resize((64,48)))
    relief = patch - patch.mean()
    for shape in shapes:
        field = knife.polygon(size, [shape], .55)*(g>62)*(g<217)
        dx, dy = shape[0]
        out += (field * strength * relief[(y-dy)%48,(x-dx)%64])[...,None]

alpha = np.maximum(land, mask('crowns', 4)*green)
# Keep open sea, sky, and the registered wheel cutout clear.
alpha *= 1-knife.polygon(size, [[(0,0),(430,0),(333,224),(127,252),(0,318)],
                               (393,381,10,14)], 2)
result = knife.image(out)
result.putalpha(Image.fromarray(np.uint8(255*alpha)))
result.save('art/acrylic/western.webp', quality=97, method=6)
