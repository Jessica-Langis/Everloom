"""Pack the original transparent construction poses at source resolution."""
from hashlib import sha256
from pathlib import Path
from PIL import Image

here = Path(__file__).resolve().parent
source = (here.parents[2] / "Everloom Art Library" / "New" /
          "Medieval Construction Sprite Sheet-2.png")
if sha256(source.read_bytes()).hexdigest() != "28d46526423c9200acdf3892ba02020b939f6eaacc4625f8f76e03166904e02c":
    raise ValueError("Construction sheet changed")
sheet = Image.open(source).convert("RGBA")
atlas = Image.new("RGBA", (248, 256))
for box, x in [((7, 280, 88, 490), 1), ((1359, 20, 1518, 274), 88)]:
    tile = sheet.crop(box)
    tile.putalpha(tile.getchannel("A").point(lambda a: a if a >= 20 else 0))
    atlas.paste(tile, (x, 1))
atlas.save(here / "yard-tools.webp", lossless=True, method=6)
