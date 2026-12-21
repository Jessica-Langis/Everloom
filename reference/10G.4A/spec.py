"""10G.4A audit data. Hand-authored from the application source; every region cites its file
and a `needle` literal that check.py re-finds in that file, so the data cannot drift silently.
Spaces: u800 = 800x450 scene units (scaled by plate W/800, H/450); pano = 450-high panorama
units (x 724/450); native = pixels of the plate the item is drawn on."""

import re
# Owner-facing names -> registry ids (discovered from engine/destinations.mjs, not from docs).
NAMES = {
 'Whole Tapestry': 'overview', 'Western Realm': 'tapestry', 'Eastern Tapestry': 'east',
 'Untamed Coast (territory)': 'coast territory: tapestry, coast, homestead, grove, ancientSpring, sunkenSanctuary',
 'Coast': 'coast', 'Forgotten Homestead': 'homestead', 'Ancient Grove': 'grove',
 'Ancient Spring': 'ancientSpring', 'Sunken Sanctuary': 'sunkenSanctuary',
 'Forgotten Kingdom': 'kingdom', 'Tournament Grounds': 'tournament'}

# --- Plates: the only fully painted backgrounds. Paths relative to repository root. -----------
PLATES = {
 'panorama': dict(views=['tapestry', 'east', 'overview'], active='art/acrylic/panorama.webp',
   original='art/Painterly Coastal Castle Valley.png', raw='art/acrylic/panorama.png',
   recipe='bash art/acrylic/register.sh panorama', protect='art/acrylic/register.sh mask polygons'),
 'kingdom': dict(views=['kingdom'], active='art/acrylic/kingdom.webp',
   original='art/medieval/Golden Valley Kingdom Panorama.png', raw='art/acrylic/kingdom.png',
   recipe='bash art/acrylic/register.sh kingdom'),
 'tournament': dict(views=['tournament'], active='art/acrylic/tournament.webp',
   original='art/medieval/Sunlit Medieval Tournament Valley.png', raw='art/acrylic/tournament.png',
   recipe='bash art/acrylic/register.sh tournament'),
 'hollow': dict(views=['grove'], active='art/acrylic/hollow.webp', original='art/grove/hollow.png',
   raw='art/acrylic/hollow.png', recipe='bash art/acrylic/register.sh hollow  (direct export since 10G.9; no composite with the original)',
   protect='art/grove/approved.sha256 (engine/build.py refuses a changed original)'),
 'ancientSpring': dict(views=['ancientSpring'], active='art/acrylic/ancientSpring.webp',
   original='art/depths/ancientSpring.webp', raw='art/acrylic/ancientSpring.png',
   recipe='bash art/acrylic/register.sh ancientSpring'),
 'sunkenSanctuary': dict(views=['sunkenSanctuary'], active='art/depths/sunkenSanctuary.webp',
   original='art/depths/originals/sunkenSanctuary.pre-6c.webp', raw=None,
   recipe='none: never repainted in acrylic; active file is the 6C-prepared original'),
 'fold': dict(views=['coast'], active='gallery/fold.png', original='gallery/fold.png', raw=None,
   recipe='none: base plate unchanged; cottage overlays registered by art/homestead/plates.py',
   seasons=['engine/spring.webp', 'engine/autumn.webp', 'engine/winter.webp']),
 'yard': dict(views=['homestead'], active='art/homestead/acrylic/yard.webp', original='study/art/yard.png',
   raw='art/homestead/acrylic/paint.png', recipe='bash art/homestead/acrylic/prepare.sh',
   cottage='art/homestead/acrylic/cottage.webp'),
}

# Registry key -> repository path for images the renderer loads outside engine/artwork.mjs
# (engine/renderer.mjs loadPaintings path ladder, read once and recorded here; check.py re-reads it).
EXTRA_PATHS = {
 'fox': 'art/fox/fox.png', 'chickadee': 'art/bird/chickadee.png', 'water': 'art/water/water.png',
 'doe': 'art/doe/doe.png', 'buck': 'art/doe/buck.png', 'forage': 'engine/forage.png',
 'spring': 'engine/spring.webp', 'autumn': 'engine/autumn.webp', 'winter': 'engine/winter.webp',
 'flowers': 'engine/meadow.png', 'coast': 'study/art/coast.png', 'fold': 'gallery/fold.png',
 'sheet': 'study/art/hare.png', 'atlas': 'study/art/atlas.png', 'aged': 'study/art/aged.png',
 'verge': 'study/art/verge.png', 'turn': 'art/grove/turn.png', 'pool': 'art/grove/pool.png',
 'acorn': 'art/grass/acorn.png', 'botany': 'art/grass/botany.png',
}

# --- Annotation item helpers ------------------------------------------------------------------
def P(label, path, space='u800', kind='region', src='', needle=''):
    return dict(shape='poly', label=label, path=path, space=space, kind=kind, src=src, needle=needle)
def R(label, x, y, w, h, space='u800', kind='region', src='', needle=''):
    return dict(shape='rect', label=label, box=[x, y, w, h], space=space, kind=kind, src=src, needle=needle)
def C(label, x, y, r, space='u800', kind='point', src='', needle=''):
    return dict(shape='circle', label=label, at=[x, y, r], space=space, kind=kind, src=src, needle=needle)

PANO_WIN = [[1028,117],[1044,106],[1053,96],[1065,119],[1079,122],[847,199],[865,201],[891,198],
            [917,193],[883,250],[905,254],[1004,194],[1061,199]]
KING_WIN = [[92,214],[127,214],[147,219],[158,182],[186,211],[214,216],[579,114],[591,92],[609,95],
            [633,107],[652,74],[663,58],[674,54],[690,92],[728,102],[710,211],[710,237]]
TOUR_WIN = [[156,216],[174,212],[187,221],[240,210],[514,101],[526,100],[548,112],[584,101],
            [603,87],[616,64],[624,57],[637,45],[652,66],[667,86],[679,62],[693,88],[707,110]]
VM = 'engine/valley-motion.mjs'

def wins(pts, space, plate):
    return [C('lit window', x, y, 5, space, 'window', VM, '[' + str(x) + ',' + str(y) + ']') for x, y in pts]

