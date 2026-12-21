#!/usr/bin/env python3
"""10G.10 consolidation checks. From the repository root: python3 reference/10G.10/check.py (rebuilds the bundle in a temp dir)."""
import json, re, subprocess, sys, tempfile
from hashlib import sha256
from pathlib import Path
R = Path('reference/10G.10'); ok = []
def check(c, m):
    assert c, 'FAILED: ' + m
    ok.append(m)
sh = lambda *a: subprocess.run(a, capture_output=True, text=True).stdout
# 1. bundle and worker
html = Path('index.html').read_bytes(); sw = Path('sw.js').read_text()
check(re.match(r"const digest='([0-9a-f]{64})'", sw).group(1) == sha256(html).hexdigest(), 'sw.js digest equals the SHA-256 of the committed index.html')
with tempfile.TemporaryDirectory() as t:
    subprocess.run([sys.executable, 'engine/build.py', t], check=True, capture_output=True)
    check((Path(t)/'index.html').read_bytes() == html, 'committed index.html is byte-identical to a fresh build of the source')
    check((Path(t)/'sw.js').read_text() == sw, 'committed sw.js is byte-identical to a fresh build')
check(Path('.nojekyll').exists(), '.nojekyll present for GitHub Pages')
# 2. what was and was not integrated
check(not Path('CLAUDE.md').exists() and 'checkpoint policy' not in Path('AGENTS.md').read_text().lower(), 'checkpoint-policy governance changes are deferred, not merged')
eng = ' '.join(p.read_text() for p in Path('engine').glob('*.mjs'))
check('spectatorMotion' not in eng and 'wovenWheel(art.panorama,true)' not in eng, 'superseded spectator and waterwheel implementations were not restored')
for f in ('LANDMARKS.md', '10G0_UNIFIED_WORLD_AUDIT.md', '10G0_SEASONAL_CONSISTENCY.md', '10G1A_EXTERNAL_WORLD_SYSTEMS_AUDIT.md', '10G1B_EXTERNAL_ARTISTIC_RENDERING_AUDIT.md', '10G2B_ACRYLIC_FEASIBILITY.md', 'engine/landmark.test.mjs'):
    check(Path(f).exists(), f + ' integrated')
dec = Path('DECISIONS.md').read_text()
for h in ('## 10F.5B', '## 10F.5C', '## 10G.4B', '## 10G.8', '## 10G.9'):
    check(h in dec, 'DECISIONS keeps ' + h)
check('<<<<<<<' not in dec and '>>>>>>>' not in dec, 'no conflict markers in DECISIONS.md')
# 3. acrylic plates unchanged by the consolidation
for key in ('ancientSpring', 'kingdom', 'panorama', 'tournament', 'hollow'):
    for ext in ('png', 'webp'):
        p = f'art/acrylic/{key}.{ext}'
        check(sh('git', 'diff', '--name-only', '886f029', '--', p).strip() == '', p + ' unchanged since the audit commit 886f029')
# 4. landmark pairs
d = json.loads((R/'landmark_pairs/pair_diffs.json').read_text())
check(len(d) == 26, '26 landmark comparison pairs recorded')
check(len(list(Path('reference/10F.5C/frames').glob('*-after.jpg'))) == 26, 'original 10F.5C frames kept for history')
# 5. validation record
v = json.loads((R/'validation.json').read_text())
check(v['node24']['introduced_regressions'] == [], 'recorded: no regression introduced under Node 24')
check(all(t['status'] == 'timeout' for t in v['node24']['timeouts_not_counted_as_passes']), 'timeouts recorded separately and not counted as passes')
print(f'10G.10 check: {len(ok)} passed')
