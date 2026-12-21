#!/usr/bin/env python3
"""10G.5 consolidated artwork gap audit. Reads the existing registries (10G.4A matrix/inventory/registry,
10G.3C sprite manifest, 10G.4B library) and writes the five planning deliverables. No production file is read for
writing and none is changed.   python3 reference/10G.5/build.py"""
import csv, json, collections
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
A = ROOT / 'reference/10G.4A'
inv = json.loads((A / 'inventory/assets.json').read_text())
images = inv['registered_images']
matrix = {r['id']: r for r in csv.DictReader(open(A / 'inventory/matrix.csv'))}
reg = json.loads((A / 'registry.json').read_text())
sprites = json.loads((ROOT / 'reference/10G.3C/manifest.json').read_text())
lib = json.loads((ROOT / 'reference/10G.4B/registry.json').read_text())['materials']
dec = json.loads((ROOT / 'reference/10G.4B/decisions.json').read_text())['materials']

# ---- 1. classification of the 27 asset groups (owner direction through 10G.4B.1 incorporated) -------------
G = {  # id: (class, reason)
 'P-HOLLOW': ('KEEP', 'Woodland benchmark per owner. 10G.4C pilot showed library paint lowers it.'),
 'A-GROVE-FLORA': ('REFINE', 'Four botany cells are older paint than the plate; restyle in place, poses frozen.'),
 'A-GROVE-WILD': ('REFINE', 'Poses were generated on the original pigment; restyle, keep frames and pivots.'),
 'P-SPRING': ('REFINE', 'Acrylic composite already; verdict open; check underwater stroke scale against fish (C8).'),
 'X-SPRING-FLORA': ('REFINE', 'Restyle to match; poses frozen.'),
 'T-POND': ('REFINE', 'Pairs with the Grove and Spring; restyle only if either changes.'),
 'P-FOLD': ('REFINE', 'Contains the painted Layer 2 cottage and the approved composition. Localized masked repaint of woodland, meadow, cliff; not a full replacement.'),
 'P-SEASONS': ('EXTEND', 'Three full seasonal plates blended inside four woodland masks; must be re-derived after any Coast refinement.'),
 'P-YARD': ('KEEP', 'Preferred close-up Homestead painting (owner). Identity vs the owner screenshot unconfirmed.'),
 'C-HOMESTEAD': ('KEEP', 'Close-up cottage cut-out; matches the owner description (single chimney, terracotta, stone, door, front and side window).'),
 'C-LAYER2': ('KEEP', 'Protected benchmark cottage family.'),
 'R-VERGE': ('EXTEND', 'Replaced in 10G.4B.1 from the library; needs autumn, winter and spring variants (static now).'),
 'P-KING': ('KEEP', 'Owner-approved Kingdom benchmark.'),
 'P-PAN': ('KEEP', 'Owner-approved panorama benchmark (three views).'),
 'R-KING': ('KEEP', 'Registered in 10G.3E.'),
 'P-TOUR': ('REFINE', 'Updated in 10G.3E, verdict open; material-driven touch-ups only.'),
 'P-SANCT': ('REPLACE', 'Never acrylic: three plates (sanctuary and two ocean approach plates) read photographic beside every other plate.'),
 'X-SANCT-LIFE': ('REFINE', 'In use; restyle with the Sanctuary set.'),
 'B-FRAMES': ('KEEP', 'Borders default off; assets kept.'),
 'A-WATER': ('REFINE', 'Atlas cells retained by 10G.3C; colour-adapted forest variant needed (EXTEND, see manifest).'),
 'A-SKY': ('EXTEND', '10G.4D integrated 12 impasto clouds; warm sunrise/sunset, storm, overcast and fog sprites missing.'),
 'A-MEADOW': ('REFINE', 'Flower sheets in use; restyle where older paint shows.'),
 'A-WEAR': ('EXTEND', 'Wear atlases are registered to the cut-outs; re-register if cut-outs change; rubble and deterioration states missing.'),
 'A-HEARTH': ('KEEP', 'Smoke and glow sprites compatible.'),
 'A-PEOPLE': ('REPLACE', 'Restyle through the 10G.3C queue (frames, pivots, contacts frozen). Homestead population suspended; art still produced.'),
 'A-FIELD': ('REPLACE', 'Restyle field and park wildlife through 10G.3C rounds 2 and 3.'),
 'A-HORSES': ('REPLACE', 'Restyle horses and standards through 10G.3C rounds 6 and 8.'),
}
img_rows = []
for k, v in images.items():
    g = v['matrix_groups'][0]
    img_rows.append({'key': k, 'path': v['path'], 'size': v['size'], 'mode': v['mode'], 'group': g, 'class': G[g][0],
                     'destinations': sorted(v['used_by'])})
cls_img = collections.Counter(r['class'] for r in img_rows)
sp = collections.Counter(b['status'] for b in sprites)
sp_cls = {'Retained': 'KEEP', 'Ready for generation': 'REPLACE', 'Reference prepared': 'REPLACE'}
sp_out = collections.defaultdict(int); sp_by_round = collections.defaultdict(lambda: collections.Counter())
for b in sprites:
    sp_by_round[b['round']][b['status']] += 1
    if b['status'] != 'Retained': sp_out[b['round']] += b['outputs']
usable = [m for m in lib if not m.get('quarantine')]
quar = [m for m in lib if m.get('quarantine')]
rej = sum(1 for m in lib if dec[m['id']]['decision'] == 'rejected')

# ---- 2. destinations / perspectives (discovered from the registry) -------------------------------------------
dest_notes = {
 'tapestry': ('Western Realm', 'panorama 2172x724', 'KEEP', 'Shares the panorama with east and overview. Fold cottage cut-out hsTapestry on study/art/coast.png.'),
 'east': ('Eastern Tapestry', 'panorama 2172x724', 'KEEP', 'Panorama window offset 550.'),
 'overview': ('Whole Tapestry', 'panorama 2172x724', 'KEEP', 'Full 1350-wide window. Impasto clouds now drift here.'),
 'coast': ('Untamed Coast', 'fold 1672x941', 'REFINE', 'Never material-refined; four woodland masks and three seasonal plates; Sanctuary descent at [167,246].'),
 'homestead': ('Forgotten Homestead (close-up)', 'yard 1672x941 + cottage cut-out', 'KEEP', '10G.4B.1: new foreground verge, inhabitants suspended.'),
 'grove': ('Ancient Grove', 'hollow 1671x941', 'KEEP', 'Woodland benchmark; no humans; dive entry [580,306].'),
 'ancientSpring': ('Ancient Spring', 'ancientSpring 1674x939 + pondApproach', 'REFINE', 'Underwater, scaled 1.16, outer 7% hidden; no humans.'),
 'sunkenSanctuary': ('Sunken Sanctuary', 'sunkenSanctuary 1674x939 + two approach plates', 'REPLACE', 'Never acrylic; ocean: no humans.'),
 'kingdom': ('Forgotten Kingdom', 'kingdom 1672x941', 'KEEP', 'Owner-approved benchmark.'),
 'tournament': ('Tournament Grounds', 'tournament 1672x941', 'REFINE', 'Verdict open from 10G.3E.'),
}
views = [{'id': v['id'], 'territory': v.get('territory'), 'art': v.get('art'), 'border': v.get('border'), 'landmark': v.get('landmark'),
          'label': dest_notes[v['id']][0], 'plate': dest_notes[v['id']][1], 'class': dest_notes[v['id']][2], 'note': dest_notes[v['id']][3]}
         for v in reg['views']]
assert {v['id'] for v in views} == set(dest_notes)

