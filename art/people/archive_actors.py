"""Append existing archive cells after building the original 512 x 224 civic atlas.
Run with the external art library's New directory. Never resample the base cells.
"""
from pathlib import Path
from PIL import Image
from hashlib import sha256
from io import BytesIO
from zipfile import ZipFile
import sys, json

here = Path(__file__).parent
library = Path(sys.argv[1])
table = here / 'civic-cells.mjs'
atlas = here / 'civic.webp'
prefix = 'export const civicCells='
cells = json.loads(table.read_text().removeprefix(prefix))
base = Image.open(atlas).convert('RGBA').crop((0, 0, 512, 224))
sheet = Image.new('RGBA', (512, 446))
sheet.paste(base)

def source(raw, digest):
    if sha256(raw).hexdigest() != digest:
        raise ValueError('Unexpected source sheet')
    return Image.open(BytesIO(raw)).convert('RGBA')

def row(name, art, y, height, boxes):
    x = 2
    cells[name] = []
    for left, top, right, bottom, anchor in boxes:
        tile = art.crop((left, top, right, bottom))
        alpha = tile.getchannel('A').point(lambda a: a if a >= 24 else 0)
        tile.putalpha(alpha)
        bounds = alpha.getbbox()
        tile = tile.crop(bounds)
        scale = height / tile.height
        width = round(tile.width * scale)
        assert x + width < 512 and y + height < sheet.height
        tile = tile.resize((width, height), Image.Resampling.LANCZOS)
        sheet.paste(tile, (x, y))
        pivot = round((anchor - left - bounds[0]) * scale, 2)
        cells[name].append([x, y, width, height, pivot, 1])
        x += width + 4

history = source((library / 'Medieval Refugees and Rebuilding Sprite Sheet-1.png').read_bytes(),
                 'df39c8bfc62f3f95680f5e842c7ff0fd7b831b7f72ec9982487658829df27b25')
# Ground at the hooves, pivot below each saddle. Exclude the lance and flags.
row('raidRide', history, 226, 79, [
    (11, 144, 160, 294, 84), (160, 144, 325, 294, 234),
    (325, 144, 488, 294, 405), (488, 144, 647, 294, 559),
    (647, 144, 815, 294, 725)])

# Carrying a child, four continuous steps. The following hand-holding
# sequence stops and kneels, so it is not part of this travelling cycle.
row('leavingFamily', history, 310, 64, [
    (506, 297, 589, 438, 551), (589, 297, 678, 438, 633),
    (678, 297, 762, 438, 718), (762, 297, 847, 438, 809)])

# One musician slot, matching the four existing flute poses.
with ZipFile(library / 'Medieval Festival Character Sprite Sheet - Copy.zip') as archive:
    festival = source(archive.read('Medieval Festival Animation Sprite Sheet-2.png'),
                      '22e3d862ac86236fa61036a5c435c831e878b73d76e1fdddbef9c945ae39f4eb')
row('festivalLute', festival, 379, 64, [
    (14, 8, 124, 184, 61), (124, 8, 228, 184, 166),
    (228, 8, 331, 184, 269), (331, 8, 440, 184, 375)])

sheet.save(atlas, lossless=True, method=6)
table.write_bytes((prefix + json.dumps(cells, separators=(',', ':')) + '\n').encode())