# Crown (moving leaf) sites, engine/canopy.mjs crownSites, 800x450 survey units.
# Grove crowns (10G.8/10G.9) are canopy.mjs survey units (native / 2.785); 19 + 12 crowns, the two shrubs are excluded.
GROVE_SURVEY = [[454,124,17],[239,124,17],[526,81,17],[583,16,15],[576,66,16],[289,81,17],[426,16,16],[117,16,16],[59,52,16],
                [433,81,17],[504,124,16],[476,16,16],[354,16,16],[526,31,16],[361,81,16],[576,117,15],[325,117,15],[239,74,15],[16,74,12],
                [446,104,17],[512,98,17],[212,98,17],[194,146,17],[542,98,17],[524,56,17],[506,68,17],[548,44,17],[446,146,17],[236,146,17],
                [266,74,17],[290,104,17]]
CROWNS = {
 'grove': GROVE_SURVEY,
 'homestead': [[19,32,24],[56,31,27],[100,19,28],[144,20,29],[185,30,22],[110,53,27],[66,76,24],
               [28,100,22],[86,106,15],[31,136,14],[479,18,25],[524,32,29],[572,25,28],[551,69,26],
               [589,81,20],[532,117,22],[578,131,24],[484,140,15],[212,149,13],[131,147,12]],
 'coast': [[208,166,23],[222,128,23],[253,109,30],[283,104,25],[310,92,27],[335,121,27],[352,151,19],
           [289,140,28],[253,162,22],[299,170,23],[464,161,20],[488,147,26],[530,154,24],[562,168,18],
           [479,181,16],[391,87,15],[149,147,14],[192,209,10],[547,117,12]],
}
def crowns(view):
    needle = str(CROWNS[view][0]).replace(' ', '')[1:-1]
    k = 4 / 3 if view == 'grove' else 1   # survey units -> u800
    return [C('moving crown', round(x * k, 1), round(y * k, 1), round(r * k, 1), 'u800', 'canopy', 'engine/canopy.mjs', needle)
            for x, y, r in CROWNS[view]]

WOODLAND_MASK = [
 'M390 92 Q450 44 516 18 L583 -20 H820 V91 L604 116 L489 162 L415 145 Z',
 'M247 184 L332 107 L410 119 L522 213 L516 236 L446 255 L369 280 L254 273 Z',
 'M557 195 L611 163 L702 134 L821 184 V261 L641 277 L602 240 L601 210 L554 209 Z',
 'M-20 411 L288 349 L461 334 L639 313 L820 271 V470 H-20 Z']

PANO_REGIONS_SRC = 'engine/panorama-water.mjs'
def pano_water():
    """Hand-traced water outlines, read from the application source at import time (pano units)."""
    from pathlib import Path
    text = Path(PANO_REGIONS_SRC).read_text()
    out = []
    for name, x, y, w, h, outline, falls in re.findall(r"\['(\w+)',(\d+),(\d+),(\d+),(\d+),'([^']+)',(true|false)\]", text):
        out.append(P('water: ' + name + (' (+ falls pigment)' if falls == 'true' else ''), outline, 'pano', 'water', PANO_REGIONS_SRC, "['" + name + "'"))
    assert len(out) == 4, len(out)
    return out

# --- Destination definitions ------------------------------------------------------------------
# layers: ordered back to front. role: static | static-repair | state-driven | animated |
# procedural | border | seasonal. key = registry key (resolved to a file by build.py).
DEST = {}

PANO_LAYERS = [
 dict(key='panorama', role='static', note='Master plate. Drawn once per frame region; every other panorama layer is registered to it.'),
 dict(key=None, name='panoramaWater', role='animated', note='Sea, estuary, stream, lake and falls. Derived at load from plate pigment inside hand outlines; no separate art (engine/panorama-water.mjs).'),
 dict(key=None, name='ships and woven boats', role='animated', note='Vessels cut from the plate (sea-motion.mjs, tapestry.mjs wovenBoat) and re-drawn moving over the original moorings.'),
 dict(key='westernSky', role='animated', note='Cloud banks drift as three tiles sampled from the plate sky (kingdom.mjs driftBanks); westernSky supplies margins and reflections.'),
 dict(key=None, name='valley leaves, cloth, mill wheels', role='animated', note='Small masks sampled from the plate and rotated (valley-motion.mjs).'),
 dict(key='hsPanorama', role='state-driven', note='Registered Homestead cottage cut-out 158x109 drawn at native (614,450) of the 2172x724 plate (art/homestead/layers.mjs box [614,450,772,559]).'),
 dict(key='hsWearPanorama', role='state-driven', note='Structural wear cells keyed to fold.cottage component condition.'),
 dict(key='historyArt', role='state-driven', note='Era overlays (history.webp cells) for panorama sites.'),
 dict(key='plume', role='state-driven', note='Chimney smoke sprite, hearth-gated.'),
 dict(key='lights', role='state-driven', note='Window glow sprite, night and occupancy gated.'),
 dict(key='buttercup', role='animated', note='Meadow flower sprite sheet.'),
 dict(key='pink', role='animated', note='Meadow flower sprite sheet.'),
 dict(key=None, name='grass painters', role='procedural', note='paintGrass blades grown from roots; no art file.'),
 dict(key='people', role='state-driven', note='Population atlases: people, guards, migrants, civic, works, household (see shared sprites).'),
 dict(key='fieldAnimals', role='animated', note='Wildlife: field, doe, flight, visiting, wader, horses.'),
 dict(key='coast', role='border', note='Woven cloth master used for the hem border; unframed export omits it.'),
]
DEST['tapestry'] = dict(
 label='Western Realm (Tapestry west window)', plate='panorama', camera='panorama offset 0, span 800 (units), anchor [450,283], zoom 1.28',
 layers=PANO_LAYERS, shared_plate_with=['east', 'overview'],
 classification='Approved - preserve', cls_note='Updated panorama (10G.3E) is a named benchmark candidate. Owner confirmation of which plate the "updated kingdom panorama" means is open (Q1).',
 humans=True, settlement='village (shared realm era)')
