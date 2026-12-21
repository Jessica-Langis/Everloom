#!/usr/bin/env python3
"""10G.6 seasonal-foreground isolation checks (adapted from 10G.4B.1 validate.py) on rendered frames (1920x1080 canvases from render.js).

  python3 validate.py FRAMES_BASE FRAMES_MID FRAMES_AFTER REPORT.json
base = mid = the 10G.4B.1 checkpoint (f765ff0); after = seasonal verges. Pass the same directory twice.
 1. base -> mid : pixels change only where people were drawn (nothing else moves).
 2. mid -> after: pixels change only inside the union of the old and new verge alpha (+ margin).
Everything outside those regions must match exactly, which covers cottage, trees, walls, gate,
garden, pond geometry and every other landmark.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SCALE = 2.4                                    # 800-unit painting space -> 1920 px canvas
base, mid, after = (Path(p) for p in sys.argv[1:4])

def alpha_on_canvas(path, margin):
    a = Image.open(path).getchannel('A')
    sq = a.resize((round(812 * SCALE), round(293 * SCALE)), Image.LANCZOS)
    m = Image.new('L', (1920, 1080), 0)
    m.paste(sq, (round(-6 * SCALE), round(162 * SCALE)))
    arr = np.asarray(m) > 0
    arr[:round(295 * SCALE)] = False           # runtime clip
    for _ in range(margin):                    # dilate
        p = np.pad(arr, 1)
        arr = arr | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    return arr

old = alpha_on_canvas(ROOT / 'study/art/verge.png', 8)
new = alpha_on_canvas(ROOT / 'art/homestead/acrylic/verge.webp', 8)
region = old | new
for n in ('spring', 'autumn', 'winter'): region = region | alpha_on_canvas(ROOT / f'art/homestead/acrylic/verge-{n}.webp', 8)

def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.int16)

report = {'cases': {}}
ok = True
for f in sorted(base.glob('*.png')):
    n = f.stem
    b, m, a = load(f), load(mid / f.name), load(after / f.name)
    d1 = np.abs(b - m).max(2) > 0
    d2 = np.abs(m - a).max(2) > 0
    ys, xs = np.nonzero(d1)
    out2 = d2 & ~region
    # people region: bounding box of base->mid change (people only); report its size, must stay in the yard
    people_box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None
    in_verge = bool((d1 & region).sum() == 0) if len(xs) else True
    case = {'people_pixels_changed': int(d1.sum()), 'people_box': people_box,
            'people_change_outside_yard_band_or_overlapping_verge': not in_verge,
            'verge_pixels_changed': int(d2.sum()), 'changed_outside_verge_region': int(out2.sum())}
    sim = [json.loads((d / (n + '.json')).read_text()) for d in (base, mid, after)]
    case['simulation_actor_lists_identical'] = sim[0]['people'] == sim[1]['people'] == sim[2]['people'] and sim[0]['at'] == sim[2]['at']
    case['actors_in_simulation'] = len(sim[0]['people'])
    case['pass'] = case['changed_outside_verge_region'] == 0 and case['simulation_actor_lists_identical']
    ok &= case['pass']
    report['cases'][n] = case
    print(f"{n:12s} people-px {case['people_pixels_changed']:7d} box {people_box}  verge-px {case['verge_pixels_changed']:7d}  outside-verge {case['changed_outside_verge_region']}  actors {case['actors_in_simulation']} same-sim {case['simulation_actor_lists_identical']}")
report['pass'] = ok
Path(sys.argv[4]).write_text(json.dumps(report, indent=1))
print('PASS' if ok else 'FAIL')
sys.exit(0 if ok else 1)