# ---- 3. landmarks (extension of 10G.4A AUDIT s3/s5 and the destination manifests) -----------------------------
LM = [
 {'id': 'L-FOLD-COTTAGE', 'identity': 'Single-storey stone cottage, terracotta tiled gable roof, ONE chimney at the right gable, central wooden door, front window left, small side/gable window. Owner screenshot is the authority; identity of the registered asset is unconfirmed.',
  'views': ['tapestry', 'overview', 'east', 'coast', 'homestead'], 'position': {'homestead_cutout_box': [422, 51, 1416, 627], 'coast_cutout_box': [770, 444, 1452, 808], 'tapestry_cutout_box': [830, 558, 1026, 693], 'panorama_cutout_box': [614, 450, 772, 559]},
  'hearth_chimney': {'homestead': [570, 45, 34], 'coast': [1201, 458, 105], 'panorama': [725, 453, 22]}, 'orientation': 'long wall facing the viewer, chimney gable right (all perspectives)',
  'shared_state': 'fold settlement unit: condition, wear, work and hearth come from one world state in every view', 'vegetation': 'ivy on the wall, moss on the roof, garden beds along the front wall',
  'perspective_requirements': 'Four separate paintings today (10G.4A C1): chimney count, roof pitch and door differ. One canonical design, then three perspective cut-outs and their wear atlases (30/27/30/30 cells).', 'blocked_by': 'D-COTTAGE'},
 {'id': 'L-FOLD-GATE-WALL-GARDEN', 'identity': 'Timber five-bar gate between stone posts, drystone wall running both ways, cottage garden', 'views': ['coast', 'homestead', 'tapestry'], 'position': {'homestead_wear_cells': 'art/homestead/layers.mjs gate/wall/garden cells'}, 'orientation': 'gate left of cottage, wall continues right', 'shared_state': 'fold.garden components (gate, wall)', 'vegetation': 'moss on wall tops, flower beds', 'perspective_requirements': 'Gate decline is wear on the plate gate, not a replacement sprite (art/homestead/README).', 'blocked_by': None},
 {'id': 'L-MILL-AND-BRIDGE', 'identity': 'Water mill with wheel and a stone arch bridge on the estuary stream', 'views': ['coast', 'tapestry', 'overview', 'east'], 'position': {'coast_mill_roof_cuts': 'engine/homestead-art.mjs roofCuts.coast mill', 'panorama_regions': reg['panoramaRegions']}, 'orientation': 'wheel toward the stream', 'shared_state': 'shore and village settlement units', 'vegetation': 'willows by the stream (broad willow marks meet the old bridge in kingdom, 10G.3E C8)', 'perspective_requirements': 'Mill and bridge exist in the coast plate and the panorama; same design in both.', 'blocked_by': None},
 {'id': 'L-KEEP-CASTLE', 'identity': 'Hilltop castle with towers and walls, village below, tournament field', 'views': ['overview', 'east', 'kingdom', 'tournament'], 'position': {'keep_zoom_chain': [[502, 110], [687, 83], [617, 76]]}, 'orientation': 'viewed from the south-west', 'shared_state': 'village and keep settlement units; flags and standards from 10G.3C round 8', 'vegetation': 'oak and pasture on the tournament side', 'perspective_requirements': 'Panorama and Kingdom are preserved benchmarks; Tournament must stay consistent with both.', 'blocked_by': None},
 {'id': 'L-GROVE-AND-STANDING-STONES', 'identity': 'Ancient oak grove with pool; standing stones on the panorama ridge', 'views': ['grove', 'tapestry', 'overview', 'coast', 'ancientSpring'], 'position': {'ridge_points': {'tapestry': [584, 104], 'overview': [346, 139], 'coast': [551, 98]}, 'dive_entry_grove': [580, 306]}, 'orientation': 'grove seen from within; ridge seen from the valley', 'shared_state': 'no settlement; environment only', 'vegetation': 'oak canopy (21 crown sites in the Grove)', 'perspective_requirements': 'Standing stones exist only on the panorama ridge (10G.4A C9). Do not paint stones into the Grove.', 'blocked_by': None},
 {'id': 'L-POND-AND-STREAM', 'identity': 'Homestead pond at the lower right of the yard; Grove pool; stream and lake in the panorama', 'views': ['homestead', 'grove', 'ancientSpring', 'overview'], 'position': {'homestead_pond_outline_units': 'M639 413Q685 406 738 395L800 388V440L737 443Z', 'panorama_regions': reg['panoramaRegions']}, 'orientation': 'n/a', 'shared_state': 'hydrology and weather; Grove pool and Spring share pool.png and pondApproach', 'vegetation': 'reeds and grasses at the Homestead pond edge', 'perspective_requirements': 'Pond geometry protected (10G.4B.1 check). Grove and Spring are a coordinated pair.', 'blocked_by': None},
 {'id': 'L-COAST-OCEAN-SANCTUARY', 'identity': 'Cliffs and sea, then the descent to the Sunken Sanctuary', 'views': ['coast', 'tapestry', 'overview', 'sunkenSanctuary'], 'position': {'dive_entry_coast': [167, 246], 'approach_plates': ['shorelineApproach', 'surfApproach']}, 'orientation': 'sea to the west', 'shared_state': 'sea state and weather', 'vegetation': 'none above water', 'perspective_requirements': 'Descent crosses three non-acrylic plates (10G.4A C4). No humans in the ocean.', 'blocked_by': None},
]
(A / 'landmarks.json').write_text(json.dumps({'note': '10G.5 extension of the 10G.4A landmark documentation (AUDIT.md section 3 and 5, destinations/*/manifest.json). Coordinates are native plate pixels unless stated.', 'landmarks': LM}, indent=1) + '\n')

# ---- 4. generation-ready manifest -----------------------------------------------------------------------------
LIGHT = 'Warm low sun from the upper left (Homestead and Kingdom benchmarks): gold and cream highlights, cool violet-green shadows'
PAL = 'Benchmark palette: olive and moss greens, ochre, terracotta, warm stone grey, violet shadow'
SHEET = {'dims': [1536, 1024], 'aspect': '3:2', 'transparency': 'true RGBA, background fully transparent'}
def E(id, name, cls, dest, existing, subject, reason, dims, camera, scale, light, palette, alpha, variants, frames, anchors, integ, deps, prio, reuse, batch, sheets=1, blocked=None, derive=None):
    return dict(id=id, name=name, class_=cls, destinations=dest, existing_asset=existing, subject=subject, reason=reason, dimensions=dims, camera=camera, relative_scale=scale, lighting=light, palette=palette, transparency=alpha, variants=variants, animation=frames, anchors_occlusion=anchors, integration=integ, dependencies=deps, priority=prio, reusable_across=reuse, batch=batch, sheets=sheets, blocked_by=blocked, spec_source=derive)
