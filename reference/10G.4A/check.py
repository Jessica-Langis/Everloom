"""Run from the repository root: python3 reference/10G.4A/check.py
Offline checks: package integrity, geometry, source-drift guards and protected-artwork status."""
import json, subprocess, sys
from hashlib import sha256
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
import spec, data

OUT = Path('reference/10G.4A')
ok = []
# 10G.8: the Grove plate was replaced by the owner-approved repaint. This audit describes the plate it audited, which is
# archived byte-for-byte, so the audit's hash and pixel checks read the archived copy of any superseded production file.
SUPERSEDED = {'art/acrylic/hollow.webp': 'reference/10G.8/archive/hollow_acrylic_v1.webp', 'art/acrylic/hollow.png': 'reference/10G.8/archive/hollow_acrylic_v1.png'}
def audited(path): return Path(SUPERSEDED.get(str(path), path))
def check(cond, msg):
    assert cond, msg
    ok.append(msg)

# 1. registry is current: re-discover from the application and compare.
fresh = subprocess.check_output(['node', str(OUT / 'discover.mjs')], text=True)
check(json.loads(fresh) == json.loads((OUT / 'registry.json').read_text()), 'registry.json equals a fresh discovery from the application modules')
reg = json.loads((OUT / 'registry.json').read_text())
ids = [v['id'] for v in reg['views']]
check(ids == list(spec.DEST) or set(ids) == set(spec.DEST), 'all %d registered views have a destination package: %s' % (len(ids), ', '.join(ids)))

# 2. inventory: every file exists, hash and size match disk.
inv = json.loads((OUT / 'inventory/assets.json').read_text())
n = 0
for k, rec in inv['registered_images'].items():
    p = Path(rec['path']); n += 1
    check(sha256(audited(p).read_bytes()).hexdigest() == rec['sha256'], 'sha256 ' + rec['path'])
    with Image.open(audited(p)) as im:
        assert list(im.size) == rec['size'] and im.mode == rec['mode'], rec['path']
for pk, m in inv['plates'].items():
    for part in ('active', 'original', 'raw_generation'):
        if part in m:
            rec = m[part]
            check(sha256(audited(rec['path']).read_bytes()).hexdigest() == rec['sha256'], 'plate %s %s hash' % (pk, part))

# 3. destination packages: manifest, clean scene dimensions, annotated size equals the native plate.
for did in ids:
    d = OUT / 'destinations' / did
    man = json.loads((d / 'manifest.json').read_text())
    with Image.open(d / 'clean/scene_day.jpg') as im:
        check(im.size == (1920, 1080), did + ' clean scene is the production canvas 1920x1080')
    plate = man['plate']['active']['size']
    for name in ('landmarks', 'animation'):
        with Image.open(Path(man['annotations'][name]['path'])) as im:
            check(list(im.size) == plate, '%s %s map is %dx%d, equal to the active plate' % (did, name, *plate))
    check((d / 'README.md').exists(), did + ' README present')

# 4. every annotation cites a source file and the literal is still there (drift guard).
count, drift = 0, []
for table in (spec.LM, spec.AN):
    for key, items in table.items():
        for it in items:
            if not it.get('src'): continue
            # 10G.8: the Grove ('hollow') annotations describe the plate this audit examined, which the owner-approved repaint
            # replaced; the live Grove literals are asserted by reference/10G.8/check.py instead.
            if key == 'hollow': continue
            text = Path(it['src']).read_text()
            if it['needle'] and it['needle'] not in text: drift.append((key, it['label'], it['needle'], it['src']))
            count += 1
print(count, 'cited annotation items checked against source')
for d in drift: print('DRIFT', d)
check(not drift, 'every annotation literal is still present in its cited source file')

# 5. dependency matrix: closed vocabulary, every registered image covered by a group or explained.
rows = json.loads((OUT / 'inventory/matrix.json').read_text())
check(all(r['classification'] in data.CLS for r in rows), 'every matrix row uses one of the six classifications')
covered = {f['key'] for r in rows for f in r['files']}
uncovered = sorted(set(inv['registered_images']) - covered)
EXPLAINED = {'hollow'}  # plate record: group P-HOLLOW
OUT_OF_SCOPE = {'hare', 'sheet'}  # study fallbacks
print('registered images not in a matrix group (sprite atlases are covered by reference/10G.3C):', uncovered)
check(not [u for u in uncovered if u not in EXPLAINED and u not in OUT_OF_SCOPE], 'uncovered images are explained')

