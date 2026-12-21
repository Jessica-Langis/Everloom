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
GEO = json.loads((ROOT / 'reference/10G.4A/grove-package/geometry.json').read_text())
plate = Image.open(ROOT / 'art/acrylic/hollow.webp').convert('RGB'); pa = np.asarray(plate).astype(np.float32)

def rid(*slugs):
    out = []
    for s in slugs:
        k = [i for i in REG if i.endswith('.' + s)]
        assert len(k) == 1, s; out.append(k[0])
    return out

# region: (label, polygon in native px, path, candidates, protected-geometry notes, constraint / note)
REGIONS = [
 ('trunk', 'Oak trunk and arch', [(0, 0), (330, 0), (420, 60), (470, 200), (430, 330), (380, 470), (300, 560), (120, 600), (0, 620)], 'offline',
  rid('bark-oak-moss-edge', 'bark-oak-rust', 'bark-moss-patches', 'bark-rough-dark', 'bark-lichen-grey', 'bark-peeling-curls'),
  'nest knot (285,175) and owl perch root (666,498) must stay where they are; nest slot polygon is protected', 'Vertical bark strokes fit the trunk; the arch limb needs strokes that follow the curve, which sheet textures do not provide (hand-paint or rotate patches).'),
 ('knot', 'Hollow knot (nest)', [(250, 140), (325, 135), (330, 205), (265, 215)], 'offline', rid('bark-knot', 'tree-rings-cut-face'),
  'nest slot [272,155 .. 287,202] is an animation slot', 'Keep the knot where it is; use only as paint reference for rim bark.'),
 ('limb', 'Upper limbs and twig', [(470, 200), (700, 95), (900, 55), (1100, 115), (1300, 175), (1300, 215), (1100, 165), (900, 110), (700, 150), (520, 235)], 'offline',
  rid('bark-weathered-amber', 'bark-rough-dark', 'bark-peeling-long'), 'twig attachment (938,94)', 'Thin limbs are narrower than any bark sheet; use as colour and stroke reference.'),
 ('canopy', 'Canopy foliage (21 moving crowns)', [(330, 0), (1671, 0), (1671, 330), (1480, 260), (1300, 180), (1100, 120), (900, 60), (700, 100), (560, 160), (480, 200)], 'offline',
  rid('maple-leaf-litter', 'ivy-trail', 'broadleaf-green-small'),
  '21 crowns are sampled from this plate and swayed at u800 sites (engine/canopy.mjs); keep crown clusters separable', 'MISSING: oak leaf clusters. Library leaves are maple, ivy and generic broadleaf; none is oak.'),
 ('sky', 'Light gaps in the foliage (no open sky is visible)', [(1260, 0), (1671, 0), (1671, 210), (1500, 130)], 'offline', rid('cloud-cumulus-small-knife-09', 'cloud-wisp-knife-23'),
  'no cloud or sky layer exists in the Grove renderer', 'The plate shows no open sky, only small bright gaps between oak leaves. Clouds do not belong here; the 10G.4A request for sky openings maps to dappled light, which the library does not contain (see missing list). Do not add a runtime cloud layer (new rendering pass).'),
 ('clearing', 'Distant clearing and deer gap', [(970, 332), (1122, 332), (1094, 387), (1026, 402)], 'offline', rid('grass-tuft-golden', 'daisy-grass-clump'),
  'deer slot polygon (970,332 .. 1026,402) protected', 'Tiny region; paint-only, no library asset recommended.'),
 ('floor', 'Forest floor and leaf litter', [(0, 700), (300, 760), (700, 800), (1250, 880), (1671, 780), (1671, 941), (0, 941)], 'offline',
  rid('maple-leaf-litter', 'groundcover-leaf-dark', 'groundcover-leaf-green', 'moss-carpet', 'ivy-groundcover', 'seedling-sprout', 'rocky-soil-grey'),
  'seedling attachment (592,772) needs a quiet surface; frog slot polygon (830,598 .. 1210,688)', 'MISSING: oak leaf litter and acorns; dirt sheet is orange-red and does not match the plate green-brown humus.'),
 ('roots', 'Mossy roots and bank', [(300, 560), (640, 570), (790, 640), (900, 690), (700, 700), (480, 640)], 'offline',
  rid('moss-mound-a', 'moss-mound-b', 'moss-clump-a', 'moss-clump-lichen-b', 'moss-on-bark-patch', 'bark-lichen-patch'), 'owl perch root (666,498); butterfly slot polygon (420,496 .. 775,749)', 'Good match: moss and lichen on bark are the strongest part of the library.'),
 ('ferns', 'Ferns and fiddleheads (bottom left)', [(0, 760), (330, 700), (480, 830), (380, 941), (0, 941)], 'offline', rid('fern-green', 'fern-green-small', 'fern-golden', 'fiddlehead-pair'),
  'fern attachment (231,875) is a rotating specimen drawn over the plate (art/grass/botany.png)', 'The runtime specimen can be restyled with fern-* sprites (the existing attachment contract), the plate under it should stay quiet.'),
 ('flowers', 'Wildflowers at the pool margin', [(1000, 720), (1500, 700), (1560, 790), (1050, 800)], 'offline', rid('primrose-white', 'primrose-violet', 'daisy-white', 'flower-carpet-white', 'buttercup-yellow'),
  'frog slot polygon above; keep margin plausible', 'Plate flowers are tiny; sheet flowers are larger. Scale down (0.3 to 0.5) or use as reference.'),
 ('log', 'Fallen log and bracket fungi', [(1040, 420), (1450, 340), (1500, 430), (1250, 520), (1060, 500)], 'offline', rid('bracket-fungi-on-moss-bark', 'bark-rough-dark', 'moss-on-bark-patch', 'bark-small-patch'),
  'bracket fungi attachment (1167,449) is a rotating specimen', 'Same note as ferns: restyle the specimen sprite, keep plate quiet.'),
 ('stones', 'Stones (bank and stream)', [(930, 480), (1070, 470), (1080, 560), (940, 570)], 'offline', rid('boulder-moss', 'rock-face-moss', 'boulder-lichen-orange', 'river-pebbles-mixed'),
  'stream path M1041 418 .. 1061 542; pond ripple origin (1060,569)', 'MISSING: standing stones. The current plate has no standing stones, only small mossy bank stones.'),
 ('stream', 'Stream and cascade currents', [(990, 410), (1070, 410), (1085, 550), (960, 550)], 'runtime', rid('cascade-moss-rocks-a', 'cascade-moss-rocks-b', 'stream-cascade-moss-rocks', 'cascade-rocks-a', 'stream-rocks-slow-a'),
  'stream polyline and cascade are animated by woodwater.mjs from plate pigment inside protected masks', 'Replace the painted cascade only offline; animation reads the plate. Sheet streams are blue and bright; Grove water is dark green-grey.'),
 ('pool', 'Pool surface and reflections', [(818, 585), (1060, 542), (1470, 570), (1590, 604), (1512, 681), (1330, 781), (1192, 764), (943, 688)], 'runtime',
  rid('pool-reflection-layers', 'pool-glint-reflection', 'water-calm-bands-b', 'pool-sunset-glint', 'ripple-rings'),
  'pool outline, ripple origin (1060,569), dive entry (1211,640) and dragonfly slot are protected', 'MISSING: dark green forest reflections. Sheet reflections are blue/gold sky water.'),
 ('lilies', 'Pool margin lily pads (new element, owner decision)', [(1330, 640), (1500, 650), (1560, 720), (1380, 740)], 'offline', rid('lily-pads-flowers'),
  'adds a new landmark-like feature; the dive entry (1211,640) must stay clear', 'Not in the current painting. Only with owner approval.'),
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
(OUT / 'correspondence.json').write_text(json.dumps(dict(plate='art/acrylic/hollow.webp', plate_size=[1671, 941], note='Region outlines are approximate and hand-placed; protected geometry is in grove-package/geometry.json. palette_gap = smallest summed RGB distance between a candidate dominant colour and the region mean (0 = identical, >150 = poor match).', regions=out), indent=1) + '\n')

# overlay
ov = plate.convert('RGBA'); lay = Image.new('RGBA', plate.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
for i, (key, label, poly, *_r) in enumerate(REGIONS):
    d.polygon(poly, fill=COL[i % len(COL)] + (70,), outline=COL[i % len(COL)] + (255,))
ov.alpha_composite(lay); d = ImageDraw.Draw(ov)
for it in GEO['landmarks']:
    x, y, r = it['at'] if it['space'] == 'native' else (it['at'][0], it['at'][1], 20)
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