GEN = [
 E('G5-PL-01', 'Coast masked refinement master', 'REFINE', ['coast'], 'gallery/fold.png', 'Painted repaint of the woodland crowns, meadow grass, cliff faces and shore of the Coast, supplied as one 1672x941 master plus polygon masks; composited through the existing masks. The Layer 2 cottage, mill, bridge, road and coastline stay exactly as painted.', 'Never material-refined; keeps the approved composition while bringing surface paint to the benchmark.',
   [1672, 941], 'elevated three-quarter view down the valley, as the existing plate', 'unchanged', LIGHT, PAL, 'opaque RGB plate plus separate L masks', 'spring/autumn/winter derived later (G5-SE-01)', None,
   'Crown sites 19 (engine/canopy.mjs), mill roofCuts, hearth anchors coast chimney [1201,458,105], dive entry [167,246]; fox/gate stamps untouched', 'artwork key fold (gallery/fold.png) -> add an acrylic webp key; four woodland masks in engine/woodland.mjs', ['G5-VG-01', 'G5-VG-02', 'D-COTTAGE'], 1, 'coast only (materials reused)', 'B02', 1, None, '10G.4A destinations/coast/manifest.json'),
 E('G5-PL-02', 'Sunken Sanctuary plate set', 'REPLACE', ['sunkenSanctuary', 'coast'], 'art/depths/sunkenSanctuary.webp; art/journeys/shorelineApproach.webp; art/journeys/surfApproach.webp', 'Three coordinated underwater and surf plates in palette-knife acrylic: sunken arches and channel, the shoreline approach and the surf approach. Same architecture and open channel as the existing plates.', 'The only plates never converted; they read photographic and break the descent (10G.4A C4).',
   [[1674, 939], [1672, 941], [1675, 939]], 'underwater, looking along an open channel; approach plates at the waterline', 'unchanged', 'Filtered sun from above, green-blue water, warm sand highlights', 'teal, deep blue-green, sand ochre, mossy stone', 'opaque RGB', 'none', None,
   'Underwater draws the plate scaled 1.16 about centre: outer 7% never visible; entry Coast [167,246]; no humans', 'artwork keys sunkenSanctuary, shorelineApproach, surfApproach; engine/underwater.mjs', [], 4, 'no', 'B03', 3, None, '10G.4A AUDIT s3'),
 E('G5-LM-01', 'Fold cottage perspective set', 'REPLACE', ['coast', 'tapestry', 'overview', 'east'], 'art/homestead/coast.webp; tapestry.webp; panorama.webp (+ wear-*.webp)', 'The canonical cottage (owner screenshot) as three perspective cut-outs and registered wear atlases: coast, tapestry (on study/art/coast.png), panorama.', 'One architecture across four perspectives (10G.4A C1).',
   [[682, 364], [196, 135], [158, 109]], 'as each existing cut-out box', 'cottage ~ coast 0.41 of plate width, tapestry 0.12, panorama 0.07', LIGHT, PAL, 'RGBA cut-out, hard silhouette with soft 1 px edge, no cast shadow', 'wear cells 27/30/30 per view (condition, moss, openings, repairs)', None,
   'Chimney, ridge, doorstep, windows meet hearth anchors and wear masks (art/homestead/layers.mjs); roofCuts', 'artwork keys hsCoast, hsTapestry, hsPanorama, hsWear*', ['D-COTTAGE'], 2, 'cut-outs are per perspective; materials shared', 'B04', 3, 'D-COTTAGE', 'reg.homesteadBoxes'),
 E('G5-VG-01', 'Oak canopy clusters and hanging branches', 'MISSING', ['grove', 'homestead', 'coast', 'tournament', 'kingdom'], None, 'Oak leaf clusters (lobed leaves, spring/summer/autumn/winter-bare), hanging branches with leaves, acorn-bearing twigs.', 'Library has maple and ivy only; oak canopy is the largest material gap.',
   SHEET['dims'], 'side-on, slightly from below (canopy seen from the ground)', 'leaf 1/60 of sprite height; cluster 150 to 400 px at native', LIGHT, PAL + '; dark inner leaves, sunlit yellow-green tips', SHEET['transparency'], 'summer, autumn, winter-bare, spring (4 sheets in 2 batches)', None, 'sprite pivots at the branch base', 'offline compositing into plates; runtime crowns (engine/canopy.mjs) untouched', [], 1, 'yes: all oak destinations', 'B01', 2, None, 'owner sheet convention 1536x1024 (10G.4B)'),
 E('G5-VG-02', 'Woodland leaf litter, acorns and dark humus', 'MISSING', ['grove', 'homestead', 'coast'], None, 'Fallen oak leaves, acorns and caps, twigs, and a dark green-brown humus surface (surface texture, tileable by quilting).', 'Library litter is orange maple and cut by the sheet edge; the dirt sheet is orange-red.',
   SHEET['dims'], 'top-down to 60 degrees oblique', 'leaf 40 to 90 px', LIGHT, 'dark humus, olive moss, rust leaf accents', SHEET['transparency'], 'wet/dry', None, None, 'offline compositing (forest floor); Grove floor stays on the plate', [], 1, 'yes', 'B01', 1, None, '10G.4B.2'),
 E('G5-VG-03', 'Curved bark, branching joints and exposed roots', 'MISSING', ['grove', 'homestead', 'coast', 'tournament'], None, 'Oak bark following a curved limb, branch forks and joints, root flares and exposed roots with moss.', 'Library bark is straight vertical columns.',
   SHEET['dims'], 'side-on', 'limb widths 80 to 300 px', LIGHT, 'warm grey-brown bark, moss, orange cut-lights', SHEET['transparency'], 'mossy, bare', None, None, 'offline compositing only', [], 1, 'yes', 'B01', 1, None, '10G.4B.2'),
 E('G5-LT-01', 'Dappled sunlight and light shafts', 'MISSING', ['grove', 'homestead'], None, 'Warm dappled light patches on moss and water, soft sun-shaft strokes through leaves, as paint (not glow).', 'Defining Grove effect; no sheet contains light.',
   SHEET['dims'], 'oblique', 'patch 60 to 400 px', 'sun upper left', 'gold, cream, warm green', 'RGBA, light as semi-transparent pigment, screen-ready', None, None, 'composited offline over plate regions', 'offline', [], 1, 'yes', 'B01', 1, None, '10G.4B.2'),
 E('G5-LT-02', 'Dark green forest-water reflections', 'MISSING', ['grove', 'ancientSpring', 'homestead'], None, 'Calm dark green-brown water with tree reflections: 3 horizontal bands, ripple rings and glint strokes.', 'Library water is blue/gold; palette gap to the Grove pool 88 to 196.',
   SHEET['dims'], 'low oblique across water', 'bands 300 to 900 px wide', 'canopy-filtered', 'bottle green, umber, olive, gold glints', SHEET['transparency'], 'calm, breeze', None, None, 'offline; or the forest water atlas G5-WA-01', [], 1, 'yes', 'B01', 1, None, '10G.4B.2'),
 E('G5-VG-04', 'Reeds, cattails and pond-edge grasses', 'MISSING', ['homestead', 'coast', 'kingdom', 'grove'], None, 'Standing reeds, cattails, rushes, wet-bank grasses.', 'No reed sprite exists; Homestead pond-edge reeds could not be refreshed in 10G.4B.1.',
   SHEET['dims'], 'side-on', 'stem height 120 to 300 px', LIGHT, 'yellow-green, straw, brown seed heads', SHEET['transparency'], 'green, dry', 'sway handled by engine/grass.mjs', 'pivot at stem base', 'offline; runtime grass unchanged', [], 3, 'yes', 'B06', 1, None, '10G.4B.1 limits'),
 E('G5-VG-05', 'Agricultural textures', 'MISSING', ['tapestry', 'overview', 'east', 'kingdom', 'coast'], None, 'Crop rows (young, green, ripe), stubble, ploughed furrows, hay and thatch-coloured straw, as seamless-friendly textures.', 'Library has soil and path textures but no field surfaces; field actors (sow, flock) rely on plate fields.',
   SHEET['dims'], 'oblique, row convergence matched to the panorama', 'row spacing 8 to 20 px', LIGHT, 'gold, olive, ochre, brown furrow shadows', 'RGB textures plus irregular patches RGBA', 'spring, summer, harvest, winter', None, None, 'offline into plates', [], 3, 'yes', 'B08', 1, None, '10G.4B.2'),
 E('G5-SE-01', 'Seasonal foreground and Coast seasons', 'EXTEND', ['homestead', 'coast'], 'art/homestead/acrylic/verge.webp; engine/spring.webp; autumn.webp; winter.webp', 'Autumn, winter and spring versions of the Homestead foreground verge (same 15 placements, same alpha footprint) and the three Coast seasonal plates derived from the refined base.', '10G.4B.1 foreground is static and reads as summer in autumn and winter.',
   [[1672, 941], [1672, 941], [1672, 941]], 'as existing', 'unchanged', LIGHT, 'autumn: rust, ochre; winter: grey-brown, frost white; spring: fresh green, blossom', 'verge variants RGBA (alpha footprint matching verge.webp); Coast plates RGB', 'spring, autumn, winter (+ transition by existing procedural blend)', None,
   'Snow/wet traces use verge alpha as mask (engine/traces.mjs)', 'artwork key verge per season (engine change small); Coast via woodland masks', ['G5-VG-01', 'G5-SN-01', 'G5-PL-01'], 3, 'verge variants homestead only', 'B05', 3, None, 'reference/10G.4B.1/verge/placements.json'),
 E('G5-SN-01', 'Snow, frost and ice materials', 'MISSING', ['homestead', 'coast', 'tournament', 'kingdom', 'tapestry'], None, 'Snow caps on roofs, walls, stone and branches; frost on grass; ice sheets and icicles; snow drifts, as RGBA patches and textures.', 'No cold-season material exists; snow cover is procedural overlay today.',
   SHEET['dims'], 'oblique', 'cap 60 to 400 px', 'cold low sun, blue shadows', 'blue-white, lilac shadow, warm cream highlight', SHEET['transparency'], 'light, heavy', None, None, 'offline per-season plates; runtime traces untouched', [], 3, 'yes', 'B05', 2, None, '10G.4B.2'),
 E('G5-WA-01', 'Forest water atlas', 'EXTEND', ['grove', 'ancientSpring', 'homestead'], 'art/water/water.png', 'A second water atlas in the exact existing layout in dark green forest water for pond, creek, pool.', 'Existing atlas is bright coastal blue; engine takes the atlas as a parameter.',
   [1536, 448], 'low oblique, as existing rows', 'cell 96x64', 'canopy-filtered', 'bottle green, umber, gold glints', 'RGBA', 'none', 'rows (frames): 16,16,12,16,11,12,12; cell 96x64; frames cross-fade, loop seamlessly', 'cells fixed at 96x64, row = sequence', 'waterPainter(atlas) in engine/water.mjs (one parameter)', ['G5-LT-02'], 4, 'grove, spring, homestead pond', 'B06', 1, None, 'engine/water.mjs drawImage(atlas,a*96,row*64,96,64)'),
 E('G5-AT-01', 'Atmosphere supplement', 'EXTEND', ['tapestry', 'overview', 'east', 'coast', 'homestead', 'kingdom', 'tournament'], 'art/atmosphere/clouds.webp (10G.4D)', 'Warm sunrise and sunset cumulus, grey storm and overcast banks, thin cirrus, low fog and mist banks.', 'Impasto clouds are cool blue-cream; sunset, storm and fog are not covered.',
   [1774, 887], 'sky seen from the ground, slightly from below', 'cloud 200 to 700 px', 'sunrise/sunset from the horizon: rose, orange, gold; storm: slate', 'rose, apricot, slate, cream', 'RGBA, edges soft but with impasto texture, no halo', 'sunrise, sunset, storm, overcast', None, None, 'engine/moonlight.mjs driftingClouds atlas (add cells)', ['10G.4D'], 4, 'yes: all sky destinations', 'B07', 2, None, 'art/atmosphere/clouds.mjs cells'),
 E('G5-CV-01', 'Structural deterioration and rubble', 'MISSING', ['homestead', 'coast', 'kingdom', 'tapestry'], None, 'Rubble piles, collapsed wall sections, broken beams, fallen roof tiles, moss-grown ruin stones.', 'Wear atlases cover cracks and breaches; no loose rubble or collapse.',
   SHEET['dims'], 'oblique', 'pile 80 to 300 px', LIGHT, 'grey-ochre stone, terracotta shards, moss', SHEET['transparency'], 'fresh, mossy', None, None, 'wear/era overlays (engine/homestead-art.mjs layerAlphas)', ['D-COTTAGE'], 7, 'yes', 'B08', 1, None, '10G.4B.2'),
 E('G5-CV-02', 'Weathered fabric and banners', 'MISSING', ['kingdom', 'tournament', 'coast'], 'art/medieval/folds.png; Forgotten Kingdom Flag Animation Sheets.png', 'Faded, torn and mended banners, awnings, laundry cloth in palette-knife acrylic.', 'Only pristine flags exist.',
   SHEET['dims'], 'side-on, hanging', 'banner 60 to 300 px', LIGHT, 'faded red, ochre, grey-blue', SHEET['transparency'], 'new, faded, torn', 'flutter frames only if separate sequences are supplied (existing: 10G.3C round 8)', None, 'drawn by engine/grandstand.mjs flags/standards', [], 7, 'yes', 'B08', 1, None, '10G.3C round 8'),
 E('G5-UW-01', 'Underwater materials', 'MISSING', ['sunkenSanctuary', 'ancientSpring'], None, 'Sand ripples, seagrass, kelp blades, reef rock, silt, caustic light strokes.', 'No underwater material in the library.',
   SHEET['dims'], 'side-on and top-down', 'blade 150 to 400 px', 'sun from above through water', 'teal, blue-green, sand ochre', SHEET['transparency'], 'none', None, None, 'offline into the Sanctuary set; existing depth sprites unchanged', ['G5-PL-02'], 8, 'yes', 'B09', 1, None, '10G.4B.2'),
]
# 10G.3C sprite rounds: reuse the existing batches and prompts, do not re-specify
RN = {1: 'Household and domestic animals', 2: 'Land wildlife', 3: 'Birds and aquatic life', 4: 'Village, farm and children', 5: 'Crafts, merchants, court and mill', 6: 'Horses and livestock', 7: 'Guards and attendants', 8: 'Tournament and flags', 9: 'Transport and vessels', 10: 'Migration parties', 11: 'Plants, light and water', 12: 'Works, damage, repair and remnants'}
RPRIO = {2: 5, 3: 5, 6: 6, 1: 6, 4: 6, 5: 6, 7: 6, 8: 6, 9: 6, 10: 6, 11: 4, 12: 7}
rounds = []
for r in range(1, 13):
    bs = [b for b in sprites if b['round'] == r]
    dests = collections.Counter(s for b in bs if b['status'] != 'Retained' for s in b['systems'])
    rounds.append({'id': f'G5-SP-R{r:02d}', 'round': r, 'theme': RN[r], 'priority': RPRIO[r], 'batches': len(bs), 'retained': sum(b['status'] == 'Retained' for b in bs),
                   'ready': sum(b['status'] == 'Ready for generation' for b in bs), 'reference_prepared': sum(b['status'] == 'Reference prepared' for b in bs),
                   'outputs_to_generate': sp_out[r], 'frames': sum(b['frames'] for b in bs if b['status'] != 'Retained'), 'destinations': dict(dests.most_common()),
                   'prompts': f'reference/10G.3C/round-{r:02d}/ (or homestead/ for round 1); one .txt per batch, guide PNG per batch', 'batch_id': f'B{9 + r:02d}'})