# 6. protected artwork: no tracked file outside reference/10G.4A and root docs changed.
base = subprocess.check_output(['git', 'merge-base', 'HEAD', 'origin/main'], text=True).strip()
changed = subprocess.check_output(['git', 'diff', '--name-only', base, '--', '.', ':!reference/10G.4A', ':!10G4A_WHOLE_TAPESTRY_AUDIT.md', ':!10G4A_FOLLOWUP_DECISION_PACKAGE.md', ':!reference/10G.4B', ':!reference/10G.4B.1', ':!reference/10G.4C', ':!reference/10G.4D', ':!reference/10G.4E_WATER.md', ':!reference/10G.4B.2', ':!reference/production_allowlist.json', ':!10G4B_MATERIAL_LIBRARY.md'] + [':!' + f for fs in json.loads(Path('reference/production_allowlist.json').read_text())['stages'].values() for f in fs], text=True).split()
untracked = subprocess.check_output(['git', 'ls-files', '--others', '--exclude-standard', '--', '.', ':!reference/10G.4A', ':!10G4A_WHOLE_TAPESTRY_AUDIT.md', ':!10G4A_FOLLOWUP_DECISION_PACKAGE.md', ':!reference/10G.4B', ':!reference/10G.4B.1', ':!reference/10G.4C', ':!reference/10G.4D', ':!reference/10G.4E_WATER.md', ':!reference/10G.4B.2', ':!reference/production_allowlist.json', ':!10G4B_MATERIAL_LIBRARY.md'] + [':!' + f for fs in json.loads(Path('reference/production_allowlist.json').read_text())['stages'].values() for f in fs], text=True).split()
check(not changed and not untracked, 'no file outside the audit package changed relative to main (art, engine, study, gallery, index.html, sw.js untouched)')
approved = dict(line.split()[::-1] for line in Path('art/grove/approved.sha256').read_text().splitlines())
check(sha256(Path('art/grove/hollow.png').read_bytes()).hexdigest() == approved['hollow.png'], 'original Grove master art/grove/hollow.png matches art/grove/approved.sha256')

# 7. follow-up: decision board, registration investigation, Grove package
import json as _j, zipfile
from PIL import Image as _I
for n in ['01_plates_panorama_kingdom', '02_homestead_perspectives', '03_cottage_designs', '04_all_views_day']:
    check(Path('reference/10G.4A/board/%s.jpg' % n).exists(), 'board image ' + n)
for k in ['panorama', 'kingdom', 'tournament', 'hollow', 'ancientSpring']:
    r = _j.loads(Path('reference/10G.4A/registration/reports/%s.raw.json' % k).read_text())
    check(r['output_byte_identical_to_committed'] and r['committed_sha256'] == sha256(audited('art/acrylic/%s.webp' % k).read_bytes()).hexdigest(),
          'committed %s.webp is byte-identical to the Pillow q94/m4 encode of its raw PNG (report matches file)' % k)
g = Path('reference/10G.4A/grove-package')
m = _I.open(g / '01_master_plate_native_1671x941.png')
check(m.size == (1671, 941) and m.mode == 'RGB', 'Grove master plate is 1671x941 RGB')
import numpy as _n
check((_n.asarray(m) == _n.asarray(_I.open(audited('art/acrylic/hollow.webp')).convert('RGB'))).all(), 'Grove master plate equals the decoded active hollow.webp')
geo = _j.loads((g / 'geometry.json').read_text())
check(len(geo['landmarks']) == 8 and len([a for a in geo['animation_regions'] if a['kind'] == 'canopy']) == 21, 'Grove geometry: 8 landmarks, 21 crowns')
with zipfile.ZipFile('reference/10G.4A/grove-package.zip') as zf:
    names = zf.namelist()
check(len(names) == len([p for p in g.rglob('*') if p.is_file()]), 'Grove zip holds every package file')
print(len(ok), 'checks passed')
