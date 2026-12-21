#!/usr/bin/env python3
"""10G.8 checks for the Ancient Grove integration. From the repository root: python3 reference/10G.8/check.py"""
import json, re, subprocess, sys
from hashlib import sha256
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, 'reference/10G.8')
import geometry_v2 as G
R = Path('reference/10G.8'); ok = []
def check(c, m):
    assert c, 'FAILED: ' + m
    ok.append(m)
h = lambda p: sha256(Path(p).read_bytes()).hexdigest()

# 1. production plate and archive
png = Image.open('art/acrylic/hollow.png').convert('RGB'); web = Image.open('art/acrylic/hollow.webp').convert('RGB')
check(png.size == web.size == (1671, 941), 'production plate is 1671 x 941 (png source and webp)')
cand = Image.open(R / 'archive/hollow_acrylic_v2_owner_candidate_1672x941.webp').convert('RGB')
check(cand.size == (1672, 941) and np.array_equal(np.asarray(cand)[:, :1671], np.asarray(png)), 'plate source is the approved candidate with its right-hand column removed (no filter, no resampling)')
check(float(np.abs(np.asarray(web).astype(int)-np.asarray(png).astype(int)).mean()) < 2, 'webp encode stays within 2/255 mean error of the source (impasto preserved)')
check(h(R/'archive/hollow_acrylic_v2_owner_candidate_1672x941.webp') == 'b1784911eb7dbb02d0a6a06489c0cdee4048a0386a2531e117d1db26f268b4c9', 'archived candidate is the supplied file (sha256)')
check(h(R/'archive/hollow_acrylic_v1.png') == '42502ca211fdf13cf5da0909ce7e96a8b38e2a980edcdba74991c5835b10727f' and h(R/'archive/hollow_acrylic_v1.webp') == 'fc9ed182bb1923bcab15b40c47450873a829c23df08bb1e40afccefd3d02e80f', 'previous acrylic Grove plate is archived byte-for-byte (rollback)')
approved = dict(l.split()[::-1] for l in Path('art/grove/approved.sha256').read_text().splitlines())
check(h('art/grove/hollow.png') == approved['hollow.png'], 'original protected Grove master art/grove/hollow.png is untouched')
a, b = np.asarray(png).astype(int), np.asarray(Image.open(R/'archive/hollow_acrylic_v1.png').convert('RGB')).astype(int)
check(float(np.abs(a-b).mean()) > 10, 'the new plate is a genuine repaint, not a retouch of the old plate')

# 2. one resident plate
art = Path('engine/artwork.mjs').read_text()
check('"hollow": "../art/acrylic/hollow.webp"' in art, 'engine/artwork.mjs maps hollow to the single production plate')
check('10G.8' not in art and 'archive' not in art, 'artwork map does not reference the archive')
for f in ['engine/build.py', 'sw.js', 'engine/artwork.mjs']:
    check('hollow_acrylic_v' not in Path(f).read_text(), f + ' never bundles or caches an archived plate')
emb = [m for m in re.findall(r'"([^"]*hollow[^"]*)"\s*:', art)]
check(emb == ['hollow'], 'exactly one artwork key names the Grove plate')

# 3. recorded geometry equals what the engine now contains; old geometry is gone
for f, t in G.SOURCE_ASSERTS: check(t in Path(f).read_text(), f'{f} contains {t[:48]}')
gone = [('art/grove/layers.mjs', "stream:'M1041 418"), ('art/grove/layers.mjs', "pool:'M818 585"), ('art/grove/woodwater.mjs', 'liftLeaf'), ('art/grove/owl.mjs', 'rootX=666'), ('engine/canopy.mjs', '[35,31,27],[129,18,20]')]
for f, t in gone: check(t not in Path(f).read_text(), f'{f} no longer holds the old literal {t[:30]}')
canopy = Path('engine/canopy.mjs').read_text(); blk = canopy[canopy.index('// Ancient Grove repaint'):canopy.index(']\n\n// Build a small transparent atlas')]
sites = [tuple(map(int, m.split(',')[:3])) for m in re.findall(r'\[(\d+,\d+,\d+(?:,1)?)\]', blk)]
check(len(sites) == 33, 'Grove keeps its 19 repainted-plate crowns, the 12 added in 10G.9 and 2 shrubs (33 sites)')
check(all(x-r >= 0 and y-r >= 0 and x+r <= 600 and y+r <= 337.5 for x, y, r in sites), 'every crown lies inside the 600 x 337.5 survey')

