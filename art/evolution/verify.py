"""Check the offline handoff without access to the private source archives."""
import csv
import hashlib
import json
from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parent


def read(name):
    return json.loads((root / (name + '.json')).read_text())


images = {}
for task, meta in read('atlases').items():
    path = root / meta['file']
    assert hashlib.sha256(path.read_bytes()).hexdigest() == meta['sha256']
    image = Image.open(path)
    assert list(image.size) == meta['size']
    images[task] = image.getchannel('A')

sources = {s['id']: s['size'] for s in read('inventory')['sheets'].values() if 'id' in s}
keys = set()
with (root / 'cells.tsv').open() as data:
    for row in csv.DictReader(data, delimiter='\t'):
        key = row['key']
        assert key not in keys
        keys.add(key)
        width, height = sources[int(key[1:3])]
        l, t, r, b = map(int, row['source_xyxy'].split(','))
        assert 0 <= l < r <= width and 0 <= t < b <= height
        x, y, w, h = map(int, row['atlas_xywh'].split(','))
        a = images[row['task']]
        assert 3 <= x < x+w <= a.width-3 and 3 <= y < y+h <= a.height-3
        assert a.crop((x, y, x+w, y+h)).getbbox(), key
        pad = a.crop((x-3, y-3, x+w+3, y+h+3))
        pad.paste(0, (3, 3, w+3, h+3))
        assert not pad.getbbox(), key
assert len(keys) == 1170 and keys.isdisjoint(read('rejected'))
for seq in read('sequences').values():
    assert set(seq['keys']) <= keys
    assert len(seq['keys']) == len(seq['heights']) == len(seq['adjacentIoU'])+1
print('Verified atlas hashes, bounds, alpha gutters and motion references.')
