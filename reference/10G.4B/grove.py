"""10G.4B Ancient Grove material correspondence map. Read-only on art/; writes reference/10G.4B/grove/.
Regions are approximate hand-placed outlines over the CURRENT plate (art/acrylic/hollow.webp, 1671x941); the protected geometry
(stream, pool, slots, attachments, crowns) comes from the 10G.4A package (grove-package/geometry.json) and is not altered."""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path.cwd(); PKG = ROOT / 'reference/10G.4B'; OUT = PKG / 'grove'; OUT.mkdir(exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; f = lambda s: ImageFont.truetype(FONT, s)
REG = {m['id']: m for m in json.loads((PKG / 'registry.json').read_text())['materials']}
GEO = json.loads((ROOT / 'reference/10G.4A/grove-package/geometry.json').read_text())  # superseded landmarks; overlays below use the 10G.8 record
GEO2 = json.loads((ROOT / 'reference/10G.8/grove_geometry_v2.json').read_text())
plate = Image.open(ROOT / 'art/acrylic/hollow.webp').convert('RGB'); pa = np.asarray(plate).astype(np.float32)

def rid(*slugs):
    out = []
    for s in slugs:
        k = [i for i in REG if i.endswith('.' + s)]
        assert len(k) == 1, s; out.append(k[0])
    return out

# region: (label, polygon in native px, path, candidates, protected-geometry notes, constraint / note)
REGIONS = [
 ('trunk', 'Oak trunk and arch', [(0, 0), (430, 0), (560, 90), (610, 250), (560, 400), (600, 560), (680, 680), (620, 720), (430, 640), (250, 600), (120, 520), (20, 330)], 'offline',
  rid('bark-oak-moss-edge', 'bark-oak-rust', 'bark-moss-patches', 'bark-rough-dark', 'bark-lichen-grey', 'bark-peeling-curls'),
  'nest knot (425,210) and owl perch root (700,680) must stay where they are; nest slot polygon is protected', 'Impasto bark ridges are painted into the plate (10G.8); the 10G.6 bark sheets are the artistic reference.'),
 ('knot', 'Hollow knot (nest)', [(395, 180), (450, 175), (465, 230), (405, 240)], 'offline', rid('bark-knot', 'tree-rings-cut-face'),
  'nest slot [402,188 .. 446,230] is an animation slot', 'Keep the knot where it is; the plate paints it.'),
 ('limb', 'Upper limbs and twig', [(560, 60), (760, 120), (900, 190), (1050, 170), (1250, 95), (1500, 35), (1560, 70), (1300, 150), (1070, 215), (880, 235), (740, 190), (600, 130)], 'offline',
  rid('bark-weathered-amber', 'bark-rough-dark', 'bark-peeling-long'), 'twig attachment (938,94); squirrel limb path y = 118 - .12 (x - 510)', 'Painted in the plate; the limb is the squirrel path.'),
 ('canopy', 'Canopy foliage (31 moving crowns, 12 added in 10G.9)', [(500, 0), (1671, 0), (1671, 300), (1500, 240), (1300, 180), (1100, 230), (900, 260), (780, 330), (640, 260), (560, 120)], 'offline',
  rid('maple-leaf-litter', 'ivy-trail', 'broadleaf-green-small'),
  'crowns are sampled from this plate and swayed at survey sites (engine/canopy.mjs, native / 2.785); keep crown clusters separable', 'Impasto oak sprays (10G.6 oak sheet) are drawn over it by art/grove/understory.mjs (cells 1 and 5 of art/grove/botany_impasto.png).'),
 ('sky', 'Light gaps and the distant clearing glow', [(900, 170), (1250, 170), (1300, 380), (950, 400)], 'offline', rid('cloud-cumulus-small-knife-09', 'cloud-wisp-knife-23'),
  'no cloud or sky layer exists in the Grove renderer; light shafts leave the gaps at native (852,89), (1058,173), (1351,134)', 'The plate shows no open sky, only bright gaps between oak leaves; do not add a runtime cloud layer.'),
 ('clearing', 'Distant clearing and deer meadow', [(870, 368), (1120, 368), (1105, 425), (1040, 446), (930, 446), (880, 436)], 'offline', rid('grass-tuft-golden', 'daisy-grass-clump'),
  'deer slot polygon (870,368 .. 1120,446) protected', 'Paint-only.'),
 ('floor', 'Forest floor and orange leaf litter', [(280, 720), (700, 740), (1000, 800), (1100, 941), (260, 941), (100, 800)], 'offline',
  rid('maple-leaf-litter', 'groundcover-leaf-dark', 'groundcover-leaf-green', 'moss-carpet', 'ivy-groundcover', 'seedling-sprout', 'rocky-soil-grey'),
  'seedling attachment (592,772) needs a quiet surface; ground-ecology sites at native (455,790), (640,850), (350,865)', 'The orange litter is painted in the plate (10G.8).'),
 ('roots', 'Mossy roots and bank', [(420, 610), (700, 640), (800, 700), (960, 780), (780, 800), (500, 740)], 'offline',
  rid('moss-mound-a', 'moss-mound-b', 'moss-clump-a', 'moss-clump-lichen-b', 'moss-on-bark-patch', 'bark-lichen-patch'), 'owl perch root (700,680); butterfly slot polygon (420,600 .. 800,860); squirrel root path y = 622 + .27 (x - 474)', 'Good match: moss and lichen on bark.'),
 ('ferns', 'Painted ferns (bottom left and right shore)', [(20, 800), (320, 780), (480, 900), (420, 941), (20, 941)], 'offline', rid('fern-green', 'fern-green-small', 'fern-golden', 'fiddlehead-pair'),
  '10G.9: the animated fern attachment (231,875) was removed because the plate paints these ferns; ground-ecology ferns use fern-green-small (art/grove/botany_impasto.png cell 0)', 'Do not restyle: the painted ferns are final.'),
 ('shore', 'Shore ferns and tall grass at the pool margin', [(1480, 640), (1671, 600), (1671, 780), (1520, 790)], 'offline', rid('primrose-white', 'primrose-violet', 'daisy-white', 'flower-carpet-white', 'buttercup-yellow'),
  'dragonfly reed (1545,712); frog slot polygon (790,600 .. 1210,748)', 'Painted ferns and grass; no flowers in the repaint.'),
 ('log', 'Fallen log with moss', [(1260, 320), (1640, 330), (1671, 400), (1600, 470), (1330, 480), (1260, 455)], 'offline', rid('bracket-fungi-on-moss-bark', 'bark-rough-dark', 'moss-on-bark-patch', 'bark-small-patch'),
  'bracket fungi attachment (1400,395) is a rotating specimen (art/grove/botany_impasto.png cell 3, already impasto)', 'Keep the plate quiet under the specimen.'),
 ('stones', 'Bank stones and lip rocks', [(585, 520), (880, 515), (910, 600), (600, 610)], 'offline', rid('boulder-moss', 'rock-face-moss', 'boulder-lichen-orange', 'river-pebbles-mixed'),
  'waterfall foot (1215,614); pool outline; frog bank within 12 px of the pool edge', 'Painted lichen-orange and moss boulders.'),
 ('stream', 'Waterfall: three curtains and the creek above', [(1100, 462), (1310, 462), (1310, 605), (1100, 605)], 'runtime', rid('cascade-moss-rocks-a', 'cascade-moss-rocks-b', 'stream-cascade-moss-rocks', 'cascade-rocks-a', 'stream-rocks-slow-a'),
  'fall x 1100-1310, lip y 478-490, foot y 585-605; current dashes M1148 490 .. M1268 490; animated by woodwater.mjs inside the pool clip', 'Animation reads the plate inside protected masks.'),
 ('pool', 'Pool surface and reflections', [(665, 600), (870, 594), (1100, 604), (1310, 606), (1470, 612), (1560, 632), (1671, 652), (1671, 740), (1560, 754), (1380, 760), (1200, 772), (1100, 738), (1000, 752), (920, 727), (800, 703), (670, 683)], 'runtime',
  rid('pool-reflection-layers', 'pool-glint-reflection', 'water-calm-bands-b', 'pool-sunset-glint', 'ripple-rings'),
  'pool outline, ripple origin (1215,614), dive entry (1211,640) and dragonfly slot are protected', 'Golden-jade reflections are painted; the engine adds only marks, glints and rings.'),
 ('lilies', 'Pool margin (no lilies in the repaint)', [(1330, 700), (1500, 710), (1560, 745), (1380, 760)], 'offline', rid('lily-pads-flowers'),
  'would add a landmark-like feature; the dive entry (1211,640) must stay clear', 'Not in the painting. Only with owner approval.'),
]

def region_mean(poly):
    m = Image.new('L', plate.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); a = np.asarray(m) > 0
    return pa[a].mean(0) if a.any() else np.zeros(3)

def hexrgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)

