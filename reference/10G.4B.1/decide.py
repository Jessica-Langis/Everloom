#!/usr/bin/env python3
"""Record implementation decisions for every material (not owner approval).
  python3 reference/10G.4B.1/decide.py -> reference/10G.4B/decisions.json
Rules (from the registry's measured concerns):
  no concern                              -> implementation-approved (usable as material; owner approval stays pending)
  painted pixels reach a sheet edge       -> rejected (paint beyond the sheet was never supplied; cannot be recovered)
  outline touches neighbour (>=40%)       -> rejected (cut through paint)
  outline touches neighbour (<40%)        -> repair-deferred (small cut, could be re-cut by hand)
  very small / grey edge / paper ring     -> rejected or repair-deferred as stated below
Nothing is deleted. Quarantined items keep their source, extraction and review record."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'reference/10G.4B'
reg = json.loads((R / 'registry.json').read_text())['materials']
sc = json.loads((Path(__file__).parent / 'stroke_scale.json').read_text())['matching_scale']
out = {'note': 'implementation decisions only; owner approval remains pending for every material', 'materials': {}}
counts = {}
for m in reg:
    c = ' | '.join(m['quality_concerns'])
    if not m['quality_concerns']:
        d, why = 'implementation-approved', 'extraction checks clean; catalog page inspected' if m['family'] in ('trees', 'masonry', 'architecture', 'water', 'terrain', 'atmosphere') else 'extraction checks clean; catalog page 1 inspected'
    elif 'edge of the sheet' in c:
        d, why = 'rejected', 'painted pixels reach the sheet edge; the rest of the paint was never supplied'
    else:
        mm = re.search(r'(\d+)% of outline touches', c)
        if mm and int(mm.group(1)) >= 40: d, why = 'rejected', c
        elif mm: d, why = 'repair-deferred', c
        elif 'small' in c or 'tiny' in c: d, why = 'rejected', c
        else: d, why = 'repair-deferred', c
    counts[d] = counts.get(d, 0) + 1
    e = {'decision': d, 'why': why}
    if m['id'] in sc: e['matching_scale_vs_plate'] = sc[m['id']]
    out['materials'][m['id']] = e
out['counts'] = counts
(R / 'decisions.json').write_text(json.dumps(out, indent=1) + '\n')
print(counts)
