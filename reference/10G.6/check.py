#!/usr/bin/env python3
"""10G.6 checks (no browser): python3 reference/10G.6/check.py"""
import hashlib, json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
ROOT = Path(__file__).resolve().parents[2]; HERE = Path(__file__).parent
ok = []
def check(c, m):
    assert c, 'FAILED: ' + m
    ok.append(m)
reg = json.loads((HERE / 'registry.json').read_text())
M = {m['id']: m for m in reg['materials']}
check(reg['count'] == len(M) == 44, '44 materials registered, ids unique')
src = json.loads((ROOT / 'reference/10G.4B/inventory/sources.json').read_text()) if (ROOT / 'reference/10G.4B/inventory/sources.json').exists() else None
for f in {m['sheet'] for m in M.values()}:
    check(hashlib.sha256((HERE / 'source' / f).read_bytes()).hexdigest() in {m['sheet_sha256'] for m in M.values() if m['sheet'] == f}, f'source sheet unchanged: {f}')
for m in M.values():
    im = Image.open(HERE / m['file']); a = np.asarray(im.convert('RGBA'))[..., 3]
    assert im.size == tuple(m['size']) and im.mode == 'RGBA', m['id']
    assert (a == 0).mean() > 0.01 and a.max() >= 245, 'genuine alpha ' + m['id']
check(True, 'every material file matches its record and has genuine transparency')
flag = [m for m in M.values() if m['status'] != 'prepared']
check(len(flag) == 6 and all(m['concern'] for m in flag), '6 materials are held back as needs-matte, each with its concern recorded')
check(all(m['owner_approval'] == 'pending' for m in M.values()), 'owner approval stays pending (implementation use only)')
# seasonal verges
sys.path.insert(0, str(HERE / 'verge')); import seasons
placed = {i['id'] for s in seasons.SEASONS.values() for i in s}
check(all(p in M or p.startswith('acr.') for p in placed), 'every placed id resolves')
check(all(M[p]['status'] == 'prepared' for p in placed if p in M), 'no held-back 10G.6 material is placed')
d4 = json.loads((ROOT / 'reference/10G.4B/decisions.json').read_text())['materials']
check(all(d4[p]['decision'] == 'implementation-approved' for p in placed if p.startswith('acr.')), 'every 10G.4B material placed is implementation-approved (none quarantined)')
U = 1672 / 800
def bez(p0, p1, p2, n=16):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in np.linspace(0, 1, n)]
poly = bez((639, 413), (685, 406), (738, 395)) + [(800, 388), (800, 440), (737, 443)]
pm = Image.new('L', (1672, 941), 0); ImageDraw.Draw(pm).polygon([(x * U, y * U) for x, y in poly], fill=255); pond = np.asarray(pm) > 0
for n in ('spring', 'autumn', 'winter'):
    v = Image.open(ROOT / f'art/homestead/acrylic/verge-{n}.webp')
    check(v.size == (1672, 941) and v.mode == 'RGBA', f'verge-{n}.webp keeps the runtime contract (1672x941 RGBA)')
    a = np.asarray(v)[..., 3]
    rows = np.nonzero(a.max(1) > 0)[0]
    check(162 * U + rows[0] * (293 / 941 * U) >= 633 - 10, f'{n}: foliage stays at or below the summer verge height')
    sq = v.resize((round(812 * U), round(293 * U)), Image.LANCZOS).getchannel('A'); full = Image.new('L', (1672, 941), 0); full.paste(sq, (round(-6 * U), round(162 * U)))
    cov = (np.asarray(full)[pond] > 0).mean(); check(cov < 0.01, f'{n}: pond polygon clear ({100 * cov:.2f}% covered)')
    check(os_size := (ROOT / f'art/homestead/acrylic/verge-{n}.webp').stat().st_size < 400_000, f'{n}: file under 400 KB')
art = (ROOT / 'engine/artwork.mjs').read_text()
check(all(f'"verge{s}": "../art/homestead/acrylic/verge-{s.lower()}.webp"' in art for s in ('Spring', 'Autumn', 'Winter')), 'artwork map lists the three seasonal verges (delete them to fall back to the summer verge)')
check(hashlib.sha256((ROOT / 'art/homestead/acrylic/verge.webp').read_bytes()).hexdigest() == hashlib.sha256(subprocess.check_output(['git', 'show', 'f765ff0:art/homestead/acrylic/verge.webp'])).hexdigest(), 'summer verge is byte-identical to the 10G.4B.1 checkpoint (rollback)')
v = json.loads((HERE / 'validation.json').read_text())
check(v['pass'] and all(c['changed_outside_verge_region'] == 0 and c['simulation_actor_lists_identical'] for c in v['cases'].values()) and len(v['cases']) == 17, 'recorded render validation: 17 scenes, 0 pixels changed outside the verge region, simulation identical')
print(len(ok), 'checks passed')