# 4. measured against the pixels (integrate.py recomputes validation.json)
subprocess.check_call([sys.executable, 'reference/10G.8/integrate.py'], stdout=subprocess.DEVNULL)
m = json.loads((R/'validation.json').read_text())
check(m['pool_water_like_fraction'] >= .70, 'at least 70 percent of the pool polygon is water or water reflection (measured %.3f)' % m['pool_water_like_fraction'])
check(m['dive_entry_in_pool'] and m['dive_entry_distance_to_pool_edge_px'] >= 25, 'dive entry [580,306] u800 = [1211,640] lies in open water, %.0f px from the shore' % m['dive_entry_distance_to_pool_edge_px'])
check(m['waterfall_pale_fraction'] >= .30 and m['pool_pale_fraction'] <= .10, 'the fall box is pale foam and water; the pool surface is not (%.2f vs %.2f)' % (m['waterfall_pale_fraction'], m['pool_pale_fraction']))
check(m['anchor_in_bounds'], 'every anchor is inside the plate')
d = m['anchor_distance_to_pool_edge_px']; mem = m['anchor_pool_membership']
check(d['frog_bank'] <= 12 and d['owl_perch'] <= 12, 'frog bank and owl perch sit on the root at the water edge')
check(not mem['nest_knot'] and not mem['deer_meadow'] and not mem['bracket_log'], 'nest knot, deer meadow and bracket log are not in the pool')
check(m['slots']['deer']['inside_pool_px'] == 0 and m['slots']['nest']['inside_pool_px'] == 0, 'deer and nest slots stay out of the water')
check(m['slots']['frog']['inside_pool_px'] / m['slots']['frog']['area_px'] > .8, 'frog slot is almost all pool and root edge')

# 5. evidence and the no-humans rule
for n in 'day sunset night rain spring summer autumn winter snow'.split(): check((R/f'renders/grove_{n}.jpg').exists(), f'render evidence: {n}')
check((R/'renders/grove_actors_sheet.jpg').exists() and (R/'overlays/compare_old_new.jpg').exists(), 'actor sheet and old/new comparison exist')
ppl = json.loads((R/'renders/people.json').read_text())
check(len(ppl) >= 20 and all(v['people'] == [] for v in ppl.values()), 'no person is present in any of %d Grove renders' % len(ppl))
check(json.loads((R/'grove_geometry_v2.json').read_text())['humans_allowed'] is False, 'geometry record keeps humans_allowed false')

# 6. continuation package for the pond approach and Spring
import zipfile, io
Z = R/'Everloom_Session1b_PondApproach_Spring.zip'; zf = zipfile.ZipFile(Z); names = set(zf.namelist()); pre = 'Everloom_Session1b/'
check(zf.testzip() is None, 'session 1b zip is intact')
check(np.array_equal(np.asarray(Image.open(io.BytesIO(zf.read(pre+'00_approved_grove/ancient_grove_approved_1671x941.png'))).convert('RGB')), np.asarray(png)), 'session 1b carries the approved Grove, pixel-identical to the production source')
for d, size, f in [('01_pond_approach', (1672, 941), '01_pond_approach_current_1672x941.png'), ('02_ancient_spring', (1674, 939), '01_master_current_acrylic_1674x939.png')]:
    check(pre+d+'/PROMPT.txt' in names and Image.open(io.BytesIO(zf.read(pre+d+'/'+f))).size == size, f'session 1b {d}: prompt and {size[0]}x{size[1]} master present')
    t = zf.read(pre+d+'/PROMPT.txt').decode(); check(f'{size[0]} x {size[1]}' in t and 'CONTINUITY WITH THE APPROVED ANCIENT GROVE' in t and '04_benchmark' not in t, f'session 1b {d} prompt states its size, carries the continuity block, has no stale paths')
check('66-78 percent' in zf.read(pre+'02_ancient_spring/PROMPT.txt').decode(), 'session 1b Spring prompt moves the surface cascade to the Grove position')
print(len(ok), 'checks passed')
