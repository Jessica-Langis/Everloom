"""Offline 10A atlas preparation. Run from the repository root."""
import hashlib
import io
import json
import sys
from pathlib import Path
from zipfile import ZipFile

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent
# Source hash prefixes in survey order. Full hashes are pinned in inventory.json.
ORDER = '112bf8 305b67 8c6286 e92ea1 257094 a7575e bb0178 68a48d a1ad7e f21b17 fa3064 a87b27 97b851 28d465 86db14 441f72 ecd57d'.split()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def inventory(folder):
    old = json.loads((ROOT.parent/'history/sources.json').read_text())['sheets']
    prior = {v['sha256']: k for k, v in old.items()}
    archives, sheets, inputs = {}, {}, {}
    for path in sorted(folder.rglob('*.zip'), key=lambda p: p.name):
        key = digest(path.read_bytes())
        if key in archives:
            archives[key]['copies'].append(path.name)
            continue
        record = archives[key] = dict(copies=[path.name], members={})
        with ZipFile(path) as z:
            for name in z.namelist():
                data = z.read(name)
                sha = record['members'][name] = digest(data)
                if sha in sheets:
                    continue
                im = Image.open(io.BytesIO(data))
                entry = sheets[sha] = dict(name=name, size=im.size, mode=im.mode)
                if sha in prior:
                    entry['historySource'] = prior[sha]
                else:
                    sid = ORDER.index(sha[:6])
                    assert im.mode == 'RGBA' and im.size == (1536, 1024)
                    entry['id'] = sid
                    inputs[sid] = data
    assert len(inputs) == len(ORDER)
    return dict(archives=archives, sheets=sheets), inputs


def components(im, sid):
    # Exclude translucent haze before labelling. Keep the original RGB.
    a = np.asarray(im)[:, :, 3]
    threshold = {1: 161, 10: 165}.get(sid, 80)
    labels, _ = ndimage.label(a > threshold, np.ones((3, 3)))
    sizes = np.bincount(labels.ravel())
    for i, (ys, xs) in enumerate(ndimage.find_objects(labels), 1):
        if sizes[i] < 500:
            continue
        box = xs.start, ys.start, xs.stop, ys.stop
        rgba = np.array(im.crop(box))
        alpha = np.clip((rgba[:, :, 3].astype(float)-threshold)/(250-threshold), 0, 1)
        rgba[:, :, 3] = np.rint(255*alpha*(labels[ys, xs] == i))
        yield box, Image.fromarray(rgba)


def groups():
    sid = None
    for line in (ROOT/'selection.txt').read_text().splitlines():
        if not line or line.startswith('#'):
            continue
        if line.isdigit():
            sid = int(line)
            continue
        name, *numbers = line.split()
        indices = []
        for token in numbers:
            ends = token.split('-')
            indices.extend(range(int(ends[0]), int(ends[-1])+1))
        yield sid, name, indices


def assignment(sid, group):
    if sid in (5, 6) or group in ('garden', 'gardenWall', 'lane', 'remnant'):
        return '10C'
    if 7 <= sid <= 11:
        return '10D'
    if sid <= 4 or group in ('house', 'roof', 'chimney', 'window', 'wall',
                              'gate', 'fence', 'door', 'beam', 'dormer', 'arch'):
        return '10B'
    return '10E'


def motion(frames):
    # Compare silhouettes at the same ground pivot, including last to first.
    w = max(f.width for f in frames)
    h = max(f.height for f in frames)
    masks = []
    for f in frames:
        a = Image.new('L', (w, h))
        a.paste(f.getchannel('A'), ((w-f.width)//2, h-f.height))
        masks.append(np.asarray(a) > 127)
    overlap = [round(float((a & b).sum() / (a | b).sum()), 3)
               for a, b in zip(masks, masks[1:] + masks[:1])]
    return dict(heights=[f.height for f in frames], adjacentIoU=overlap[:-1],
                seamIoU=overlap[-1], loopApproved=False)


def pack(task, items):
    # Use one scale per sheet, including carried objects and crouching poses.
    canvas = Image.new('RGBA', (2048, 4096))
    x = y = 3
    row = 0
    for cell, pic in sorted(items, key=lambda pair: -pair[1].height):
        w, h = pic.size
        if x+w+3 > canvas.width:
            x, y, row = 3, y+row+6, 0
        canvas.paste(pic, (x, y))
        cell['xywh'] = [x, y, w, h]
        row = max(row, h)
        x += w+6
    assert y+row+3 <= canvas.height
    atlas = canvas.crop((0, 0, canvas.width, y+row+3))
    path = ROOT/(task+'.webp')
    atlas.save(path, quality=89, method=5)
    with Image.open(path) as decoded:
        assert decoded.getchannel('A').tobytes() == atlas.getchannel('A').tobytes()
    return dict(file=path.name, size=atlas.size, bytes=path.stat().st_size,
                sha256=digest(path.read_bytes()))


def save(name, data):
    (ROOT/name).write_text(json.dumps(data, indent=2)+'\n')


def main():
    inv, inputs = inventory(Path(sys.argv[1]))
    ledger = ROOT/'inventory.json'
    if ledger.exists():
        pinned = json.loads(ledger.read_text())
        assert pinned['archives'].keys() == inv['archives'].keys()
        assert pinned['sheets'].keys() == inv['sheets'].keys()
    cells, rejected, sequences = {}, {}, {}
    bins = {task: [] for task in ('10B', '10C', '10D', '10E')}
    for sid in range(len(ORDER)):
        parts = dict(enumerate(components(Image.open(io.BytesIO(inputs[sid])), sid)))
        scale = 0.625 if 7 <= sid <= 12 or sid == 15 else 0.5
        for source, group, indices in groups():
            if source != sid:
                continue
            task = assignment(sid, group)
            keys, frames = [], []
            for i in indices:
                box, pic = parts.pop(i)
                key = f's{sid:02}.{i:03}'
                if group.startswith('!'):
                    rejected[key] = dict(box=box, reason=group[1:])
                    continue
                assert min(box[0], box[1], 1536-box[2], 1024-box[3]) > 0
                keys.append(key)
                frames.append(pic)
                cell = cells[key] = dict(group=group, task=task, box=box)
                size = tuple(round(n*scale) for n in pic.size)
                bins[task].append((cell, pic.resize(size, Image.Resampling.LANCZOS)))
            if group.endswith(('Walk', 'Sprint')):
                sequences[f's{sid:02}.{group}'] = dict(keys=keys, **motion(frames))
        assert not parts, (sid, parts.keys())
    atlases = {task: pack(task, items) for task, items in bins.items()}
    if not ledger.exists():
        save("inventory.json", inv)
    save('sequences.json', sequences)
    save('rejected.json', rejected)
    save('atlases.json', atlases)
    with (ROOT/'cells.tsv').open('w') as out:
        print('key\tgroup\ttask\tsource_xyxy\tatlas_xywh', file=out)
        for key, c in cells.items():
            print(key, c['group'], c['task'], *[','.join(map(str, c[k]))
                  for k in ('box', 'xywh')], sep='\t', file=out)
    print(len(cells), len(rejected), len(sequences))


if __name__ == '__main__':
    main()