new_sheets = sum(e['sheets'] for e in GEN)
sprite_sheets = sum(r['outputs_to_generate'] for r in rounds)
BATCHES = [
 ('B01', 'Woodland materials', ['G5-VG-01', 'G5-VG-02', 'G5-VG-03', 'G5-LT-01', 'G5-LT-02'], 'Oak canopy, litter and humus, curved bark and roots, dappled light, dark forest water. Unblocks Grove-style woodland everywhere and the Coast master.'),
 ('B02', 'Coast masked refinement', ['G5-PL-01'], 'One master plus masks; after B01.'),
 ('B03', 'Sanctuary plate set', ['G5-PL-02'], 'Three plates in one session so pigment and brushwork match.'),
 ('B04', 'Fold cottage perspective set', ['G5-LM-01'], 'Blocked until the owner confirms the canonical cottage.'),
 ('B05', 'Seasonal foreground and cold-season materials', ['G5-SE-01', 'G5-SN-01'], 'Fixes the static foreground and supplies snow/frost/ice.'),
 ('B06', 'Water and wetland', ['G5-VG-04', 'G5-WA-01'], 'Reeds and the forest water atlas (after B01 LT-02).'),
 ('B07', 'Atmosphere supplement', ['G5-AT-01'], 'Sunrise/sunset, storm, overcast, fog.'),
 ('B08', 'Agriculture and civilization materials', ['G5-VG-05', 'G5-CV-01', 'G5-CV-02'], 'Fields, rubble, weathered cloth.'),
 ('B09', 'Underwater materials', ['G5-UW-01'], 'With or after B03.'),
]
batches = [{'id': i, 'name': n, 'assets': a, 'note': t, 'new_sheets': sum(e['sheets'] for e in GEN if e['id'] in a)} for i, n, a, t in BATCHES]
batches += [{'id': r['batch_id'], 'name': f"10G.3C round {r['round']}: {r['theme']}", 'assets': [r['id']], 'note': 'existing manifest, prompts and guides', 'new_sheets': r['outputs_to_generate']} for r in rounds]
first5 = ['B01', 'B05', 'B07', 'B03', 'B02']
manifest = {'version': 1, 'generated_by': 'reference/10G.5/build.py', 'base_commit': 'fd481bf',
 'sources': ['reference/10G.4A/inventory/assets.json', 'reference/10G.4A/inventory/matrix.csv', 'reference/10G.4A/registry.json', 'reference/10G.3C/manifest.json', 'reference/10G.4B/registry.json', 'reference/10G.4B/decisions.json'],
 'rules': {'humans_forbidden': ['grove', 'ancientSpring', 'sunkenSanctuary'], 'material_sheet_convention': 'RGBA 1536x1024, true transparency, no paper, no baked shadow, no rim light, interior alpha 255',
           'engine_specs_derived_from': ['engine/water.mjs (96x64 cells)', 'engine/moonlight.mjs', 'engine/artwork.mjs', 'art/homestead/layers.mjs', 'reference/10G.3C conventions']},
 'destinations': views, 'groups': [{'id': k, 'class': v[0], 'reason': v[1], 'asset': matrix[k]['asset'], 'files': matrix[k]['files']} for k, v in G.items()],
 'existing_images': img_rows, 'sprite_status': dict(sp), 'library': {'total': len(lib), 'usable': len(usable), 'quarantined': len(quar), 'rejected': rej},
 'dependencies': {'D-COTTAGE': 'Owner confirms the canonical cottage (screenshot) and its registered identity before any cottage continuity artwork.'},
 'assets': [{k.rstrip('_'): v for k, v in e.items()} for e in GEN], 'sprite_rounds': rounds, 'batches': batches, 'landmarks': [l['id'] for l in LM],
 'totals': {'new_artwork_sheets_planned': new_sheets, 'sprite_outputs_ready': sprite_sheets, 'proposed_generation_batches': len(batches), 'first_five': first5}}