DEST['east'] = dict(
 label='Eastern Tapestry (east window)', plate='panorama', camera='panorama offset 550, span 800, anchor [502,110]',
 layers=PANO_LAYERS, shared_plate_with=['tapestry', 'overview'],
 classification='Approved - preserve', cls_note='Same plate as tapestry.', humans=True, settlement='village (shared realm era)')
DEST['overview'] = dict(
 label='Whole Tapestry (overview)', plate='panorama', camera='panorama offset 0, span 1350 (full), scale 0.5926',
 layers=PANO_LAYERS, shared_plate_with=['tapestry', 'east'],
 classification='Approved - preserve', cls_note='Same plate as tapestry.', humans=True, settlement='village (shared realm era)')

DEST['coast'] = dict(
 label='Coast (Layer 2 Homestead / Fold Shore)', plate='fold', camera='anchor [575,237], zoom 1.88, scale 1.28, parent tapestry',
 layers=[
  dict(key='fold', role='static', note='gallery/fold.png: base plate, summer state. Never repainted; also the fallback for every season.'),
  dict(key='spring', role='seasonal', note='Full-plate spring variant, blended only inside the woodland mask (woodland.mjs).'),
  dict(key='autumn', role='seasonal', note='Full-plate autumn variant, same mask.'),
  dict(key='winter', role='seasonal', note='Full-plate winter variant, same mask.'),
  dict(key='hsCoast', role='state-driven', note='Cottage cut-out 682x364 registered on the fold plate. Layer 2 Homestead benchmark art (owner-preferred).'),
  dict(key='hsWearCoast', role='state-driven', note='Cottage wear cells.'),
  dict(key='historyArt', role='state-driven', note='Era overlays at coast sites.'),
  dict(key=None, name='coastMotion water, mill wheel, birds, boats', role='animated', note='Masks sampled from plate (coast-motion.mjs); wheel clip M430 390 H485 V460 L430 450Z in native px.'),
  dict(key='water', role='animated', note='Water atlas 1536x448 cells for coast water patches.'),
  dict(key='westernSky', role='animated', note='driftingClouds.'),
  dict(key=None, name='canopy crowns (living[1])', role='animated', note='crownAtlas samples the plate at survey sites; sites must stay on foliage.'),
  dict(key='botany', role='animated', note='Plant atlas for canopy and ground.'),
  dict(key='plume', role='state-driven', note='Chimney and mill smoke.'),
  dict(key='people', role='state-driven', note='Coast population (budget 2).'),
  dict(key='garland', role='border', note='Botanical garland frame; omitted in clean export.'),
 ], classification='Requires owner review',
 cls_note='Layer 2 Homestead cottage art is a named benchmark (preserve hsCoast, hsWearCoast). The surrounding fold plate and its three seasonal plates have not been acrylic-updated; whether the plate must match the benchmark is an owner decision.',
 humans=True, settlement='shore (Fold Shore)')

DEST['homestead'] = dict(
 label='Forgotten Homestead (Layer 3 yard)', plate='yard', camera='anchor [570,54], scale 2.41, parent coast',
 layers=[
  dict(key='yard', role='static', note='Acrylic yard plate (10G.3B), registered over study/art/yard.png original.'),
  dict(key='hsHomestead', role='state-driven', note='Acrylic cottage cut-out 994x576 drawn at native (422,51); layers.mjs box [422,51,1416,627].'),
  dict(key='hsWearHomestead', role='state-driven', note='Wear atlas 2048x1541: roof tone/moss/open, wall stain/moss/crack/breach, fresh states.'),
  dict(key='historyArt', role='state-driven', note='Homestead era overlays.'),
  dict(key='verge', role='static-repair', note='Foreground verge occluder (RGBA 1672x941): drawn after sprites so animals pass behind it. Must be re-derived if the plate foreground changes.'),
  dict(key='household', role='state-driven', note='Household and works sprite atlas 2560x1345 (see sprite queue).'),
  dict(key='fieldAnimals', role='animated', note='Rabbit, fox, hare, gate stamps.'),
  dict(key='chickadee', role='animated', note='Songbird.'),
  dict(key='doe', role='animated', note='Doe and companion.'),
  dict(key=None, name='ground painter, canopy crowns, grass', role='animated', note='ground.mjs cuts moss and brush from the yard plate by native rectangles; canopy crowns sampled from plate.'),
  dict(key='plume', role='state-driven', note='Chimney smoke, windows by hearth.'),
  dict(key='garland', role='border', note='Frame; omitted in clean export.'),
 ], classification='Requires owner review',
 cls_note='Owner states Layer 3 Homestead is not an approved benchmark. Yard plate and acrylic cottage are candidates for repaint to Layer 2 quality, constrained by the registered cottage footprint.',
 humans=True, settlement='fold')

DEST['grove'] = dict(
 label='Ancient Grove', plate='hollow', camera='fixed 1671x941 contain-fit; no parallax; parent coast',
 layers=[
  dict(key='hollow', role='static', note='Registered acrylic composite (original hollow.png + acrylic paint inside a feathered mask).'),
  dict(key='botany', role='animated', note='Four rotating specimens (fern, twig, seedling, brackets) cut from a 1254x1254 atlas, drawn over the plate at fixed attachments.'),
  dict(key=None, name='woodlandWater, understory, shedding leaves', role='animated', note='Stream runs, pool glints and two leaf silhouettes painted over plate; repaired inside leaf silhouettes (woodwater.mjs).'),
  dict(key='visitors', role='animated', note='Squirrel, tit and red fox visitors, clipped to slots.'),
  dict(key='turn', role='animated', note='Squirrel turn pose.'),
  dict(key='pool', role='animated', note='Doe, butterfly, frog, dragonfly poses referenced to hollow.png.'),
  dict(key='frog', role='animated', note='Bullfrog strip.'),
  dict(key='dragonfly', role='animated', note='Dragonfly.'),
  dict(key='owl', role='animated', note='Great horned owl strip, dusk only.'),
  dict(key='acorn', role='animated', note='Acorn prop.'),
  dict(key='chickadee', role='animated', note='Chickadee at the hollow nest route.'),
  dict(key=None, name='canopy crowns (living[3])', role='animated', note='Moving leaf crowns sampled from the plate at 21 survey sites.'),
  dict(key='groveFrame', role='border', note='Embroidered frame; omitted in clean export.'),
 ], classification='Repaint required',
 cls_note='Owner states the Grove needs stronger visible acrylic artistry. Original master is hash-locked; the registered plate is a masked composite, so a full repaint replaces the composite while the original stays as rollback.',
 humans=False, settlement=None)

