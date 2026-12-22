#!/usr/bin/env python3
"""10G.12 package check: K1, K2 and C1 zips exist, hold exact-size RGB plates and same-size masks, mask areas are sensible,
protected pixels are subtracted from every refine mask, and plates equal the shipped files. Run after k_packages.py."""
import zipfile, io, hashlib, json
from pathlib import Path
from PIL import Image
import numpy as np
R = Path('reference/10G.12'); n = 0
def check(c, m):
    global n; assert c, 'FAILED: '+m; n += 1
SPEC = {'Everloom_K1_Kingdom_Refinement': ('art/acrylic/kingdom.webp', (1672, 941)), 'Everloom_K2_Tapestry_Refinement': ('art/acrylic/panorama.webp', (2172, 724))}
for name, (plate, size) in SPEC.items():
    z = zipfile.ZipFile(R/f'{name}.zip'); names = z.namelist(); pre = name+'/'
    check(z.testzip() is None, name+' zip integrity')
    master = [x for x in names if '01_master_current_' in x][0]
    im = Image.open(io.BytesIO(z.read(master))); check(im.size == size and im.mode == 'RGB', f'{name} master exact size RGB')
    check(np.array_equal(np.asarray(im), np.asarray(Image.open(plate).convert('RGB'))), name+' master equals the shipped plate')
    prot = np.asarray(Image.open(io.BytesIO(z.read([x for x in names if 'mask_protected' in x][0]))).convert('L')) > 128
    for x in names:
        if 'mask_' in x and x.endswith('.png'):
            m = Image.open(io.BytesIO(z.read(x))); check(m.size == size, x+' size')
    allm = np.asarray(Image.open(io.BytesIO(z.read([x for x in names if 'mask_refine_ALL' in x][0]))).convert('L')) > 128
    check(allm.mean() > .12, f'{name} refine area {allm.mean():.2f} > 12%'); check(allm.mean() < .75, name+' refine area < 75%')
    check(((allm & prot).sum() < 0.002*prot.sum()+20), name+' protected pixels excluded from refine mask')
    for need in ('PROMPT.txt', 'geometry.json', 'MANIFEST.json', '02_benchmarks/homestead_yard_approved.png', '02_benchmarks/ancient_grove_approved_1671x941.png', 'INTEGRATION_ON_RETURN.md'):
        check(pre+need in names, f'{name} contains {need}')
    words = len(z.read(pre+'PROMPT.txt').decode().split()); check(120 < words < 420, f'{name} prompt {words} words')
z = zipfile.ZipFile(R/'Everloom_C1_Cloud_Requests.zip'); names = z.namelist(); pre = 'Everloom_C1_Cloud_Requests/'
check(z.testzip() is None, 'C1 zip integrity')
y = Image.open(io.BytesIO(z.read(pre+'standalone_homestead_sky/01_master_current_1672x941.png')))
check(y.size == (1672, 941), 'C1 homestead master size'); check(np.array_equal(np.asarray(y.convert('RGB')), np.asarray(Image.open('art/homestead/acrylic/yard.webp').convert('RGB'))), 'C1 homestead master equals the shipped plate')
for k in ('standalone_homestead_sky/PROMPT.txt', 'addendum_coast_sky_for_Session2/PROMPT_clouds.txt', 'addendum_coast_sky_for_Session2/mask_clouds_sky_1672x941.png'):
    check(pre+k in names, 'C1 contains '+k)
sky = np.asarray(Image.open(io.BytesIO(z.read(pre+'standalone_homestead_sky/mask_clouds_sky_1672x941.png'))).convert('L')) > 128
check(.01 < sky.mean() < .1, f'C1 homestead sky area {sky.mean():.3f}')
check(Path('gallery/fold.png').exists() and Image.open('gallery/fold.png').size == (1672, 941), 'coast plate is 1672 x 941')
check(json.loads((R/'c1_sky_audit.json').read_text()).keys() >= {'panorama', 'kingdom', 'tournament', 'coast(fold)', 'homestead(yard)'}, 'sky audit covers all five plates')
print('10G.12 check:', n, 'passed')