out = []; COL = [(255, 99, 71), (65, 105, 225), (60, 179, 113), (238, 130, 238), (255, 165, 0), (0, 206, 209), (255, 215, 0), (186, 85, 211), (127, 255, 0), (220, 20, 60), (0, 191, 255), (255, 105, 180), (154, 205, 50), (30, 144, 255), (255, 140, 0), (147, 112, 219)]
for key, label, poly, path, cands, prot, note in REGIONS:
    mean = region_mean(poly); rows = []
    for c in cands:
        m = REG[c]; cols = [hexrgb(h) for h in m['dominant_colors'][:3]]
        gap = min(float(np.abs(col - mean).sum()) for col in cols) if cols else None
        rows.append(dict(id=c, type=m['type'], palette_gap=None if gap is None else round(gap), flagged=m['preparation_status'] == 'needs-review'))
    out.append(dict(region=key, label=label, polygon=poly, usage_path=path, region_mean_rgb=[int(v) for v in mean], candidates=rows, protected_geometry=prot, note=note))
(OUT / 'correspondence.json').write_text(json.dumps(dict(plate='art/acrylic/hollow.webp', plate_size=[1671, 941], note='Region outlines are approximate and hand-placed; protected geometry is in reference/10G.8/grove_geometry_v2.json (re-registered to the 10G.8 repaint in 10G.9). palette_gap = smallest summed RGB distance between a candidate dominant colour and the region mean (0 = identical, >150 = poor match).', regions=out), indent=1) + '\n')

