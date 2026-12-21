#!/usr/bin/env python3
"""10G.4B.1 checks (no browser): python3 reference/10G.4B.1/check.py"""
import hashlib, json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).parent
ok = []
def check(c, m):
    assert c, 'FAILED: ' + m
    ok.append(m)

reg = {m['id']: m for m in json.loads((ROOT / 'reference/10G.4B/registry.json').read_text())['materials']}
pl = json.loads((HERE / 'verge/placements.json').read_text())['placements']
check(all(p['id'] in reg for p in pl), 'every placed material id resolves in the registry')
check(all(reg[p['id']]['preparation_status'] == 'prepared' and not reg[p['id']]['quality_concerns'] and not reg[p['id']].get('quarantine') for p in pl),
      'no quarantined or needs-review material is used (%d placements, %d distinct)' % (len(pl), len({p['id'] for p in pl})))
check(all(reg[p['id']]['owner_approval'] == 'pending' for p in pl), 'registry still records owner approval as pending (implementation use only)')
check(sum(1 for m in reg.values() if m.get('quarantine')) == 48, '48 materials carry the quarantine record')
check(all(0.7 <= p['scale'] <= 1.5 and 0.6 <= p.get('shade', 1) <= 1 for p in pl), 'placement scale and shade stay in the recorded bounds')

out = ROOT / 'art/homestead/acrylic/verge.webp'
v = Image.open(out)
check(v.size == (1672, 941) and v.mode == 'RGBA', 'verge.webp keeps the runtime contract (1672x941 RGBA)')
with tempfile.TemporaryDirectory() as t:
    subprocess.check_call([sys.executable, str(HERE / 'verge/compose.py'), t + '/v.webp'])
    fresh = np.asarray(Image.open(t + '/v.webp').convert('RGBA')); cur = np.asarray(v.convert('RGBA'))
check(np.array_equal(fresh, cur), 'verge.webp is reproduced bit-for-bit from placements.json and the library')
a = cur[..., 3]
check((a == 0).mean() > .5 and a.max() >= 245, 'genuine transparency (%.0f%% clear) and opaque paint' % (100 * (a == 0).mean()))
# nothing above the old verge's tallest stem and nothing in the pond
U = 1672 / 800
rows = np.nonzero(a.max(1) > 0)[0]
top_plate = 162 * U + rows[0] * (293 / 941 * U)
check(top_plate >= 633 - 10, 'tallest foliage stays at or below the old verge height (plate y %.0f >= ~633)' % top_plate)
from PIL import ImageDraw
def bez(p0, p1, p2, n=16):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in np.linspace(0, 1, n)]
# engine/traces.mjs traceWaters.yard: M639 413 Q685 406 738 395 L800 388 V440 L737 443 Z (800x450 units)
poly = bez((639, 413), (685, 406), (738, 395)) + [(800, 388), (800, 440), (737, 443)]
# paint the overlay onto plate space exactly as the engine does, then test the pond polygon
sq = v.convert('RGBA').resize((round(812 * U), round(293 * U)), Image.LANCZOS).getchannel('A')
full = Image.new('L', (1672, 941), 0); full.paste(sq, (round(-6 * U), round(162 * U)))
pm = Image.new('L', (1672, 941), 0); ImageDraw.Draw(pm).polygon([(x * U, y * U) for x, y in poly], fill=255)
pond = np.asarray(pm) > 0
cov = (np.asarray(full)[pond] > 0).mean()
check(cov < 0.01, 'pond polygon stays clear of new foliage (%.2f%% covered)' % (100 * cov))
old = Image.open(ROOT / 'study/art/verge.png')
base = subprocess.check_output(['git', 'show', 'origin/main:study/art/verge.png'], cwd=ROOT)
check(hashlib.sha256((ROOT / 'study/art/verge.png').read_bytes()).hexdigest() == hashlib.sha256(base).hexdigest(), 'original study/art/verge.png is byte-identical to origin/main (rollback)')
art = (ROOT / 'engine/artwork.mjs').read_text()
check('"verge": "../art/homestead/acrylic/verge.webp"' in art, 'artwork map selects the new verge; delete that line to roll back')
print(len(ok), 'checks passed'); [print(' -', m) for m in ok]