(ROOT / '10G5_ARTWORK_MANIFEST.json').write_text(json.dumps(manifest, indent=1) + '\n')

# ---- 5. prompts ----------------------------------------------------------------------------------------------
STY = ('Traditional palette-knife acrylic landscape painting in the owner Style C: thick visible impasto, pronounced knife ridges, expressive directional strokes that follow form, layered natural colour with warm and cool shifts inside every mass, selective thick paint on lit edges and thin glazes in shadow. '
       'Match the attached owner references (Forgotten Kingdom panorama, close-up Homestead, Ancient Grove, Everloom Material Reference Sheet-1).')
NEG = ('Negative: no photorealism, no pixel art, no cartoon outline, no digital smoothing, no sharpening halo, no universal texture overlay, no embossing, no repeating stamped motifs, no sticker or pasted look, no rim light or bright outline, no drop or cast shadow, no paper or colour background, no text, labels, guides, borders or grid lines, no people, no new buildings or landmarks.')
SHEETTECH = 'Technical: one PNG, {w} x {h} px, true RGBA, background fully transparent (alpha 0, not off-white), interior paint fully opaque (alpha 255), items isolated with at least 24 px clear margin and none touching the sheet edge or each other, native painted resolution (no upscaling look), consistent light from the upper left.'
P = {}
def sheet(id, what, items, extra=''):
    return f'Prompt for {id}\n{STY}\nSubject: {what}\nContents ({len(items)} items, one per grid cell, reading order left to right then down): ' + '; '.join(items) + '.\n' + SHEETTECH.format(w=1536, h=1024) + (' ' + extra if extra else '') + '\n' + NEG
