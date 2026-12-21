#!/usr/bin/env python3
"""10G.7 package checks: python3 reference/10G.7/check.py (repository root)"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path.cwd(); P = ROOT / 'reference/10G.7'; ok = []
def check(c, m):
    assert c, 'FAILED: ' + m
    ok.append(m)
idx = json.loads((P / 'index.json').read_text())
check([i['id'] for i in idx] == ['grove', 'ancientSpring', 'coast', 'sunkenSanctuary', 'tournament', 'homestead_seasons'], 'six scene packages in the owner priority order (plus Homestead seasons)')
need = {'grove': (1, 1671, 941), 'ancientSpring': (2, 1674, 939), 'coast': (4, 1672, 941), 'sunkenSanctuary': (3, 1674, 939), 'tournament': (1, 1672, 941), 'homestead_seasons': (1, 1672, 941)}
for sid, (n, w, h) in need.items():
    g = json.loads((P / sid / 'geometry.json').read_text())
    check(g['plate_px'] == [w, h], f'{sid}: plate size {w}x{h}')
    for nm, d in g['files'].items():
        src = d['source']
        # 10G.8: the Grove plate was replaced by the owner-approved repaint; this package keeps the superseded plate, which is archived byte-for-byte.
        if src == 'art/acrylic/hollow.webp': src = 'reference/10G.8/archive/hollow_acrylic_v1.webp'
        a = np.asarray(Image.open(P / sid / nm).convert('RGB')); b = np.asarray(Image.open(ROOT / src).convert('RGB'))
        check(a.shape == b.shape and np.array_equal(a, b), f'{sid}/{nm} is pixel-identical to {d["source"]}')
    for m in P.joinpath(sid).glob('mask_*.png'):
        im = Image.open(m); check(im.size == (w, h), f'{sid}/{m.name} has the plate size')
    prot = np.asarray(Image.open(next(P.joinpath(sid).glob('mask_protected_*.png')))) > 0
    check(prot.any(), f'{sid}: protected-landmark mask is not empty')
    pr = (P / sid / 'PROMPT.txt').read_text(); check(f'{w} x {h}' in pr, f'{sid}: prompt states {w} x {h}')
    check(len(pr.split()) < 330, f'{sid}: prompt is concise ({len(pr.split())} words)')
for k in ('canopy_left_oak', 'canopy_right_oak', 'background_tree_and_hill', 'lawn', 'garden_beds_and_ivy'):
    m = np.asarray(Image.open(next(P.glob(f'homestead_seasons/mask_season_{k}_*.png')))) > 0
    check(m.any(), f'homestead season mask {k} is not empty')
lawn = np.asarray(Image.open(next(P.glob('homestead_seasons/mask_season_lawn_*.png')))) > 0
yy, xx = np.mgrid[0:941, 0:1672]
check(not lawn[(xx > 1450) & (xx < 1520) & (yy > 860) & (yy < 880)].any(), 'lawn mask excludes the pond')
w = json.loads((P / 'water/sequences.json').read_text())
check(sum(r['frames'] for r in w['rows']) == 95 and [r['frames'] for r in w['rows']] == [16, 16, 12, 16, 11, 12, 12], 'water atlas: 7 rows, 95 frames, counts match engine/water.mjs')
src = (ROOT / 'engine/water.mjs').read_text()
check('counts=[16,16,12,16,11,12,12]' in src and 'periods=[6.4,4.9,5.8,7.7,10.6,1.91,1.33]' in src, 'frame counts and periods equal the engine constants')
atlas = Image.open(ROOT / 'art/water/water.png').convert('RGBA')
for r in w['rows']:
    s = Image.open(P / 'water' / r['strip']); check(s.size == (r['frames'] * 96, 64), f"water row {r['row']} strip is {r['frames']} x 96x64")
    check(np.array_equal(np.asarray(s), np.asarray(atlas.crop((0, r['row'] * 64, r['frames'] * 96, r['row'] * 64 + 64)))), f"water row {r['row']} is the unchanged atlas pixels")

# Session 1 zip
import zipfile
Z = P / 'Everloom_Session1_Grove_Spring.zip'
if Z.exists():
    zf = zipfile.ZipFile(Z); names = set(zf.namelist()); pre = 'Everloom_Session1/'
    check(zf.testzip() is None, 'session 1 zip is intact')
    for d, size, mname in [('01_ancient_grove', (1671, 941), '01_master_current_acrylic_1671x941.png'), ('02_ancient_spring', (1674, 939), '01_master_current_acrylic_1674x939.png'), ('03_pond_approach', (1672, 941), '01_pond_approach_current_1672x941.png')]:
        for f in ('PROMPT.txt', mname): check(pre + d + '/' + f in names, f'session 1 {d} has {f}')
        txt = zf.read(pre + d + '/PROMPT.txt').decode(); check(f'{size[0]} x {size[1]}' in txt, f'session 1 {d} prompt states its own exact size')
        import io; check(Image.open(io.BytesIO(zf.read(pre + d + '/' + mname))).size == size, f'session 1 {d} master is {size}')
    check(all(pre + f in names for f in ['00_README_START_HERE.md', '04_benchmark/homestead_yard_approved.png', '05_style_references/Oak Bark and Root Study Sheet.png', '03_pond_approach/overlay_pond_water_marks.jpg']), 'session 1 has readme, Homestead benchmark, style sheets, pond overlay')
    check(zf.read(pre + '01_ancient_grove/01_master_current_acrylic_1671x941.png') == (P / 'grove/01_master_current_acrylic_1671x941.png').read_bytes(), 'session 1 Grove master is the unchanged 10G.7 master')
print(len(ok), 'checks passed')
