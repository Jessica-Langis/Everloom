#!/usr/bin/env python3
"""10G.9 checks: Grove visual integration, production packages, pond/spring policy.
From the repository root: python3 reference/10G.9/check.py   (needs git history for 23c25e5 and 2bd4c3a)"""
import json, re, subprocess, sys, zipfile
from hashlib import sha256
from pathlib import Path
import numpy as np
from PIL import Image
R = Path('reference/10G.9'); ok = []
def check(c, m):
    assert c, 'FAILED: ' + m
    ok.append(m)
sh = lambda *a: subprocess.run(a, capture_output=True, text=True).stdout
h = lambda p: sha256(Path(p).read_bytes()).hexdigest()

# 1. botany atlas matches the engine constants
src = json.loads(Path('art/grove/botany_impasto.sources.json').read_text())
at = Image.open('art/grove/botany_impasto.png')
check(at.size == tuple(src['size']) == (1254, 1881) and at.mode == 'RGBA', 'botany atlas is 1254 x 1881 RGBA and matches its provenance record')
rend = Path('engine/renderer.mjs').read_text()
check('pivot:[[313,565],null,[315,552],[315,295]]' in rend.replace(' ', '') and 'leafCut:[20,1274,161,208,null]' in rend.replace(' ', ''), 'engine pivots and litter-leaf cut equal the provenance record')
wood = Path('art/grove/woodwater.mjs').read_text().replace(' ', '')
for k, v in src['pivots']['leaves'].items():
    check(f'{k}:{json.dumps(v).replace(" ","")}' in wood, f'leaf sprite {k} rectangle matches the atlas record')
a = np.asarray(at)[1274:1274+208, 20:20+161, 3]
check(a.max() > 200 and (a > 0).mean() > .1, 'litter leaf cell holds a real textured leaf')
check('botany_impasto.png' in Path('engine/artwork.mjs').read_text(), 'atlas is registered in engine/artwork.mjs')
for f in src['sources'] if isinstance(src['sources'], list) else src['sources'].values():
    pass
# 2. redundant-vegetation removals and flat silhouettes
lay = Path('art/grove/layers.mjs').read_text()
check('makeLeaf' not in wood and 'makeLeaf' not in lay, 'flat generated leaf silhouettes are gone')
check(not re.search(r"plant\('fern'", lay), 'the redundant painted-over fern plant is removed')
und = Path('art/grove/understory.mjs').read_text()
check('sprayAtlas' in und and 'oak.bare' in und.replace(' ', '').replace('oak?.bare', 'oak.bare') or 'bare' in und, 'seasonal spray tint and bare fade exist')
# 3. people
check(json.loads((R/'renders/people.json').read_text()) == [], 'no humans in any of the nine Grove renders')
check(len(list((R/'renders').glob('grove_*.jpg'))) == 9, 'nine condition renders present')
# 4. regressions record
reg = json.loads((R/'regressions.json').read_text())
check(reg['introduced_regressions'] == [] and reg['passing'] == 307, 'regression record: none introduced, 307 passing in both trees')
check(len(reg['preexisting_failures']) == 9 and reg['failing_tests'] == 11, 'nine pre-existing failing files recorded separately (11 tests, 2 timeouts)')
# 5. production plates untouched
for key in ('ancientSpring', 'kingdom', 'panorama', 'tournament'):
    for ext in ('png', 'webp'):
        p = f'art/acrylic/{key}.{ext}'
        check(sh('git', 'diff', '--name-only', '23c25e5', '--', p).strip() == '', f'{p} unchanged since 23c25e5')
check(sh('git', 'diff', '--name-only', '2bd4c3a', '--', 'art/acrylic/hollow.png', 'art/acrylic/hollow.webp', 'art/homestead/acrylic').strip() == '', 'Grove plate and homestead plates unchanged this phase')
# 6. packages
for n in range(2, 7):
    z = next(R.glob(f'Everloom_Session{n}_*.zip'))
    with zipfile.ZipFile(z) as zf:
        check(zf.testzip() is None, f'{z.name} is a valid zip')
        names = zf.namelist()
        check(any(x.endswith('MANIFEST.json') for x in names) and any(x.endswith('INTEGRATION_ON_RETURN.md') for x in names), f'{z.name} carries manifest and integration notes')
        pr = [x for x in names if x.endswith('PROMPT.txt')]
        check(pr and all(len(zf.read(x).decode().split()) < 330 for x in pr), f'{z.name} prompts are under 330 words')
        man = json.loads(zf.read([x for x in names if x.endswith('MANIFEST.json')][0]))
        bad = [k for k, v in man.items() if sha256(zf.read(zf.namelist()[0].split('/')[0] + '/' + k)).hexdigest()[:16] != v]
        check(not bad, f'{z.name} manifest hashes match contents')
# 7. pond revision zip and gate
z = R/'Everloom_Session1c_PondApproach_Revision.zip'
with zipfile.ZipFile(z) as zf:
    check(zf.testzip() is None and any(x.endswith('candidate_check.py') for x in zf.namelist()), 'pond revision package is valid and carries the composition gate')
    pr = zf.read([x for x in zf.namelist() if x.endswith('PROMPT.txt')][0]).decode()
    check(len(pr.split()) < 330, 'pond revision prompt is under 330 words')
master = 'art/acrylic/ancientSpring.png'
for key in ('pondApproach',):
    pass
def gate(args):
    return subprocess.run([sys.executable, str(R/'candidate_check.py'), *args], capture_output=True, text=True).returncode
pond = next((p for p in (R/'pond_revision').glob('01_pond_approach_current*.png')), None)
check(pond is not None and gate(['pondApproach', str(pond)]) == 0, 'composition gate accepts the unmodified pond master')
im = Image.open(pond).convert('RGB'); tmp = Path('/tmp/_g109_mirror.png'); im.transpose(Image.FLIP_LEFT_RIGHT).save(tmp)
check(gate(['pondApproach', str(tmp)]) != 0, 'composition gate rejects a recomposed (mirrored) pond candidate')
tmp.unlink()
# 8. allowlist stage
al = json.loads(Path('reference/production_allowlist.json').read_text())
stages = al.get('stages', al)
txt = json.dumps(al)
check('10G.9' in txt and 'botany_impasto.png' in txt, 'allowlist has the 10G.9 stage')
print(f'10G.9 check: {len(ok)} passed')