P['G5-VG-01'] = sheet('G5-VG-01', 'Oak (Quercus) foliage for canopy compositing', ['oak leaf cluster summer large', 'oak leaf cluster summer medium', 'oak leaf cluster sunlit tips', 'hanging branch with leaves left', 'hanging branch with leaves right', 'acorn twig', 'autumn cluster rust-gold', 'autumn cluster sparse', 'bare winter twig cluster', 'spring bud and fresh leaf cluster', 'leaf spray small', 'dense inner dark cluster'], 'Run as four sheets: summer, autumn, winter-bare, spring. Each leaf lobed like English oak; no maple or generic leaves. Keep the dark-to-lit leaf rhythm of the Ancient Grove canopy.')
P['G5-VG-02'] = sheet('G5-VG-02', 'Woodland floor materials', ['fallen oak leaves scatter dry', 'fallen oak leaves wet dark', 'acorns and caps group', 'twig and leaf litter strip', 'dark humus patch irregular', 'dark humus surface tile area (continuous, no motif repeats)', 'moss-edged humus patch', 'leaf litter on moss patch'], 'Palette dark green-brown humus with olive moss and rust leaves; not orange.')
P['G5-VG-03'] = sheet('G5-VG-03', 'Curved oak bark, joints and roots', ['curved limb segment arching left', 'curved limb segment arching right', 'branch fork joint Y', 'branch fork joint three-way', 'root flare with moss', 'exposed root run along ground', 'root crossing root', 'bark ridge detail on a curve'], 'Bark strokes must follow the curve of each limb; moss on the upper surfaces only.')
P['G5-LT-01'] = sheet('G5-LT-01', 'Dappled sunlight painted as pigment', ['dapple patch large soft', 'dapple patch medium', 'dapple cluster of 5 small patches', 'sun shaft stroke diagonal', 'sun shaft stroke steep', 'light on moss patch', 'light on water glint strip', 'light on bark strip'], 'Light is semi-transparent warm pigment (cream, gold) meant for screen or soft-light compositing; no glow, no lens flare, no blur.')
P['G5-LT-02'] = sheet('G5-LT-02', 'Dark green forest-water surfaces', ['calm dark water band reflecting trees', 'calm band with gold glints', 'breeze-rippled band', 'concentric ripple rings', 'ripple rings fine', 'tree reflection column', 'leaf on water', 'bank shadow edge strip'], 'Palette bottle green, umber, olive, small gold glints. Strokes horizontal.')
P['G5-VG-04'] = sheet('G5-VG-04', 'Wetland plants', ['reed clump tall', 'reed clump short', 'cattail group', 'rush tuft', 'wet-bank grass tuft', 'reed clump dry straw', 'cattail seed heads brown', 'sedge tuft'], 'Pivot at stem base; stems pale yellow-green with warm highlights.')
P['G5-VG-05'] = sheet('G5-VG-05', 'Agricultural surfaces', ['young green crop rows patch', 'ripe gold crop rows patch', 'stubble field patch', 'ploughed furrows patch', 'hay stooks group', 'straw pile', 'fallow field with weeds patch', 'winter furrow patch'], 'Rows converge toward the horizon like the Kingdom panorama fields.')
P['G5-SN-01'] = sheet('G5-SN-01', 'Cold-season materials', ['snow cap for a roof ridge', 'snow cap for a wall top', 'snow on stone block', 'snow drift mound', 'frost on grass patch', 'ice sheet on water', 'icicle group', 'snow on branch'], 'Blue-white snow with lilac shadows and warm cream highlights; thick knife-laid paint.')
P['G5-CV-01'] = sheet('G5-CV-01', 'Rubble and structural collapse', ['rubble pile stone small', 'rubble pile stone large', 'collapsed wall section', 'broken beam pair', 'fallen roof tiles scatter', 'mossy ruin stone block', 'plaster fragments', 'rubble with ivy'], 'Match the cottage stone (grey-ochre-violet) and terracotta tiles.')
P['G5-CV-02'] = sheet('G5-CV-02', 'Weathered cloth', ['faded banner hanging', 'torn banner', 'mended banner', 'awning sagging', 'laundry sheet on line', 'cloth scrap on fence', 'frayed pennant', 'folded cloth pile'], 'Static single frames only.')
P['G5-UW-01'] = sheet('G5-UW-01', 'Underwater materials', ['sand ripple patch', 'seagrass clump tall', 'kelp blade group', 'reef rock with algae', 'silt patch', 'caustic light strokes', 'shell scatter', 'pebble bed'], 'Teal and blue-green with warm sand highlights; caustics as paint strokes.')
P['G5-AT-01'] = ('Prompt for G5-AT-01\n' + STY + '\nSubject: cloud sprites as palette-knife impasto. Output two sheets of 1774 x 887 px, true RGBA transparent background. Sheet A: 6 warm sunrise/sunset cumulus (rose, apricot, gold undersides) and 3 thin cirrus. Sheet B: 4 grey storm/overcast banks, 3 low fog or mist banks, 2 dark cumulonimbus. Each cloud isolated with 24 px clear margin, soft impasto edges (no hard cut, no halo, no blur), interior alpha 255, light from the horizon side.\n' + NEG)
P['G5-WA-01'] = ('Prompt for G5-WA-01 (frame-sequence atlas)\n' + STY + '\nSubject: dark green forest water frames. Output one PNG 1536 x 448 px, RGBA, 16 columns by 7 rows of 96 x 64 cells. Row frame counts: 16, 16, 12, 16, 11, 12, 12; unused trailing cells stay empty. Each row is a looping sequence of one water motion in the same order as the existing art/water/water.png (use the attached extracted rows as the authority for motion, silhouette and empty margins). Frame n to n+1 must change only slightly; frame last to first must loop seamlessly; identical palette and highlight positions across frames to prevent flicker. Palette bottle green, umber, olive, small gold glints. Transparent background, no halos.\n' + NEG)
P['G5-PL-01'] = ('Prompt for G5-PL-01 (masked refinement)\n' + STY + '\nAttach: gallery/fold.png, the guide map with the polygon masks, the owner Homestead and Kingdom benchmarks. Repaint ONLY inside the masked regions (woodland crowns, meadow grass, cliff faces, shoreline) to the benchmark surface quality. Output one opaque 1672 x 941 PNG. Outside the masks keep the original exactly. Keep every tree, crown, path, building, bridge, mill, coastline and the Layer 2 cottage in the same place and silhouette; keep crown sites and the cliff line where they are. Light from the upper left.\n' + NEG.replace('no new buildings or landmarks', 'no moved or new buildings, trees or landmarks'))
P['G5-PL-02'] = ('Prompt for G5-PL-02 (three coordinated plates, one session)\n' + STY + '\nRepaint three attached plates in the same pigment and brush scale: (1) sunkenSanctuary 1674 x 939, (2) shorelineApproach 1672 x 941, (3) surfApproach 1675 x 939. Keep the exact composition, arches, channel, shoreline and horizon of each attached plate; change only the surface paint to palette-knife acrylic (horizontal sweeps in water, crisp ridge on stone, soft glazes in depth). Underwater: filtered sunlight from above, teal and blue-green, warm sand highlights. The outer 7% on each side is hidden by the engine; keep it painted but plain. Opaque RGB outputs at the exact sizes.\n' + NEG.replace('no people', 'no people, no animals, no divers'))
P['G5-LM-01'] = ('Prompt for G5-LM-01 (BLOCKED until D-COTTAGE)\n' + STY + '\nAttach: the owner Homestead screenshot (canonical cottage) and the three guide crops. Redraw the same cottage in the three perspectives of the guides: coast 682 x 364, tapestry 196 x 135, panorama 158 x 109. Same architecture in all: single chimney at the right gable, terracotta tile gable roof, stone masonry, central wooden door, front window left, small gable window. Match each guide silhouette, ridge, chimney top, door and window positions exactly. RGBA cut-out, hard silhouette, 1 px soft edge, no ground, no cast shadow, no smoke (smoke and glow are runtime sprites).\n' + NEG)
P['G5-SE-01'] = ('Prompt for G5-SE-01\n' + STY + '\nAttach reference/10G.4B.1/verge/placements.json render of the summer foreground (verge.webp) as the layout authority. Repaint the same 15 plants in the same places and alpha footprint, one 1672 x 941 RGBA PNG per season: autumn (rust, ochre, thinning leaves, seed heads), winter (frosted grey-brown, bare stems, no blossom, no snow cover), spring (fresh green, first blossom). Same silhouette heights; do not cover the pond (lower right).\n' + NEG)
(ROOT / '10G5_GENERATION_PROMPTS.md').write_text('\n'.join([
 '# 10G.5 generation prompts', '',
 'Ready to paste. Attach the owner Style C references with every prompt. Material-sheet conventions come from what went wrong in the 10G.4B sheets (paper backgrounds, baked drop shadows, rim light, alpha ceiling 253, pale edge rings): they are forbidden below. Sprite rounds already have a prompt and guide per batch in `reference/10G.3C/`; use those unchanged (pattern shown at the end). Order follows `10G5_PRODUCTION_QUEUE.md`.', '',
 'Animated artwork rule for every sequence: uniform cell size, fixed pivot and camera, one subject identity, frames in reading order, no interpolation between poses, seamless loop where the engine loops, transparent background, same palette and highlight positions in every frame (flicker prevention), cell rectangles and frame counts exactly as the existing atlas.', '']
 + [f'## {i}\n\n```text\n{t}\n```\n' for i, t in P.items()]
 + ['## 10G.3C sprite batches (reuse)', '', 'The existing prompts already contain the frame-by-frame pose list, pivots and empty-cell rules. Example (`reference/10G.3C/round-11/11-water-water5-1.txt`):', '', '```text',
    (ROOT / 'reference/10G.3C/round-11/11-water-water5-1.txt').read_text().strip(), '```', '',
    'Do not edit them. Run the batches listed in `10G5_PRODUCTION_QUEUE.md` rounds R01 to R12 (250 ready outputs, 26 batches with prepared references, 50 retained batches need nothing).']))

# ---- 6. production queue -------------------------------------------------------------------------------------
order = [(1, 'Foundational landscape and architectural artwork', ['B02', 'B03']), (2, 'Landmark continuity and destination perspectives', ['B04']),
         (3, 'Vegetation and seasonal variants', ['B01', 'B05', 'B08']), (4, 'Water and atmospheric animation', ['B06', 'B07', 'B20']),
         (5, 'Wildlife', ['B11', 'B12']), (6, 'Inhabitants and transportation', ['B10', 'B13', 'B14', 'B15', 'B16', 'B17', 'B18', 'B19']),
         (7, 'Civilization lifecycle artwork', ['B21']), (8, 'Underwater environments and transitions', ['B09']), (9, 'Borders and finishing details', [])]
bmap = {b['id']: b for b in batches}
QL = ['# 10G.5 production queue', '', f"Base commit fd481bf. {len(batches)} proposed generation batches, about {new_sheets} new material/plate sheets plus {sprite_sheets} sprite-sheet outputs already specified in 10G.3C. Nothing is approved or generated. Manifest: `10G5_ARTWORK_MANIFEST.json`; prompts: `10G5_GENERATION_PROMPTS.md`.", '',
      '## Recommended first five batches', '', '| # | Batch | Why first |', '|---|---|---|']
why = {'B01': 'Largest material gap (oak, litter, bark, roots, dappled light, forest water). No dependency. Unblocks the Coast master and the seasonal set.', 'B05': 'Fixes the one known visual defect in what is already integrated (static foreground) and adds snow/frost/ice for every destination.',
       'B07': 'Finishes the clouds already integrated in 10G.4D (sunset, storm, fog). Independent, low integration cost.', 'B03': 'Only plates never converted to acrylic. Independent of every other batch.', 'B02': 'First real landscape refinement of a never-refined view; uses B01.'}
