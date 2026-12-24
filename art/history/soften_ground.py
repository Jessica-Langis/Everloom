"""Field cells are ground, not objects. Fade each to a ragged oval and settle its
value into the surrounding grass, so it lies on the hillside instead of floating
as a block. Run once on history.webp from the repository root; prepare.py calls
soften() after composing the atlas."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
FIELDS = ('fallow', 'fallowOvergrown', 'tilled', 'shoots')

def soften(atlas, rects):
    rng = np.random.default_rng(5)
    for key in FIELDS:
        x, y, w, h = rects[key]
        a = np.asarray(atlas.crop((x, y, x + w, y + h))).astype(float)
        u, v = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h))
        ragged = np.asarray(Image.fromarray((rng.random((max(2, h // 4), max(2, w // 4))) * 255).astype(np.uint8))
                            .resize((w, h), Image.BICUBIC), float) / 255 - .5
        fade = np.clip((1 - np.sqrt(u * u + v * v) + ragged * .7) * 1.8, 0, 1)
        a[..., 3] *= fade * .7
        grass = np.array([142, 138, 66.])
        a[..., :3] += (grass - a[..., :3]) * .3
        atlas.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'), (x, y))
    # Ruts run at their own angle, so on a lane they must stay a faint wear.
    x, y, w, h = rects['rut']
    a = np.asarray(atlas.crop((x, y, x + w, y + h))).astype(float)
    a[..., :3] += (np.array([128, 108, 72.]) - a[..., :3]) * .6
    a[..., 3] *= .38
    atlas.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'), (x, y))
    # The abandoned plough is a few pixels wide: lift it out of near-black.
    x, y, w, h = rects['plough']
    a = np.asarray(atlas.crop((x, y, x + w, y + h))).astype(float)
    a[..., :3] += (np.array([150, 128, 78.]) - a[..., :3]) * .55
    a[..., 3] *= .55
    atlas.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'), (x, y))
    return atlas

if __name__ == '__main__':
    atlas = Image.open(HERE / 'history.webp').convert('RGBA')
    rects = {k: v['cell'] for k, v in json.loads((HERE / 'cells.json').read_text()).items()}
    soften(atlas, rects).save(HERE / 'history.webp', lossless=True, method=6)
