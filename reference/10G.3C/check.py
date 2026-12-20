"""Run from repository root. Offline, read-only reference and source checks."""
import json
from collections import Counter
from hashlib import sha256
from pathlib import Path
from PIL import Image

base = Path(__file__).parent
def read(name):
    return json.loads((base / name).read_text())

expected = Counter()
for file, (size, mode, digest, names) in read('inventory/files.json').items():
    assert sha256(Path(file).read_bytes()).hexdigest() == digest, file
for record in read('inventory/cells.json'):
    width, height = record['size']
    assert len(record['frames']) == record['count']
    for index, frame in enumerate(record['frames'], 1):
        x, y, w, h = frame['rect']
        assert 0 <= x < x+w <= width and 0 <= y < y+h <= height
        assert frame['bounds'], (record['id'], index)
        expected[record['atlas'], f"{record['id']} {index}"] += 1

actual = Counter()
batches = read('manifest.json')
for batch in batches:
    atlas = batch['batch'].split('-')[1]
    cols, rows = batch['grid']
    count = len(batch['assets'])
    assert count == batch['frames'] <= rows * cols
    for label in batch['assets']:
        actual[atlas, label] += 1
    assert Path(batch['prompt']).read_text().strip()
    with Image.open(batch['guide']) as guide:
        assert list(guide.size) == batch['dimensions']
        guide.verify()
    with Image.open(batch['reference']) as clean:
        assert clean.mode == 'RGBA' and list(clean.size) == batch['dimensions']
        w, h = clean.width // cols, clean.height // rows
        assert (w*cols, h*rows) == clean.size
        alpha = clean.getchannel('A')
        for i in range(rows * cols):
            x, y = i % cols * w, i // cols * h
            box = alpha.crop((x, y, x+w, y+h)).getbbox()
            assert bool(box) == (i < count), (batch['batch'], i)
            if box:
                assert min(box[:2]) > 0 and box[2] < w and box[3] < h
assert actual == expected and max(actual.values()) == 1
print(len(actual), 'records in', len(batches), 'batches. Source hashes, order labels, grids, margins and blank cells checked.')