DEST['ancientSpring'] = dict(
 label='Ancient Spring', plate='ancientSpring', camera='water view, anchor [400,192.5], scale 4.6, parent grove, entry [580,306]',
 layers=[
  dict(key='ancientSpring', role='static', note='Registered acrylic composite over art/depths/ancientSpring.webp.'),
  dict(key='springTrim', role='border', note='Rail trim RGBA 1674x939, tone-matched in code; omitted in clean export.'),
  dict(key='pondApproach', role='static', note='Above-water approach plate (1672x941) used during the Grove descent (underwater.mjs surfacePassage).'),
  dict(key='springLilies', role='animated', note='Lily cluster sprite 182x44.'),
  dict(key='springPads', role='animated', note='Pad sprite 222x48.'),
  dict(key='springLily', role='animated', note='Single lily 172x44.'),
  dict(key='springReeds', role='animated', note='Reed sprite 165x175.'),
  dict(key='springRushes', role='animated', note='Rush sprite 173x202.'),
  dict(key='dace', role='animated', note='Dace strip 1344x56, twelve phases.'),
  dict(key='visiting', role='animated', note='Trout and small visitors (board strips).'),
  dict(key='water', role='animated', note='Water atlas cells for surface marks.'),
  dict(key='caustic', role='animated', note='Caustic overlay 48x66.'),
  dict(key='pool', role='animated', note='Shore wildlife borrowed from the Grove pool sheet through clipped shore windows.'),
 ], classification='Requires owner review',
 cls_note='Updated in 10G.3E with the Grove. Likely to inherit the Grove verdict; confirm. Treat the Grove-to-Spring dive as one coordinated pair.',
 humans=False, settlement=None)

DEST['sunkenSanctuary'] = dict(
 label='Sunken Sanctuary', plate='sunkenSanctuary', camera='water view, anchor [355,160], scale 3.1, parent coast, entry [167,246]',
 layers=[
  dict(key='sunkenSanctuary', role='static', note='Underwater plate; the 6C prepared version. Pre-6C original is retained.'),
  dict(key='reefTrim', role='border', note='Rail trim; omitted in clean export.'),
  dict(key='shorelineApproach', role='static', note='Above-water shoreline plate (1672x941) shown at the start of the Coast descent.'),
  dict(key='surfApproach', role='static', note='Just-under-surface plate (1675x939) crossed during the descent.'),
  dict(key='kelpTip', role='animated', note='Kelp sprite 159x215.'),
  dict(key='kelpLeaf', role='animated', note='Kelp leaf 163x138.'),
  dict(key='reefGrass', role='animated', note='Grass 167x161.'),
  dict(key='reefFan', role='animated', note='Fan coral 189x135.'),
  dict(key='anemone', role='animated', note='Anemone 119x98.'),
  dict(key='archAlgae', role='animated', note='Arch algae 67x75.'),
  dict(key='shoal', role='animated', note='Shoal strip 576x28.'),
  dict(key='reefFish', role='animated', note='Reef fish 512x49.'),
  dict(key='speckle', role='animated', note='Speckled fish 540x46.'),
  dict(key='octopus', role='animated', note='Octopus 560x57.'),
  dict(key='shoreCrab', role='animated', note='Crab 390x51.'),
  dict(key='turtle', role='animated', note='Turtle 1408x100.'),
  dict(key='ray', role='animated', note='Ray 1408x74.'),
  dict(key='jelly', role='animated', note='Jelly 900x100.'),
  dict(key='seahorse', role='animated', note='Seahorse 352x62.'),
  dict(key='dolphin', role='animated', note='Dolphin 288x56, and shark/whale board strips in visiting.webp.'),
  dict(key='caustic', role='animated', note='Caustic overlay.'),
  dict(key='water', role='animated', note='Water atlas.'),
 ], classification='Requires additional technical investigation',
 cls_note='Never acrylic-updated, so the largest style gap, but there is no owner statement about it and no "originals" master other than the pre-6C file. Confirm scope before including in a batch.',
 humans=False, settlement=None)

DEST['kingdom'] = dict(
 label='Forgotten Kingdom', plate='kingdom', camera='anchor [687,83], scale 1.4, crop [64,18,672], parent east',
 layers=[
  dict(key='kingdom', role='static', note='Registered acrylic composite over Golden Valley Kingdom Panorama.png.'),
  dict(key='meadowRepair', role='static-repair', note='Meadow-repair.png (1254x1254): patch restoring meadow after the original figures were removed. Registered to the original plate.'),
  dict(key='villageAir', role='static-repair', note='278x82 patch drawn at native (214,316) over the village.'),
  dict(key='waderBank', role='static-repair', note='88x94 patch drawn at native (1386,698), wader bank.'),
  dict(key=None, name='river reflections, falls, mill wheel', role='animated', note='riverMask and ripples (kingdom.mjs), falls channels (water.mjs), wheel clip (valley-motion.mjs).'),
  dict(key='standards', role='animated', note='Flag animation sheets 1774x887 -> flagStrip: red, blue, lion standards.'),
  dict(key='drapes', role='animated', note='Curtain-wall drape strip 887x41.'),
  dict(key='buttercup', role='animated', note='Flower sheet.'),
  dict(key='pink', role='animated', note='Flower sheet.'),
  dict(key='lights', role='state-driven', note='Window glow.'),
  dict(key='plume', role='state-driven', note='Smoke.'),
  dict(key='historyArt', role='state-driven', note='Era overlays.'),
  dict(key='wader', role='animated', note='Heron strip 1800x160.'),
  dict(key='people', role='state-driven', note='Kingdom population (budget 12), guards, civic, works.'),
  dict(key='royalFrame', role='border', note='Frame; omitted in clean export.'),
 ], classification='Approved - preserve',
 cls_note='Updated kingdom plate is a named benchmark candidate (confirm identity, Q1). Preserve repairs and masks; they were registered to this plate in 10G.3E.',
 humans=True, settlement='village (realm authority)')

