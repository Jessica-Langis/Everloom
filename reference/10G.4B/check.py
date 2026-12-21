"""10G.4B validation. Run from the repository root: python3 reference/10G.4B/check.py (offline, read only)."""
import hashlib, json, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
import numpy as np
from PIL import Image

PKG = Path('reference/10G.4B'); ok = []
def check(cond, msg):
    assert cond, 'FAILED: ' + msg
    ok.append(msg)
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()

src = json.loads((PKG / 'inventory/sources.json').read_text())
check(len(src) == 10, 'ten owner sheets recorded')
for n, r in src.items(): check(sha(PKG / 'source' / n) == r['sha256'], 'source sheet unchanged: ' + n)
up = Path('/root/.claude/uploads/9391e51f-8496-571f-861b-814a075f213e')
if up.exists():
    import zipfile
    for z in up.glob('*.zip'):
        with zipfile.ZipFile(z) as zf:
            for m in zf.namelist():
                if m.endswith('.png') and Path(m).name in src: check(hashlib.sha256(zf.read(m)).hexdigest() == src[Path(m).name]['sha256'], 'source equals the supplied zip member: ' + Path(m).name)

reg = json.loads((PKG / 'registry.json').read_text()); M = reg['materials']
check(reg['count'] == len(M) == 252, '252 materials in registry')
ids = [m['id'] for m in M]; check(len(ids) == len(set(ids)), 'material ids unique')
need = ['id', 'family', 'type', 'source', 'size', 'transparency', 'dominant_colors', 'stroke_orientation', 'recommended_scale', 'repeatability', 'intended_surfaces',
        'suitable_destinations', 'seasonal_suitability', 'animation_compatibility', 'preparation_status', 'quality_concerns', 'owner_approval']
for m in M: assert all(k in m for k in need), m['id']
check(True, 'every registry record has the required fields')
check(all(m['owner_approval'] == 'pending' for m in M), 'no material is marked owner-approved (approval is pending for all)')
check({m['type'] for m in M} == {'surface_texture', 'irregular_patch', 'object_sprite', 'motion_candidate'}, 'all four functional types used')
check({m['family'] for m in M} == {'atmosphere', 'vegetation', 'water', 'trees', 'terrain', 'masonry', 'architecture'}, 'all seven families present')

files = set(); clipped = []; tex = []
for m in M:
    for k, p in m['variants'].items():
        check(True, '') if False else None
        assert (PKG / p).exists(), (m['id'], k); files.add(p)
    im = Image.open(PKG / m['variants']['original']); assert im.mode == 'RGBA' and list(im.size) == m['size'], m['id']
    a = np.asarray(im)[..., 3]
    # genuine transparency: some fully transparent and some opaque pixels, not an all-opaque rectangle
    assert (a == 0).any() and a.max() >= 245, ('alpha not genuine', m['id'])
    # no clipping: no painted pixel on the crop border unless the sheet edge was reached (flagged)
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    if border.max() > 8 and not any('edge of the sheet' in q for q in m['quality_concerns']): clipped.append(m['id'])
    if 'tile' in m['variants']:
        t = np.asarray(Image.open(PKG / m['variants']['tile']).convert('L'), dtype=np.float32); x0, y0, w, h = m['seam']['core_rect']; ox, oy = m['source']['rect_xywh'][:2]
        c = np.asarray(im.convert('RGB').convert('L'), dtype=np.float32)[y0 - oy:y0 - oy + h, x0 - ox:x0 - ox + w]
        g = lambda z: (np.abs(np.diff(z, axis=1)).mean() + np.abs(np.diff(z, axis=0)).mean()) / 2
        tex.append((m['id'], g(t) / g(c), abs(t.mean() - c.mean())))
check(len(files) >= len(M), 'every referenced variant file exists')
check(not clipped, 'no painted pixels on any crop border except items flagged as reaching the sheet edge %s' % clipped[:5])
check(all(r > 0.9 and d < 6 for _, r, d in tex), 'tiles keep impasto detail (gradient energy %.2f to %.2f of the core, mean tone within %.1f levels)' % (min(r for _, r, _ in tex), max(r for _, r, _ in tex), max(d for *_, d in tex)))
for m in M:
    if m['quality_concerns']: assert m['preparation_status'] == 'needs-review', m['id']
check(True, 'every item with measured concerns is marked needs-review')
cont = [m['id'] for m in M if m['alpha']['edge_contamination'] > 0.25 and m['preparation_status'] != 'needs-review']
check(not cont, 'no unflagged background halo')
check(all(m['alpha']['edge_contamination'] <= 0.5 for m in M if m['transparency'].startswith('native')), 'worst native-alpha edge contamination %.2f' % max(m['alpha']['edge_contamination'] for m in M if m['transparency'].startswith('native')))
check(all(bool(m.get('quarantine')) == (m['preparation_status'] == 'needs-review') for m in M), 'exactly the needs-review materials carry the quarantine record')
fl = sum(m['preparation_status'] == 'needs-review' for m in M); print('flagged for review:', fl, 'of', len(M))

g = json.loads((PKG / 'grove/correspondence.json').read_text())
for r in g['regions']:
    for c in r['candidates']: assert c['id'] in set(ids), c['id']
check(True, 'every Grove candidate id resolves in the registry (%d regions)' % len(g['regions']))
check(all(r['polygon'] for r in g['regions']) and g['plate_size'] == [1671, 941], 'Grove regions are on the 1671x941 plate')
check((PKG / 'cottage/layer2_painted_cottage_annotated.jpg').exists(), 'Layer 2 painted cottage reference exists')
check((PKG / 'catalog/index.html').exists(), 'catalog exists')

base = subprocess.check_output(['git', 'merge-base', 'HEAD', 'origin/main'], text=True).strip()
allowed = [f for fs in json.loads((ROOT / 'reference/production_allowlist.json').read_text())['stages'].values() for f in fs]
excl = [':!reference/10G.4A', ':!reference/10G.4B', ':!reference/10G.4B.1', ':!reference/10G.4C', ':!reference/10G.4D', ':!reference/10G.4E_WATER.md', ':!reference/10G.4B.2', ':!reference/production_allowlist.json', ':!10G4A_WHOLE_TAPESTRY_AUDIT.md', ':!10G4A_FOLLOWUP_DECISION_PACKAGE.md', ':!10G4B_MATERIAL_LIBRARY.md'] + [':!' + f for f in allowed]
changed = subprocess.check_output(['git', 'diff', '--name-only', base, '--', '.'] + excl, text=True).split()
untracked = subprocess.check_output(['git', 'ls-files', '--others', '--exclude-standard', '--', '.'] + excl, text=True).split()
check(not changed and not untracked, 'no production file (art, engine, study, gallery, index.html, sw.js) changed')
print(len(ok), 'checks passed')