for i, b in enumerate(first5, 1): QL.append(f"| {i} | {b} {bmap[b]['name']} | {why[b]} |")
QL += ['', '## Order and dependencies', '', 'The requested order (1 to 9) is followed except where a dependency forces otherwise:', '',
       '- **B01 before B02 and B05**: oak materials feed the Coast refinement and the seasonal foreground, although the brief lists vegetation third.',
       '- **B04 (cottage set) is blocked** by D-COTTAGE (owner confirms the canonical cottage). Everything else proceeds without it; B08 rubble also waits on it for matching stone.',
       '- **B06 forest water atlas** needs B01 (LT-02) and one small engine parameter change (`waterPainter(atlas)`); the existing atlas is retained.',
       '- **Wildlife (round 2, 3)** and the Grove/Spring restyle follow the Grove-style materials; Grove plate itself is KEEP so no Grove master is needed.',
       '- **Homestead household sprites (round 1)** can be produced but must not be re-enabled until the deferred population work (`10G5_DEFERRED_BUGS.md`).', '',
       '## Queue by owner priority', '']
for n, title, ids in order:
    QL.append(f'### {n}. {title}'); QL.append('')
    if not ids: QL.append('KEEP: borders are default off and compatible. No generation.'); QL.append(''); continue
    QL += ['| Batch | Content | New sheets | Blocked by |', '|---|---|---:|---|']
    for i in ids:
        b = bmap.get(i)
        if not b: continue
        blk = ', '.join(sorted({e['blocked_by'] for e in GEN if e['id'] in b['assets'] and e['blocked_by']})) or '-'
        QL.append(f"| {b['id']} | {b['name']}: {b['note']} | {b['new_sheets']} | {blk} |")
    QL.append('')
QL += ['## Batch detail', '', '| Batch | Assets | New sheets |', '|---|---|---:|']
QL += [f"| {b['id']} | {', '.join(b['assets'])} | {b['new_sheets']} |" for b in batches]
QL += ['', '## 10G.3C rounds (existing manifest)', '', '| Round | Theme | Batches | Ready | Ref prepared | Retained | Outputs | Main destinations |', '|---|---|---:|---:|---:|---:|---:|---|']
for r in rounds: QL.append(f"| R{r['round']:02d} | {r['theme']} | {r['batches']} | {r['ready']} | {r['reference_prepared']} | {r['retained']} | {r['outputs_to_generate']} | {', '.join(f'{k} {v}' for k, v in list(r['destinations'].items())[:4])} |")
QL += ['', 'Batch ids B10 to B21 are rounds 1 to 12 in order. The grouping in the priority table puts the wildlife rounds (2, 3 = B11, B12), inhabitants and transport (1, 4 to 10), civilization (round 12 = B21) and water/plants (round 11 = B20) where the brief wants them.']
(ROOT / '10G5_PRODUCTION_QUEUE.md').write_text('\n'.join(QL) + '\n')
print(json.dumps({'images': len(img_rows), 'by_class': cls_img, 'sprites': sp, 'lib': [len(lib), len(usable), len(quar)], 'batches': len(batches), 'new_sheets': new_sheets, 'sprite_outputs': sprite_sheets}, default=dict))

# ---- 7. audit document ---------------------------------------------------------------------------------------
cnt = cls_img
byg = collections.defaultdict(list)
for r in img_rows: byg[r['group']].append(r)
L = ['# 10G.5 Consolidated artwork gap audit', '', 'Planning only. Base commit `fd481bf`. No production artwork, bundle or engine file was changed. Generated by `reference/10G.5/build.py` from the existing registries (10G.4A inventory/matrix/registry, 10G.3C manifest, 10G.4B library); nothing here is an owner approval. Siblings: `10G5_ARTWORK_MANIFEST.json`, `10G5_PRODUCTION_QUEUE.md`, `10G5_GENERATION_PROMPTS.md`, `10G5_DEFERRED_BUGS.md`; landmarks: `reference/10G.4A/landmarks.json`.', '',
 '## 1. What was audited', '', f'- {len(img_rows)} registered images (embedded in the packaged build) and 8 plates, in 27 asset groups (10G.4A matrix).', f'- {len(views)} destinations, found in `reference/10G.4A/registry.json` (not assumed): ' + ', '.join(v['id'] for v in views) + '.',
 f'- {len(sprites)} sprite batches in the 10G.3C manifest ({sp["Retained"]} retained, {sp["Ready for generation"]} ready for generation, {sp["Reference prepared"]} reference prepared), 12 rounds.', f'- {len(lib)} library materials (10G.4B): {len(usable)} implementation-approved or repair-deferred excluded as below, {len(quar)} quarantined ({rej} rejected, 12 repair-deferred).',
 '- Animation sequences: the water atlas (7 rows, cells 96x64), hearth smoke/glow, cloud drift, grass and crowns (procedural), household/people/animal cells (10G.3C). Environmental layers: wear atlases (30/27/30/30 cells), seasonal plates, verge traces, moonlight, weather.', '',
 'Classification: KEEP (compatible, no work), REFINE (restyle in place, composition frozen), REPLACE (regenerate), EXTEND (add variants or states), MISSING (no asset exists), QUARANTINED (never used).', '',
 '## 2. Totals', '', '| Class | Registered images | Sprite batches | Library |', '|---|---:|---:|---:|',
 f"| KEEP | {cnt['KEEP']} | {sp['Retained']} | {len(usable)} usable |", f"| REFINE | {cnt['REFINE']} | - | - |", f"| EXTEND | {cnt['EXTEND']} | - | - |",
 f"| REPLACE | {cnt['REPLACE']} | {sp['Ready for generation'] + sp['Reference prepared']} | - |", f"| MISSING | - | - | {len(GEN) - sum(1 for e in GEN if e['class_'] in ('REFINE', 'REPLACE', 'EXTEND'))} new asset families |", f"| QUARANTINED | - | - | {len(quar)} |", '',
 f'Gap manifest: {len(GEN)} asset entries, {len(batches)} generation batches (9 new, 12 existing sprite rounds), about {new_sheets} new sheets or plates plus {sprite_sheets} sprite outputs already specified. 8 plates sit inside the 95/27 groups; the Sanctuary set is the only whole-plate replacement.', '',
 '## 3. Destinations and perspectives', '', '| Destination | Territory | Plate | Class | Notes |', '|---|---|---|---|---|']