DEST['tournament'] = dict(
 label='Tournament Grounds', plate='tournament', camera='anchor [617,76], scale 2.4, parent kingdom',
 layers=[
  dict(key='tournament', role='static', note='Registered acrylic composite over Sunlit Medieval Tournament Valley.png.'),
  dict(key='standards', role='animated', note='Banner sheets.'),
  dict(key='bay', role='animated', note='Horse sheet, bay.'),
  dict(key='chestnut', role='animated', note='Horse sheet, chestnut.'),
  dict(key='palomino', role='animated', note='Horse sheet, palomino.'),
  dict(key='people', role='state-driven', note='Spectators, riders (rider scale 1.4 in scale.mjs), heralds.'),
  dict(key='guards', role='state-driven', note='Guards and attendants.'),
  dict(key='civic', role='state-driven', note='Civic figures.'),
  dict(key='lights', role='state-driven', note='Window glow.'),
  dict(key='historyArt', role='state-driven', note='Era overlays including the gate opening.'),
  dict(key='royalFrame', role='border', note='Frame; omitted in clean export.'),
 ], classification='Requires owner review',
 cls_note='Updated in 10G.3E; 10G.3E records unresolved contrast concerns near the old bridge in the kingdom plate and excluded tent visitors and smoke from this plate. VIS-001 scale defect is independent of artwork.',
 humans=True, settlement='keep')

# --- Annotation sets -------------------------------------------------------------------------
LM, AN = {}, {}      # landmarks / animation+occlusion annotations per plate key
# Shared panorama plate (pano450 / native724 / u800 when a view coordinate)
LM['panorama'] = [
 C('Fold cottage chimney (hearthAnchors)', 725, 453, 40, 'native', 'landmark', 'engine/hearth.mjs', 'chimney:[725,453,22]'),
 P('Fold mill roof cut', 'M367 360L380 348 385 349 381 358 375 362 367 362Z', 'native', 'landmark', 'engine/homestead-art.mjs', "['mill',-10,0,"),
 P('Fold cottage roof cuts', 'M703 481L709 480 702 498 692 501Z M663 507L666 502 670 502 667 507Z', 'native', 'landmark', 'engine/homestead-art.mjs', "['cottage',25,-3,"),
 C('Grove ridge: tapestry survey point', 584, 104, 22, 'pano', 'landmark', 'engine/navigation.mjs', 'tapestry:[584,104,2.08]'),
 C('Keep: east window anchor (550+502,110)', 1052, 110, 26, 'pano', 'landmark', 'engine/destinations.mjs', "anchor:[502,110]"),
 C('Fold anchor: tapestry window [450,283]', 450, 283, 18, 'pano', 'landmark', 'engine/destinations.mjs', 'anchor:[450,283]'),
 C('Standing stones (visual, not registered in code)', 677, 143, 14, 'pano', 'landmark-visual'),
] + wins(PANO_WIN, 'pano', 'panorama') + [
 C('hearth ' + str(i + 1), x, y, 18, 'native', 'landmark', VM, '[' + str(x) + ',' + str(y) + ',') for i, (x, y, w, n) in enumerate([[1416,280,68,1],[1355,297,31,2],[1496,402,46,3]])]

AN['panorama'] = pano_water() + [
 R('cloud bank 1', 12, 0, 379, 82, 'pano', 'cloud', 'engine/kingdom.mjs', 'const banks=[[12,0,379,82]'),
 R('cloud bank 2', 389, 0, 151, 35, 'pano', 'cloud', 'engine/kingdom.mjs', '[389,0,151,35]'),
 R('cloud bank 3', 804, 0, 515, 24, 'pano', 'cloud', 'engine/kingdom.mjs', '[804,0,515,24]'),
] + [C('leaf sample', x, y, r, 'pano', 'canopy', VM, '[' + str(x) + ',' + str(y) + ',' + str(r) + ']') for x, y, r in
     [[327,277,15],[345,255,16],[365,267,17],[392,275,13],[480,283,16],[503,264,18],[528,251,16],[553,272,18],[571,283,13],[745,74,14],[1216,347,16]]] + [
 P('old-trail cover (smoke cleanup)', 'M1390 241Q1379 226 1393 217L1392 211Q1395 201 1410 205L1413 218L1399 223L1400 235L1412 243L1403 249Z', 'native', 'occlusion', VM, 'M1390 241Q1379 226'),
]

LM['kingdom'] = [
 R('Visible window in production (crop [64,18,672])', 64, 18, 672, 378, 'u800', 'viewport', 'engine/destinations.mjs', 'crop:[64,18,672]'),
 C('Keep (east->kingdom anchor [687,83])', 687, 83, 30, 'u800', 'landmark', 'engine/destinations.mjs', 'anchor:[687,83]'),
 P('Mill wheel', 'M1410 598L1419 540L1434 540Q1427 525 1444 524Q1459 513 1461 539L1467 541L1470 590L1484 590L1490 565L1508 563V603H1410Z', 'native', 'landmark', VM, 'M1410 598L1419 540'),
 R('Village air patch (villageAir 278x82)', 214, 316, 278, 82, 'native', 'repair', 'engine/kingdom.mjs', 'c.drawImage(art.villageAir,214,316)'),
 R('Wader bank patch (waderBank 88x94)', 1386, 698, 88, 94, 'native', 'repair', 'engine/kingdom.mjs', 'c.drawImage(art.waderBank,1386,698)'),
] + wins(KING_WIN, 'u800', 'kingdom')
AN['kingdom'] = [
 P('river mask (reflections and ripples)', 'M300 110H341V164H300Z M665 136H692V174H665Z M163 243L234 234L220 260L206 269L249 285L312 290L350 305L435 300V289H461V302H478V289H496V315H529V290H554V315H584V292H607L600 309L556 320', 'u800', 'water', 'engine/kingdom.mjs', 'const riverMask=new Path2D'),
 P('falls curtains', 'M639 256L646 257L653 329H636Z M678 259L694 261L700 328L673 332Z M1405 316L1410 313L1411 352H1404Z M1416 308L1430 304L1424 355H1413Z M375 529H396L398 553H368Z M411 530L448 526L443 554', 'native', 'water', 'engine/water.mjs', 'const channels='),
 R('wheel clip + paddles', 1410, 524, 98, 79, 'native', 'animation', VM, 'M1410 598L1419 540'),
 R('smoke cover patch a', 184, 362, 29, 26, 'u800', 'occlusion', VM, '[184,362,29,26'),
 R('smoke cover patch b', 208, 377, 29, 18, 'u800', 'occlusion', VM, '[208,377,29,18'),
] + [C('hearth ' + str(i + 1), x, y, 20, 'native', 'animation', VM, '[' + str(x) + ',' + str(y) + ',') for i, (x, y) in enumerate([(194,388),(213,395),(1563,314)])]

