"""Repack supplied reference crops. Run from the repo with Pillow 12.3 and NumPy."""
from pathlib import Path
from hashlib import sha256
import numpy as np
from PIL import Image, ImageDraw

here = Path(__file__).resolve().parent
library = here.parents[2] / "Everloom Art Library" / "New"


def source(name, digest):
    path = library / name
    if sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Reference changed: {name}")
    return Image.open(path).convert("RGBA")


mill = source("Everloom Mill Workers Reference Sheet-8.png",
              "d35a49fdf2e1aca5aeae7e0582ff9ae3f1b248e9797adc1267f088707386de12")
stable = source("Everloom Stable Work Reference Sheet-6.png",
                "9ed3ec144eed8c83733e68f92bfba7f75ef155a52717d720a1ec689373cf835d")
strip = Image.new("RGBA", (768, 104))


def place(i, tile, h):
    tile = tile.resize((round(tile.width*h/tile.height), h), Image.Resampling.LANCZOS)
    strip.paste(tile, (128*i+64-tile.width//2, 100-h))


# Keep the horses on the same painted ground. Reject parchment between
# the legs and mask out adjacent horses at the edges of the row.
for i, (left, right, bottom) in enumerate([(12,177,555),(175,351,553),
                                           (344,505,554),(508,687,551)]):
    tile = stable.crop((left,374,right,bottom))
    rgb = np.asarray(tile.convert("RGB"), dtype=float)
    alpha = np.clip((209-rgb[:,:,1])*9, 0, 255)
    # Keep the neighbouring muzzle and tail outside each crop.
    alpha[54:, -20:] = 0
    if i == 2:
        alpha[:60, :10] = 0
    alpha[-9:, :24] = 0
    alpha[-9:, -35:] = 0
    tile.putalpha(Image.fromarray(alpha.astype("uint8")))
    place(i, tile, 86)

# The reference has a soft background even under transparent pixels.
# Isolate the outer seams of the sacks and the barrel, excluding labels.
goods = mill.crop((870,830,1155,990))
for i, (height, outline) in enumerate([
    (58, [(14,139),(26,112),(18,113),(14,102),(27,90),(34,73),(23,66),
          (15,72),(14,62),(27,53),(26,42),(39,26),(62,15),(90,9),(117,10),
          (151,18),(171,34),(166,42),(154,44),(143,60),(162,69),(172,80),
          (163,85),(152,85),(143,97),(160,104),(169,117),(178,123),(172,130),
          (155,129),(137,149),(127,153),(98,149),(33,145)]),
    (56, [(185,58),(193,17),(203,10),(230,6),(255,8),(279,17),(284,45),
          (284,103),(277,132),(259,141),(216,142),(193,132),(185,101)])
], 4):
    mask = Image.new("L",goods.size)
    ImageDraw.Draw(mask).polygon(outline,fill=255)
    tile = goods.copy()
    tile.putalpha(mask)
    place(i,tile.crop(mask.getbbox()),height)
strip.save(here / "trade-details.webp", lossless=True, method=6)
