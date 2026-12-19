"""10B: append selected architectural faces to the shipped history atlas.

Run from the repository root with Pillow:  python art/evolution/integrate_10b.py
Needs only committed files (no source archives). Idempotent: the original 768 x 807
9F atlas region is kept byte-for-byte as pixels, and everything below it is rebuilt.
Existing cell rectangles never move. Rollback is the previous history.webp plus
cells.json, cells.mjs and manifest.tsv from commit a331e5f.
"""
import csv
import json
from pathlib import Path

import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent
history = root.parent / 'history'
BASE_HEIGHT = 807

# key: (10A cell, crop as fractions l t r b of that cell, mask, material, state)
# face: feathered texture inside a painted plane. piece: keeps its own silhouette (none used).
SELECTION = {
    # Door leaf only. The whole-door sprites carry an arched stone frame that
    # ghosts against the painted rectangular and rubble openings (rejected).
    'doorNeglected': ('s16.006', (.27, .2, .86, .97), 'face', 'oak', 'neglected'),
    # Chimney bodies only. Caps, pots and flared footings would not match the paintings.
    'flueWeathered': ('s16.040', (.2, .3, .82, .8), 'face', 'stone', 'weathered'),
    'flueNeglected': ('s16.042', (.2, .3, .82, .8), 'face', 'stone', 'neglected'),
    'flueRestored': ('s16.036', (.2, .3, .82, .8), 'face', 'stone', 'restored'),
    # Roof interiors, clear of the slab lip. Damage stays inside the painted plane.
    'roofGap': ('s16.029', (.08, .14, .92, .8), 'face', 'tile', 'damaged'),
    'roofRafters': ('s16.032', (.08, .12, .92, .86), 'face', 'tile', 'ruined'),
    'roofRepair': ('s16.031', (.06, .14, .94, .8), 'face', 'tile', 'restored'),
    # Ashlar for the keep. The cottage rubble faces remain for houses.
    'keepWeathered': ('s14.091', (.08, .1, .92, .9), 'face', 'stone', 'weathered'),
    'keepRestored': ('s14.096', (.1, .1, .9, .9), 'face', 'stone', 'restored'),
    'keepInherited': ('s14.092', (.08, .1, .92, .9), 'face', 'stone', 'inherited'),
}

tsv = {r['key']: r for r in csv.DictReader((root / 'cells.tsv').open(), delimiter='\t')}
meta = json.loads((root / 'atlases.json').read_text())['10B']
sheet = Image.open(root / meta['file']).convert('RGBA')
cells = json.loads((history / 'cells.json').read_text())
for key, c in list(cells.items()):
    if c.get('evolution'):
        del cells[key]

atlas = Image.open(history / 'history.webp').convert('RGBA')
assert atlas.size[0] == 768 and atlas.size[1] >= BASE_HEIGHT
atlas = atlas.crop((0, 0, 768, BASE_HEIGHT))
rows = []
u, v, shelf = 3, BASE_HEIGHT + 3, 0
canvas = Image.new('RGBA', (768, 400))
for key, (src, (l, t, r, b), mask, material, state) in SELECTION.items():
    x, y, w, h = map(int, tsv[src]['atlas_xywh'].split(','))
    assert tsv[src]['task'] == '10B' and key not in cells
    box = (x + round(l * w), y + round(t * h), x + round(r * w), y + round(b * h))
    a = np.array(sheet.crop(box))
    ys, xs = np.indices(a.shape[:2])
    ch, cw = ys.shape
    if mask == 'face':
        edge = np.minimum(np.minimum(xs, cw - 1 - xs) / cw, np.minimum(ys, ch - 1 - ys) / ch)
        opacity = np.clip((a[:, :, 3].astype(float) - 24) / 231, 0, 1) * np.clip(edge * 5, 0, 1)
        a[:, :, 3] = np.rint(255 * opacity)
    face = Image.fromarray(a)
    assert face.getchannel('A').getextrema()[1] > 180, key
    if u + face.width + 3 > 768:
        u, v, shelf = 3, v + shelf + 6, 0
    canvas.paste(face, (u, v - BASE_HEIGHT))
    cells[key] = dict(sheet='art/evolution/10B.webp', evolution=src, crop=[l, t, r, b],
                      source=list(map(int, tsv[src]['source_xyxy'].split(','))), material=material,
                      state=state, mask=mask, pivot=[.5, 1], cell=[u, v, face.width, face.height])
    u += face.width + 6
    shelf = max(shelf, face.height)
height = BASE_HEIGHT + (v - BASE_HEIGHT) + shelf + 3
out = Image.new('RGBA', (768, height))
out.paste(atlas, (0, 0))
out.paste(canvas.crop((0, 0, 768, height - BASE_HEIGHT)), (0, BASE_HEIGHT))
out.save(history / 'history.webp', lossless=True, method=6)
(history / 'cells.json').write_text(json.dumps(cells, indent=2) + '\n')
(history / 'cells.mjs').write_text('export const historyCells=' + json.dumps({k: v['cell'] for k, v in cells.items()}) + '\n')
print(len(SELECTION), 'cells appended, atlas', out.size)