LM['tournament'] = [C('Keep landmark: tournament anchor [617,76]', 617, 76, 30, 'u800', 'landmark', 'engine/destinations.mjs', 'anchor:[617,76]')] + wins(TOUR_WIN, 'u800', 'tournament')
AN['tournament'] = [R('cloth tile ' + str(i + 1), x, y, w, h, 'u800', 'animation', VM, '[' + str(x) + ',' + str(y) + ',' + str(w) + ',' + str(h) + ']')
                    for i, (x, y, w, h) in enumerate([[572,102,4,24],[84,257,6,30],[106,256,5,31],[127,260,9,9],[359,252,12,6],[543,259,10,12],[579,255,8,11],[629,266,6,13]])] + [
 C('leaf sample', 427, 195, 14, 'u800', 'canopy', VM, '[427,195,21,12]'),
 R('smoke cover patch', 411, 353, 42, 34, 'u800', 'occlusion', VM, 'tournament:['),
] + [C('hearth ' + str(i + 1), x, y, 20, 'native', 'animation', VM, '[' + str(x) + ',' + str(y) + ',') for i, (x, y) in enumerate([(417,389),(233,384),(376,387)])]

LM['hollow'] = [
 # 10G.8/10G.9: re-registered to the owner-approved Grove repaint (art/acrylic/hollow.webp). Geometry record: 10G8_GROVE_INTEGRATION.md.
 C('Hollow oak knot / nest slot centre', 425, 210, 30, 'native', 'landmark', 'art/grove/layers.mjs', "nest:'M402 188"),
 C('Twig attachment (impasto oak spray)', 938, 94, 22, 'native', 'landmark', 'art/grove/layers.mjs', 'twig:[1,23,35,938,94'),
 C('Seedling attachment', 592, 772, 22, 'native', 'landmark', 'art/grove/layers.mjs', 'seedling:[2,315,552,592,772'),
 C('Bracket fungi attachment (fallen log)', 1400, 395, 22, 'native', 'landmark', 'art/grove/layers.mjs', 'brackets:[3,315,290,1400,395'),
 C('Owl perch root (700,680)', 700, 680, 24, 'native', 'landmark', 'art/grove/owl.mjs', 'const rootX=700,rootY=680'),
 C('Waterfall foot / pond ripple origin', 1215, 614, 18, 'native', 'landmark', 'art/grove/layers.mjs', 'ellipse(1215,614'),
 C('Dive entry point to Ancient Spring [580,306] (Grove-view coordinates)', 580 * 1671 / 800, 306 * 941 / 450, 30, 'native', 'transition', 'engine/underwater.mjs', 'entry:[580,306]'),
]
AN['hollow'] = [
 P('waterfall curtains (current dashes)', 'M1148 490L1150 584M1176 488L1182 592M1205 482L1212 595M1228 484L1236 596M1268 490L1272 584', 'native', 'water', 'art/grove/layers.mjs', "stream:'M1148 490"),
 P('pool', 'M665 600L870 594L1100 604L1310 606L1470 612L1560 632L1671 652V740L1560 754L1490 766L1380 760L1290 764L1200 772L1130 748L1100 738L1030 738L1000 752L950 745L920 727L800 703L670 683Z', 'native', 'water', 'art/grove/layers.mjs', "pool:'M665 600"),
 P('slot: deer (meadow behind the bank)', 'M870 368H1120L1105 425L1080 442L1040 446L990 446L930 446L880 436Z', 'native', 'slot', 'art/grove/layers.mjs', "deer:'M870 368"),
 P('slot: nest', 'M402 188L440 184Q462 206 446 230L412 234L400 212Z', 'native', 'slot', 'art/grove/layers.mjs', "nest:'M402 188"),
 P('slot: squirrel (limb and root)', 'M470 20H900V130L470 170ZM370 520H770L850 740L370 700Z', 'native', 'slot', 'art/grove/layers.mjs', "squirrel:'M470 20"),
 P('slot: owl', 'M520 100H1671V700H640L585 650L540 590L515 500L505 400L510 300L525 200Z', 'native', 'slot', 'art/grove/layers.mjs', "owl:'M520 100"),
 P('slot: frog (damp margin)', 'M790 600H1210V740L960 748L930 752L790 735Z', 'native', 'slot', 'art/grove/layers.mjs', "frog:'M790 600"),
 P('slot: butterfly (bank)', 'M420 600H800V860H420Z', 'native', 'slot', 'art/grove/layers.mjs', "butterfly:'M420 600"),
 P('slot: dragonfly (open water)', 'M650 500H1671V760H960L900 730L800 705L650 690Z', 'native', 'slot', 'art/grove/layers.mjs', "dragonfly:'M650 500"),
 P('chickadee approach (u800 limb)', 'M180 279L335 320L345 345L184 312Z', 'u800', 'slot', 'engine/small-visits.mjs', "grove:new Path2D('M180 279"),
] + crowns('grove')

