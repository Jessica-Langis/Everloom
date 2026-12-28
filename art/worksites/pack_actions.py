"""Extract existing worksite poses. Run from repo root with Pillow and NumPy."""
from pathlib import Path
from hashlib import sha256
from PIL import Image
import numpy as np

here = Path(__file__).resolve().parent
def sheet(name, digest):
    path = here.parents[2] / "Everloom Art Library" / "New" / (name + ".png")
    assert sha256(path.read_bytes()).hexdigest() == digest
    return Image.open(path).convert("RGBA")

stable = sheet("Rustic Stable Life Sprite Sheet-3",
               "071f27a64b37589809c8173ba919161c552e3b9fd9023ff84b7fff520f5fdb08")
mill = sheet("Medieval Mill Operations Sprite Sheet-3",
             "55add918f5dc4916c6e95dae9e1a009d7ba974aa56f2362c30af41668faf4100")

def horse(i, top, bottom):
    tile = stable.crop((362*i+3, top, 362*(i+1)-3, bottom))
    green = np.asarray(tile.getchannel("G"), dtype=float)
    tile.putalpha(Image.fromarray(np.clip((170-green)*10,0,255).astype("uint8")))
    return tile

def pack(name, poses):
    strip = Image.new("RGBA", (128*len(poses),104))
    for i,(tile,height,offset) in enumerate(poses):
        tile = tile.crop(tile.getbbox())
        width = round(tile.width*height/tile.height)
        x = 64-width//2+offset
        assert 0 <= x <= 128-width
        strip.paste(tile.resize((width,height), Image.Resampling.LANCZOS),
                    (128*i+x,100-height))
    strip.save(here / (name+".webp"), lossless=True, method=6)

# Feeding, then lowering a sack. Anchor the worker as the sack extends forward.
poses = [(horse(i,273,530),88,0) for i in range(4)]
for left,right,h,dx in [(780,917,69,0),(918,1060,62,9),(1060,1230,53,14)]:
    poses.append((mill.crop((left,36,right,194)),h,dx))
pack("work-actions",poses)

# Offline candidates only. Cart loads vary and are not a walk cycle.
reserve = [(horse(i,y,b),h,0) for y,b,h in [(546,793,68),(810,1086,85)] for i in range(4)]
reserve += [(mill.crop((a,390,b,555)),66,0)
            for a,b in [(0,248),(250,510),(520,780),(781,1055)]]
pack("work-reserve",reserve)