# overlay
ov = plate.convert('RGBA'); lay = Image.new('RGBA', plate.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
for i, (key, label, poly, *_r) in enumerate(REGIONS):
    d.polygon(poly, fill=COL[i % len(COL)] + (70,), outline=COL[i % len(COL)] + (255,))
ov.alpha_composite(lay); d = ImageDraw.Draw(ov)
for it in GEO2['landmarks']:
    x, y = it['new']; r = 22
    d.ellipse([x - r, y - r, x + r, y + r], outline=(255, 255, 255, 255), width=3)
for i, (key, label, poly, *_r) in enumerate(REGIONS):
    cx, cy = np.mean([p[0] for p in poly]), np.mean([p[1] for p in poly]); t = '%d %s' % (i + 1, key); w = d.textlength(t, font=f(24))
    d.rectangle([cx - w / 2 - 4, cy - 14, cx + w / 2 + 4, cy + 16], fill=(0, 0, 0, 200)); d.text((cx - w / 2, cy - 12), t, font=f(24), fill=COL[i % len(COL)] + (255,))
ov.convert('RGB').save(OUT / 'regions_on_plate.jpg', quality=88)

# candidate sheet
W = 1800; rowh = 190; S = Image.new('RGB', (W, 50 + len(REGIONS) * rowh), (24, 24, 24)); d = ImageDraw.Draw(S)
d.text((10, 10), 'Ancient Grove: candidate materials per region (preparation only; nothing applied). Red text = flagged or poor palette match', font=f(20), fill=(255, 255, 255))
for i, r in enumerate(out):
    y = 50 + i * rowh; d.text((10, y), '%d  %s   [%s]' % (i + 1, r['label'], r['usage_path']), font=f(16), fill=COL[i % len(COL)])
    d.text((10, y + 22), r['note'][:200], font=f(11), fill=(200, 200, 200))
    x = 10
    for c in r['candidates'][:7]:
        m = REG[c['id']]; im = Image.open(PKG / m['variants']['original']); im.thumbnail((200, 120), Image.LANCZOS)
        t = Image.new('RGBA', (240, 150), (60, 62, 60, 255)); t.alpha_composite(im, ((240 - im.width) // 2, 4)); S.paste(t.convert('RGB'), (x, y + 40))
        bad = c['flagged'] or (c['palette_gap'] is not None and c['palette_gap'] > 150)
        d.text((x + 2, y + 40 + 124), c['id'][4:30], font=f(10), fill=(255, 110, 100) if bad else (230, 230, 230)); d.text((x + 2, y + 40 + 136), 'gap %s' % c['palette_gap'], font=f(10), fill=(255, 110, 100) if bad else (170, 170, 170))
        x += 250
S.save(OUT / 'candidates.jpg', quality=84)
print(len(out), 'regions')

# README (10G.9: regenerated with the map so it cannot describe a superseded plate)
rows = ['| # | Region | Path | Best candidates (palette gap, 0 = match) | Protected geometry / constraint |', '|---|---|---|---|---|']
for i, r in enumerate(out):
    best = sorted([c for c in r['candidates'] if c['palette_gap'] is not None], key=lambda c: c['palette_gap'])[:3]
    rows.append('| %d | %s | %s | %s | %s |' % (i + 1, r['label'], r['usage_path'], ', '.join('`%s` (%d)' % (c['id'][4:], c['palette_gap']) for c in best) or 'paint only', r['protected_geometry'] + '. ' + r['note']))
(OUT / 'README.md').write_text('''# Ancient Grove material correspondence map (10G.4B, re-registered in 10G.9)

Regions are approximate hand-placed outlines on the current plate `art/acrylic/hollow.webp` (1671x941), the owner-approved repaint integrated in 10G.8. Protected geometry is recorded in `reference/10G.8/grove_geometry_v2.json`; the map describing the superseded plate is recoverable from git history (before 10G.9) and the plate itself from `reference/10G.8/archive/`.

[Regions on the plate](regions_on_plate.jpg) | [Candidates per region](candidates.jpg) | [data](correspondence.json)

Usage path: **offline** means bake into the registered plate. **runtime** means the region is animated from the plate by existing systems. Under the whole-scene repaint strategy these candidates are artistic references, not patches to composite.

''' + '\\n'.join(rows) + '\\n')