VIEWPORT_WATER = (400 - 400 / 1.16, 225 - 225 / 1.16, 800 / 1.16, 450 / 1.16)
LM['ancientSpring'] = [
 R('Visible window in production (plate scaled 1.16 about centre; outer rail band hidden)', *VIEWPORT_WATER, 'u800', 'viewport', 'engine/underwater.mjs', 'const scale=1.16-.022*remaining'),
 C('Camera anchor [400,192.5]', 400, 192.52, 14, 'u800', 'landmark', 'engine/underwater.mjs', 'anchor:[400,225+(surface-225)*1.16]'),
 R('Surface line y=197', 0, 195, 800, 4, 'u800', 'shoreline', 'engine/spring-survey.mjs', 'surface:197'),
]
AN['ancientSpring'] = [
 P('open water: dace lane', 'M277 245L247 271L263 287L259 308L405 314L449 272L466 236Z', 'u800', 'slot', 'engine/spring-survey.mjs', "openWater:'M277 245"),
 P('open water: trout lane', 'M283 236L249 271L267 293L264 312L415 312L441 280L474 231Z', 'u800', 'slot', 'engine/spring-survey.mjs', "openWater:'M283 236"),
 P('open water: small visitors a', 'M173 208L267 209L227 249L155 243Z', 'u800', 'slot', 'engine/spring-survey.mjs', "openWater:'M173 208"),
 P('open water: small visitors b', 'M367 292H457V373L373 369Z', 'u800', 'slot', 'engine/spring-survey.mjs', "openWater:'M367 292H457V373"),
 P('open water: bed visitor c', 'M365 325H452V387H365Z', 'u800', 'slot', 'engine/spring-survey.mjs', "openWater:'M365 325H452V387"),
 P('open water: bed visitor d', 'M393 376H426V408H393Z', 'u800', 'slot', 'engine/spring-survey.mjs', "openWater:'M393 376H426V408"),
 P('shore window: deer (Grove sprite)', 'M500 65H549V96H500Z', 'u800', 'slot', 'engine/spring-survey.mjs', "'deer',200,-47"),
 P('shore window: frog (Grove sprite)', 'M128 96H226V150L211 145L190 146L166 151L128 148Z', 'u800', 'slot', 'engine/spring-survey.mjs', "'frog',-84,-76.4"),
 P('shore window: dragonfly (Grove sprite)', 'M122 38H445V151H122Z', 'u800', 'slot', 'engine/spring-survey.mjs', "'dragonfly',-107,-105.2"),
 P('shore window: butterfly (Grove sprite)', 'M235 30H340V103H235Z', 'u800', 'slot', 'engine/spring-survey.mjs', "'butterfly',120,-137"),
 P('glint zone 1', 'M243 332L296 319L321 344L317 361L269 355Z', 'u800', 'water', 'engine/spring-survey.mjs', "['M243 332L296 319"),
 P('glint zone 2', 'M382 366L486 348L557 363L515 393L395 402Z', 'u800', 'water', 'engine/spring-survey.mjs', "['M382 366L486 348"),
 P('glint zone 3', 'M561 289Q607 305 656 290L623 315L564 311Z', 'u800', 'water', 'engine/spring-survey.mjs', "['M561 289Q607 305"),
 R('lily pads: springLilies', 44, 163, 87, 21, 'u800', 'animation', 'engine/spring-survey.mjs', "['springLilies',44,163"),
 R('lily pads: springPads', 226, 153, 106, 23, 'u800', 'animation', 'engine/spring-survey.mjs', "['springPads',226,153"),
 R('lily pads: springLily', 685, 166, 82, 21, 'u800', 'animation', 'engine/spring-survey.mjs', "['springLily',685,166"),
 R('reeds', 354, 381, 79, 84, 'u800', 'animation', 'engine/spring-survey.mjs', "['springReeds',354,381"),
 R('rushes', 664, 397, 83, 97, 'u800', 'animation', 'engine/spring-survey.mjs', "['springRushes',664,397"),
]

LM['sunkenSanctuary'] = [
 R('Visible window in production (plate scaled 1.16 about centre; outer rail band hidden)', *VIEWPORT_WATER, 'u800', 'viewport', 'engine/underwater.mjs', 'const scale=1.16-.022*remaining'),
 C('Camera anchor [355,160]', 355, 160, 14, 'u800', 'landmark', 'engine/sanctuary.mjs', 'anchor:[355,160]'),
 R('Surface line y=28', 0, 26, 800, 4, 'u800', 'shoreline', 'engine/sanctuary.mjs', 'surface:28'),
]
AN['sunkenSanctuary'] = [
 P('channel (dolphin, ray, jelly)', 'M163 46H680L653 103L694 179L656 207L621 264L566 318H259L242 285L177 252L155 168Z', 'u800', 'slot', 'engine/sanctuary.mjs', "const channel='M163 46H680"),
 P('ruins (shoal)', 'M171 64H640L631 106L560 119L547 185L501 210L498 145L471 152L468 218L415 256L184 226Z M487 172L494 167L493 211L484 215Z M596 178Q604 109 633 153L633 177Z', 'u800', 'slot', 'engine/sanctuary.mjs', "const ruins='M171 64H640"),
 P('reef (reef fish, speckle)', 'M185 189L418 179L411 243L532 217L632 199L634 270L587 298L515 322L363 333L288 298L188 267Z', 'u800', 'slot', 'engine/sanctuary.mjs', "const reef='M185 189L418"),
 P('distant water (shark, whale)', 'M184 57H633L579 103L559 149H454L393 176L217 144Z', 'u800', 'slot', 'engine/sanctuary.mjs', "const distant='M184 57H633"),
 P('octopus den', 'M378 262H503L517 305L482 328H396Z', 'u800', 'slot', 'engine/sanctuary.mjs', "'M378 262H503L517 305"),
 P('crab flat', 'M427 336H549L565 371L554 389H442Z', 'u800', 'slot', 'engine/sanctuary.mjs', "'M427 336H549L565 371"),
 P('seahorse bed', 'M548 308L589 283L624 299L641 332L611 354L557 343Z', 'u800', 'slot', 'engine/sanctuary.mjs', "'M548 308L589 283"),
 P('glint zone 1', 'M255 246L381 230L393 262L300 280Z', 'u800', 'water', 'engine/sanctuary.mjs', "['M255 246L381 230"),
 P('glint zone 2', 'M368 307L509 278L525 318L431 331Z', 'u800', 'water', 'engine/sanctuary.mjs', "['M368 307L509 278"),
 P('glint zone 3', 'M392 375L565 331L547 394L437 400Z', 'u800', 'water', 'engine/sanctuary.mjs', "['M392 375L565 331"),
 P('glint zone 4', 'M526 208L573 155L582 201L559 218Z', 'u800', 'water', 'engine/sanctuary.mjs', "['M526 208L573 155"),
 R('kelp tip', 450, 209, 76, 103, 'u800', 'animation', 'engine/sanctuary.mjs', "['kelpTip',450,209"),
 R('kelp leaf', 201, 103, 78, 66, 'u800', 'animation', 'engine/sanctuary.mjs', "['kelpLeaf',201,103"),
 R('reef grass', 592, 389, 80, 77, 'u800', 'animation', 'engine/sanctuary.mjs', "['reefGrass',592,389"),
 R('reef fan', 212, 397, 90, 65, 'u800', 'animation', 'engine/sanctuary.mjs', "['reefFan',212,397"),
 R('anemone', 698, 328, 57, 47, 'u800', 'animation', 'engine/sanctuary.mjs', "['anemone',698,328"),
 R('arch algae', 535, 240, 32, 36, 'u800', 'animation', 'engine/sanctuary.mjs', "['archAlgae',535,240"),
]

