#!/usr/bin/env python3
"""10G.6 seasonal Homestead foreground: spring, autumn and winter versions of the 10G.4B.1 verge.
Same contract as 10G.4B.1 (1672x941 RGBA, drawn at (-6,162,812,293), clip y>=295), same positions, same bottom line and
height limits; sprites are unchanged library pixels (10G.4B library, plus the 10G.6 oak and woodland-floor materials).
The summer verge (art/homestead/acrylic/verge.webp) is not touched.
  python3 reference/10G.6/verge/seasons.py           writes art/homestead/acrylic/verge-{spring,autumn,winter}.webp"""
import json, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'reference/10G.4B.1/verge'))
import compose as C
REG6 = {m['id']: m for m in json.loads((ROOT / 'reference/10G.6/registry.json').read_text())['materials']}
_load = C.load
def load(mid):
    if mid.startswith('acr10g6.'):
        m = REG6[mid]
        if m['status'] != 'prepared': raise SystemExit(f'{mid} is not prepared ({m["concern"]})')
        return Image.open(ROOT / 'reference/10G.6' / m['file'])
    return _load(mid)
C.load = load
V = 'acr.veg.'; O = 'acr10g6.oak.'; F = 'acr10g6.floor.'; B = 'acr10g6.bark.'; W = 'acr10g6.water.'
def P(i, x, y, s, shade, flip=False): return dict(id=i, x=x, y=y, scale=s, shade=shade, **({'flip': True} if flip else {}))
SEASONS = {
 'spring': [P(V+'fern-green-small', 100, 950, 1.15, .84), P(V+'fiddlehead-pair', 175, 952, 1.0, .86), P(V+'fern-green-small', 250, 940, 1.0, .86, True),
            P(V+'grass-tuft-green-b', 420, 935, 1.25, .9), P(O+'spring-bud-catkin-spray', 335, 936, .75, .92), P(V+'seedling-sprout', 475, 950, 1.0, .9),
            P(V+'primrose-violet', 990, 925, 1.0, .9), P(V+'grass-tuft-green', 905, 948, 1.1, .9, True), P(V+'shrub-low', 545, 945, 1.3, .86),
            P(V+'ivy-trail', 665, 952, 1.1, .85), P(V+'buttercup-yellow', 700, 942, .8, .94), P(V+'daisy-white', 780, 942, 1.0, .92),
            P(V+'moss-mound-a', 1030, 952, 1.0, .84), P(V+'primrose-white', 1090, 950, .9, .9), P(V+'broadleaf-green-small', 1150, 952, .95, .88),
            P(V+'grass-tuft-green-b', 1195, 930, 1.0, .9, True), P(V+'fiddlehead-pair', 55, 955, .9, .82)],
 'autumn': [P(V+'fern-autumn-orange', 100, 950, 1.1, .74), P(V+'fern-autumn-orange', 250, 940, .95, .72, True), P(O+'autumn-cluster-orange', 420, 938, .85, .86),
            P(V+'broadleaf-autumn-orange', 990, 925, 1.2, .82), P(V+'broadleaf-crimson', 1195, 930, 1.0, .8, True), P(V+'broadleaf-autumn-orange', 55, 955, 1.0, .74),
            P(V+'broadleaf-crimson', 250, 955, .95, .76), P(O+'early-autumn-gold-cluster', 560, 940, .8, .84), P(V+'ivy-trail', 665, 952, 1.1, .8),
            P(O+'summer-acorn-cluster', 700, 946, .32, .86), P(O+'autumn-branch-sparse', 800, 936, .7, .88), P(O+'summer-acorn-cluster', 905, 940, .5, .86),
            P(V+'moss-mound-a', 1030, 952, 1.0, .8), P(V+'groundcover-leaf-violet', 1090, 950, .9, .82), P(V+'broadleaf-crimson', 1150, 952, .8, .8)],
 'winter': [P(V+'grass-tuft-long', 100, 950, 1.2, .62), P(O+'winter-bare-twig-lichen', 215, 936, .9, .85), P(V+'moss-mound-a', 330, 952, 1.0, .72),
            P(V+'ivy-trail', 430, 952, 1.0, .72), P(V+'grass-tuft-long', 560, 945, 1.2, .62, True), P(V+'ivy-trail', 665, 952, 1.1, .74),
            P(O+'winter-bare-twig-lichen', 810, 936, .85, .85, True), P(V+'grass-tuft-long', 905, 948, 1.1, .6), P(V+'moss-mound-a', 1030, 952, 1.0, .72),
            P(V+'grass-tuft-long', 1100, 950, .9, .6), P(V+'grass-tuft-long', 1195, 930, 1.0, .62, True), P(V+'fern-autumn-orange', 55, 958, 1.0, .5)],
}
if __name__ == '__main__':
    for name, items in SEASONS.items():
        out = ROOT / f'art/homestead/acrylic/verge-{name}.webp'
        ov = C.build({'placements': items}); ov.save(out, quality=95, alpha_quality=100, method=6)
        print(name, len(items), out.stat().st_size // 1024, 'KB')
    json.dump({'note': 'seasonal verge placements (10G.6)', 'seasons': SEASONS}, open(Path(__file__).parent / 'seasons.json', 'w'), indent=1)
