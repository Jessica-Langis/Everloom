"""10C: append selected reclamation cells to the shipped history atlas (after 10B).

Run from the repository root with Pillow:  python art/evolution/integrate_10c.py
Needs only committed files. Idempotent: the 768 x 877 region (9F + 10B) is kept as
pixels, everything below it is rebuilt. Existing cell rectangles never move.
Rollback is the previous history.webp plus cells.json, cells.mjs and manifest.tsv (a9054c5).
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image
import csv

root = Path(__file__).resolve().parent
history = root.parent / 'history'
BASE_HEIGHT = 877

# key: (10A cell, mask, material, state). piece keeps its own silhouette; face is feathered.
SELECTION = {
    'laneOvergrown': ('s03.015', 'face', 'earth', 'neglected'),
    'fallowOvergrown': ('s05.000', 'piece', 'earth', 'ruined'),
    'tilled': ('s05.008', 'piece', 'earth', 'restored'),
    'plough': ('s05.024', 'piece', 'timber', 'neglected'),
    'foundationLow': ('s06.019', 'piece', 'stone', 'inherited'),
    'ivyMound': ('s05.039', 'piece', 'earth', 'inherited'),
}

tsv = {r['key']: r for r in csv.DictReader((root / 'cells.tsv').open(), delimiter='\t')}
sheet = Image.open(root / json.loads((root / 'atlases.json').read_text())['10C']['file']).convert('RGBA')
cells = json.loads((history / 'cells.json').read_text())
for key in SELECTION:
    cells.pop(key, None)

atlas = Image.open(history / 'history.webp').convert('RGBA')
assert atlas.size[0] == 768 and atlas.size[1] >= BASE_HEIGHT
atlas = atlas.crop((0, 0, 768, BASE_HEIGHT))
canvas = Image.new('RGBA', (768, 300))
u, v, shelf = 3, 3, 0
for key, (src, mask, material, state) in SELECTION.items():
    x, y, w, h = map(int, tsv[src]['atlas_xywh'].split(','))
    assert tsv[src]['task'] == '10C'
    a = np.array(sheet.crop((x, y, x + w, y + h)))
    if mask == 'face':
        ys, xs = np.indices(a.shape[:2])
        edge = np.minimum(np.minimum(xs, w - 1 - xs) / w, np.minimum(ys, h - 1 - ys) / h)
        a[:, :, 3] = np.rint(a[:, :, 3] * np.clip(edge * 5, 0, 1))
    face = Image.fromarray(a)
    assert face.getchannel('A').getextrema()[1] > 180, key
    if u + w + 3 > 768:
        u, v, shelf = 3, v + shelf + 6, 0
    canvas.paste(face, (u, v))
    cells[key] = dict(sheet='art/evolution/10C.webp', evolution=src, crop=[0, 0, 1, 1],
                      source=list(map(int, tsv[src]['source_xyxy'].split(','))), material=material,
                      state=state, mask=mask, pivot=[.5, 1], cell=[u, BASE_HEIGHT + v, w, h])
    u += w + 6
    shelf = max(shelf, h)
height = BASE_HEIGHT + v + shelf + 3
out = Image.new('RGBA', (768, height))
out.paste(atlas, (0, 0))
out.paste(canvas.crop((0, 0, 768, v + shelf + 3)), (0, BASE_HEIGHT))
out.save(history / 'history.webp', lossless=True, method=6)
(history / 'cells.json').write_text(json.dumps(cells, indent=2) + '\n')
(history / 'cells.mjs').write_text('export const historyCells=' + json.dumps({k: v['cell'] for k, v in cells.items()}) + '\n')
print(len(SELECTION), 'cells appended, atlas', out.size)