LM['fold'] = [
 C('Fold cottage chimney (coast native [1201,458])', 1201, 458, 60, 'native', 'landmark', 'engine/hearth.mjs', 'chimney:[1201,458,105]'),
 C('Mill windows', 405, 411, 26, 'native', 'landmark', 'engine/hearth.mjs', 'mill:{windows:[[393.5,410'),
 C('Grove ridge: coast survey point [551,98] u800', 551, 98, 20, 'u800', 'landmark', 'engine/navigation.mjs', 'coast:[551,98,1.87]'),
 C('Coast camera anchor [575,237]', 575, 237, 20, 'u800', 'landmark', 'engine/destinations.mjs', 'anchor:[575,237]'),
 C('Dive entry point to Sunken Sanctuary [167,246] (Coast-view coordinates)', 167, 246, 24, 'u800', 'transition', 'engine/sanctuary.mjs', 'entry:[167,246]'),
 P('Cottage roof cut a', 'M1090 597L1123 543 1144 540 1151 554 1120 592Z', 'native', 'landmark', 'engine/homestead-art.mjs', "['cottage',44,16,"),
]
AN['fold'] = [P('seasonal blend mask ' + str(i + 1), p, 'u800', 'seasonal', 'engine/woodland.mjs', p[:12]) for i, p in enumerate(WOODLAND_MASK)] + [
 P('mill wheel clip', 'M430 390 H485 V460 L430 450Z', 'native', 'animation', 'engine/coast-motion.mjs', 'M430 390 H485 V460 L430 450Z'),
 P('paddles', 'M424 447 Q422 414 447 405 Q432 422 437 453Z', 'native', 'animation', 'engine/coast-motion.mjs', 'M424 447 Q422 414'),
 P('bird / mirror holes', 'M72 728 Q78 704 92 695 L100 693 Q102 690 98 682 Q97 670 109 674 L122 682 L106 682 Q111 696 103 705 L96 718 L95 733 H92 L92 720 H91 L89 732 H86 L88 720Z', 'native', 'occlusion', 'engine/coast-motion.mjs', 'const birdHole=path'),
 P('woodland-water patch (headland)', 'M-40 -40 H970 L862 88 L699 97 L536 120 L310 147 L-40 176Z', 'native', 'animation', 'engine/coast-motion.mjs', 'M-40 -40 H970 L862 88'),
 P('roots (chickadee ground)', 'M82 299L133 293L126 313L87 318Z', 'u800', 'slot', 'engine/small-visits.mjs', "coast:new Path2D('M82 299"),
] + crowns('coast')

LM['yard'] = [
 C('Fold cottage chimney (yard u800 [570,45])', 570, 45, 28, 'u800', 'landmark', 'engine/hearth.mjs', 'chimney:[570,45,34]'),
 R('Cottage cut-out box', 422, 51, 994, 576, 'native', 'landmark', 'art/homestead/layers.mjs', '"box":[422,51,1416,627]'),
 C('Lane/gate anchor [570,54]', 570, 54, 18, 'u800', 'landmark', 'engine/destinations.mjs', 'anchor:[570,54]'),
]
AN['yard'] = [
 R('wear atlas placement (roof)', 591, 158, 558, 209, 'native', 'wear', 'art/homestead/layers.mjs', '"at":[591,158]'),
 R('wear atlas placement (wall F)', 588, 340, 534, 232, 'native', 'wear', 'art/homestead/layers.mjs', '"at":[588,340]'),
 R('wear atlas placement (wall G)', 1113, 158, 255, 329, 'native', 'wear', 'art/homestead/layers.mjs', '"at":[1113,158]'),
 P('chickadee roots', 'M60 263L98 263L185 300L166 317L78 303Z', 'u800', 'slot', 'engine/small-visits.mjs', "homestead:new Path2D('M60 263"),
 R('ground cut: moss/brush A', 764, 362, 65, 118, 'native', 'occlusion', 'engine/ground.mjs', 'cut(yard,764,362,65,118'),
 R('ground cut: moss/brush B', 925, 350, 60, 138, 'native', 'occlusion', 'engine/ground.mjs', 'cut(yard,925,350,60,138'),
 R('ground cut: moss patch', 782, 353, 46, 55, 'native', 'occlusion', 'engine/ground.mjs', 'cut(yard,782,353,46,55'),
] + crowns('homestead')

# Which annotation key serves which destination.
ANN_KEY = {'tapestry': 'panorama', 'east': 'panorama', 'overview': 'panorama', 'coast': 'fold',
           'homestead': 'yard', 'grove': 'hollow', 'ancientSpring': 'ancientSpring', 'sunkenSanctuary': 'sunkenSanctuary',
           'kingdom': 'kingdom', 'tournament': 'tournament'}
# Camera windows on the panorama plate (pano units)
CAMERAS = {'tapestry': (0, 800), 'east': (550, 800), 'overview': (0, 1350)}