L += [f"| {v['id']} ({v['label']}) | {v['territory']} | {v['plate']} | {v['class']} | {v['note']} |" for v in views]
L += ['', '## 4. Asset groups', '', '| Group | Asset | Class | Images | Reason |', '|---|---|---|---:|---|']
for k, (c, why_) in G.items(): L.append(f"| {k} | {matrix[k]['asset']} | {c} | {len(byg[k])} | {why_} |")
L += ['', 'Note: `inventory/assets.json` predates 10G.4B.1 and 10G.4D (it still lists the old `verge` and no `clouds`); the group classes above reflect the current state, not the stale file.', '',
 '## 5. Sprite batches', '', 'KEEP: 50 retained batches (including all 14 water batches in round 11). REPLACE (restyle through the existing prompts, frames, pivots and contacts frozen): 250 ready and 26 reference-prepared batches. Per round counts are in `10G5_PRODUCTION_QUEUE.md`. No new sprite prompts were written: the 10G.3C prompts are the authority.', '',
 '## 6. Library', '', f'{len(usable)} materials are usable; {len(quar)} are quarantined (36 rejected: paint reaches the sheet edge, so the remainder of the paint was never supplied; 12 repair-deferred). All registry `owner_approval` fields stay `pending`; the implementation decisions are in `reference/10G.4B/decisions.json`. Library covers maple, ivy, ferns, moss, stone, plaster, brick, soil, paths, water and clouds. It lacks oak, winter, reeds, light and underwater.', '',
 '## 7. Gap audit by category', '', '| Category | Existing | Gap | Manifest ids |', '|---|---|---|---|',
 '| Landscapes | 4 benchmark plates KEEP (kingdom, panorama, grove, yard); fold, spring, tournament REFINE | Coast refinement; Sanctuary set; seasonal Coast | G5-PL-01, G5-PL-02, G5-SE-01 |',
 '| Vegetation | Grove and Spring flora, field flora, meadow flowers, 14 verge materials | Oak canopy, litter, bark and roots, reeds, crops; seasonal verge | G5-VG-01..05, G5-SE-01 |',
 '| Architecture | 4 cottage cut-outs, Layer 2 family, wear atlases | One canonical cottage across perspectives (blocked); rubble | G5-LM-01, G5-CV-01 |',
 '| Water | 7-row atlas (retained), pond/creek/lake/sea regions | Dark forest atlas, wetland edge, forest reflections | G5-WA-01, G5-LT-02, G5-VG-04 |',
 '| Atmosphere | 12 impasto clouds, hearth smoke | Sunrise/sunset, storm, overcast, fog, cirrus | G5-AT-01 |',
 '| Wildlife | Grove, field and Spring sprites, retained batches | Restyle via rounds 2 and 3 | G5-SP-R02, R03 |',
 '| Inhabitants | people and household cells (homestead suspended) | Restyle via rounds 1, 4, 5, 7, 10 | G5-SP-R01, R04, R05, R07, R10 |',
 '| Transportation | horses, carts, vessels | Rounds 6 and 9 | G5-SP-R06, R09 |',
 '| Civilization | wear atlases, works/damage/repair cells | Rubble, cloth; 87 round-12 outputs | G5-CV-01, G5-CV-02, G5-SP-R12 |',
 '| Seasonal changes | 3 coast seasons, 4 woodland masks, static verge | Verge by season, snow/frost, oak seasons | G5-SE-01, G5-SN-01, G5-VG-01 |',
 '| Environmental effects | traces, moonlight, weather, hearth glow | Dappled light; caustics | G5-LT-01, G5-UW-01 |',
 '| Transitions | descent plates, dive entries | Three non-acrylic plates | G5-PL-02 |',
 '| Decorative elements | borders (default off), flags | Weathered cloth | G5-CV-02 |', '',
 '## 8. Landmark continuity', '', 'Extends 10G.4A AUDIT sections 3 and 5 and the per-destination manifests (those are generated by `reference/10G.4A/data.py` and are not edited). New data: `reference/10G.4A/landmarks.json`.', '']
for l in LM:
    L += [f"### {l['id']}", f"- Identity: {l['identity']}", f"- Views: {', '.join(l['views'])}", f"- Orientation: {l['orientation']}", f"- Shared state: {l['shared_state']}", f"- Vegetation: {l['vegetation']}", f"- Per-perspective requirement: {l['perspective_requirements']}"] + ([f"- Blocked by: {l['blocked_by']}"] if l['blocked_by'] else []) + ['']
L += ['## 9. Blocked or open', '',
 '- **D-COTTAGE**: the owner Homestead screenshot is not in the repository; the registered cut-out matching it is unconfirmed. Blocks B04, matching rubble and every cottage wear atlas. Not decided here.',
 '- **Water animation**: the engine animates frame sequences; stills are not usable. G5-WA-01 needs sequences in the existing 96x64 layout (a second atlas needs one small engine parameter change, not done).',
 '- **Grove supplemental materials**: the owner supplies these later; B01 only covers what the library lacks and does not repaint the Grove.',
 '- **Lily pads** are not authorized and are not in any batch.',
 '- **Visual verdicts** on Spring, Tournament and Fold remain open; all REFINE items need owner review of the first result before the rest is generated.', '',
 '## 10. Reuse', '', '- One oak sheet set serves Grove, Homestead, Coast, Tournament and Kingdom woodland.', '- Snow/frost sheets serve all destinations.', '- Cloud supplement serves all six sky views.', '- Forest water atlas serves Grove, Spring and Homestead pond.',
 '- Cottage design serves four perspectives; materials (stone, tile) reuse the 10G.4B library.', '- Verge seasonal variants reuse the same 15 placements and alpha footprint.', '',
 '## 11. Visual standards applied to every prompt', '', 'Palette-knife acrylic/impasto matching the Kingdom, Homestead and Grove benchmarks; no pasted-on look, halo, rim light, mismatched light direction, pixel art, photorealism or cartoon outline; no humans in Grove, Ancient Spring or Sanctuary/ocean; transparent assets true RGBA.']
(ROOT / '10G5_ARTWORK_GAP_AUDIT.md').write_text('\n'.join(L) + '\n')

# ---- 8. deferred bugs ----------------------------------------------------------------------------------------
BUGS = [
 ('DB-01', 'Stabilization-later', 'engine/memory.test.mjs fails: "durable milestones and the current save are untouched by memory" (expected false, actual true). Fails on baseline and branch.', 'Test run 10G.4B.1 sweep and re-run at 10G.5', 'persistence/save integrity'),
 ('DB-02', 'Stabilization-later', 'settlements.test.mjs and intelligence.test.mjs exceed 120 s / 60 s in this container (terminated). Not shown to be failures, only slow or hung.', 'Re-run at 10G.5 (settlements terminated, intelligence terminated)', 'test infrastructure'),
 ('DB-03', 'Stabilization-later', 'persistence.test.mjs failed once on baseline and passed on branch and on re-run (flaky).', '10G.4B.1 sweep', 'persistence'),
 ('DB-04', 'Stabilization-later', 'Homestead locomotion, foot sliding, bench scale and character placement reported by owner; unmeasured. Inhabitants suspended in the close-up since 10G.4B.1.', 'Owner report; not reproduced', 'population'),
 ('DB-05', 'Artwork blocker', 'Baked hens, dog and bench in household cells (e.g. hhFeedHens): suspending the person also removes them. Restyle needs separated cells (round 1).', '10G.4B.1 review', 'B10'),
 ('DB-06', 'Stabilization-later', 'Review harness: trace survey builds asynchronously so frames depend on prior draws; it cannot produce real snow cover, so snow on the foreground is unverified visually.', '10G.4B.1', 'harness'),
 ('DB-07', 'Stabilization-later', 'reference/10G.4A/inventory/assets.json predates the new verge and clouds entries.', 'Compare registry vs assets.json', 'registry'),
 ('DB-08', 'Artwork blocker', 'Library blend alphas leave a pale ring on dark plates; terrain/dirt sheet is orange-red; clouds are cooler than the plates.', '10G.4B.1 and 10G.4D reviews', 'B01, B07'),
 ('DB-09', 'Artwork blocker', 'Homestead foreground is static across seasons: reads as summer in autumn and winter.', '10G.4B.1 review', 'B05'),
 ('DB-10', 'Stabilization-later', 'No sustained frame-rate, TV or screensaver measurement exists; perf data is a headless software render (bundle +2.5%, load 3.3 s, heap 103 MB).', '10G.4B.1 perf.js', 'performance'),
 ('DB-11', 'Artwork blocker', 'Water frame sequences are not available as library art (stills only).', 'reference/10G.4E_WATER.md', 'B06'),
 ('DB-12', 'Artwork blocker', 'Cottage identity differs across four perspectives (10G.4A C1/C7).', '10G.4A AUDIT', 'B04'),
]
D = ['# 10G.5 deferred bug register', '', 'No bug in this list was fixed in 10G.5. "Artwork blocker" items are solved by generation or integration in the queue; "Stabilization-later" items wait for the later stabilization assignment and do not block artwork production. Test results come from `node --test` runs in this container: memory 13 pass 1 fail, persistence 6 pass 0 fail, settlements and intelligence terminated at their time caps.', '', '| ID | Type | Defect | Evidence | Area / batch |', '|---|---|---|---|---|']
D += [f'| {a} | {b} | {c} | {d} | {e} |' for a, b, c, d, e in BUGS]
(ROOT / '10G5_DEFERRED_BUGS.md').write_text('\n'.join(D) + '\n')
