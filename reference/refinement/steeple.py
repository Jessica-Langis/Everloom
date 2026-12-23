"""10H: lower the Kingdom steeple (owner decision, 2026-12-23).

Run from the repository root: python3 reference/refinement/steeple.py
Reads the plate at 8ce4dd3 and rewrites art/acrylic/kingdom.webp. The same
painted tower is kept: its spire is halved and it sits 24 px lower behind the
front roofs. The space above takes the neighbouring wooded hillside.
"""
import io, subprocess
from PIL import Image, ImageChops, ImageDraw, ImageFilter

PATH = 'art/acrylic/kingdom.webp'
plate = Image.open(io.BytesIO(subprocess.check_output(['git', 'show', f'8ce4dd3:{PATH}']))).convert('RGB')

# Traced on an 8x view of the plate with its origin at (270, 270).
def mask(points, grow=0):
    big = Image.new('L', (plate.width * 4, plate.height * 4), 0)
    ImageDraw.Draw(big).polygon([((x / 8 + 270) * 4, (y / 8 + 270) * 4) for x, y in points], fill=255)
    m = big.resize(plate.size, Image.LANCZOS)
    return m.filter(ImageFilter.MaxFilter(grow)) if grow else m

tower = mask([(468, 235), (502, 235), (510, 320), (560, 590), (610, 580), (648, 585), (650, 665),
              (666, 680), (664, 1035), (612, 1040), (610, 1135), (496, 1140), (493, 1045),
              (390, 925), (316, 925), (308, 690), (318, 575), (350, 570), (356, 645), (384, 640), (470, 320)])
# Everything standing in front of the tower stays where it is.
front = mask([(-300, 925), (390, 925), (493, 1045), (496, 1140), (610, 1135), (612, 1040),
              (1200, 1035), (1200, 1700), (-300, 1700)])

# Woods from the clear slope to the left, feathered over the whole old outline.
clear = ImageChops.subtract(tower.filter(ImageFilter.MaxFilter(5)), front).filter(ImageFilter.GaussianBlur(.8))
out = Image.composite(ImageChops.offset(plate, 50, 0), plate, clear)

cornice = 270 + 665 // 8      # plate row where the spire meets the tower
drop, squash = 24, .5
def layer(image):
    moved = Image.new(image.mode, plate.size)
    spire = image.crop((0, 270, plate.width, cornice))
    spire = spire.resize((plate.width, round(spire.height * squash)), Image.LANCZOS)
    moved.paste(spire, (0, cornice + drop - spire.height))
    moved.paste(image.crop((0, cornice, plate.width, plate.height - drop)), (0, cornice + drop))
    return moved
out = Image.composite(layer(plate), out, ImageChops.subtract(layer(tower), front))
out.save(PATH, 'WEBP', quality=94, method=6)
print(PATH, 'steeple lowered')
