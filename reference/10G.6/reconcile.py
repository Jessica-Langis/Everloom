#!/usr/bin/env python3
"""10G.6 reconciliation: the 10G.5 manifest checked against every source that already exists. Writes
10G6_ARTWORK_RECONCILIATION.json / .md and 10G6_VISUAL_CATALOG.md.  python3 reference/10G.6/reconcile.py"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
M5 = json.loads((ROOT / '10G5_ARTWORK_MANIFEST.json').read_text())
R6 = json.loads((ROOT / 'reference/10G.6/registry.json').read_text())['materials']
prep = sum(m['status'] == 'prepared' for m in R6)

# 10G.5 manifest id -> what the existing sources actually provide
REC = {
 'G5-VG-01': ('COVERED', 'Oak canopy clusters and hanging branches', 'owner sheet "Impasto Oak Branches and Leaves Asset Sheet" (12 items, real alpha): summer x6, early autumn, autumn x2, winter bare twig, spring buds and catkins. acr10g6.oak.*', 'Placed in the seasonal Homestead foreground. Not composited into plates (see Grove/Coast decision).'),
 'G5-VG-02': ('COVERED', 'Leaf litter, acorns, humus', 'owner sheet "Woodland Floor Material Clusters": oak litter dry and wet, humus, moss strips, moss and rocks, litter on moss. acr10g6.floor.* (haze alpha: 4 usable as feathered patches, 2 held back)', 'Patch edges read as rectangles in the foreground test, so they are not placed. Kept as feathered texture patches for later floor work.'),
 'G5-VG-03': ('PARTIAL', 'Curved bark, branch joints, roots', 'owner sheet "Oak Bark and Root Study Sheet": 4 limbs (olive backdrop survives between foliage: held back), root flare, 2 root fields, bark plate (usable as interior patches)', 'Limb pieces need a hand matte or an alpha-transparent regeneration of that one sheet. Not blocking.'),
 'G5-LT-01': ('COVERED', 'Dappled sunlight and light shafts', 'owner sheet "Woodland Dappled Light Elements" (8 items, real alpha, painted light on moss, litter and stones, two shaft panels). acr10g6.light.*', 'Prepared, not placed: they are scene fragments with leaves and ground, not light-only overlays. Using them needs a masked region test (Grove stage).'),
 'G5-LT-02': ('COVERED', 'Forest water and reflections', 'owner sheet "Forest Water Elements Sprite Sheet" (8 items: stream, cascade, reflecting pond, shallows, lily pond, reeds and iris, rapids, waterfall). acr10g6.water.*', 'Stills only: material source for reflections, not animation (see water row).'),
 'G5-VG-04': ('COVERED', 'Reeds, aquatic vegetation, lily pads', 'water sheet items reeds-iris-rock and lilypad-pond (10G.6) plus the shipped Ancient Spring depth sprites springReeds, springRushes, springLily, springLilies, springPads', 'Spring already animates its own reeds and lily pads; Homestead pond-edge reeds stay as painted (pond geometry protected).'),
 'G5-VG-05': ('GAP', 'Agricultural textures (crop rows, stubble, furrows, hay)', 'no owner sheet; the dirt and path textures in 10G.4B are soil, not crops', 'Panorama and Kingdom fields are already painted in the benchmark plates (KEEP). Gap only matters if those fields are repainted.'),
 'G5-SE-01': ('DONE (Homestead)', 'Seasonal foreground and Coast seasons', '10G.6: art/homestead/acrylic/verge-{spring,autumn,winter}.webp from library and oak sheets; Coast already has spring, autumn, winter plates (engine/{spring,autumn,winter}.webp)', 'Homestead foreground now follows the Coast season clock. The yard plate itself stays one season (no seasonal yard paintings exist).'),
 'G5-SN-01': ('GAP', 'Snow, frost and ice paint materials', 'procedural snow/frost overlay exists (engine/traces.mjs, uses the verge alpha as a mask); reference/10G.3B/snow.jpg is a reference photograph; no painted snow sheet in any zip', 'Real gap, but not a blocker: the procedural cover works. A painted snow-cap set would improve roofs and walls.'),
 'G5-WA-01': ('BLOCKED', 'Forest water animation atlas', 'only stills exist (10G.6 forest water, 10G.4B water sheets). The working atlas art/water/water.png is retained.', 'Needs 7 rows of 96x64 frame sequences; record in remaining gaps.'),
 'G5-AT-01': ('PARTIAL', 'Atmosphere supplement', '10G.4D integrated 12 impasto clouds (art/atmosphere/clouds.webp). The "Palette-Knife Cloud Sprite Sheet_2" zip is byte-identical to the sheets already in 10G.4B.', 'Warm sunrise/sunset cloud tints are handled by the engine lighting; dedicated storm, fog and cirrus sprites remain a gap.'),
 'G5-CV-01': ('PARTIAL', 'Structural deterioration and rubble', 'wear atlases (cracks, breaches, moss, ivy) plus mossy rocks in the new floor sheet (moss-rocks) and 10G.4B masonry', 'Loose rubble piles and collapsed wall sections do not exist. Low priority.'),
 'G5-CV-02': ('RETAINED', 'Weathered fabric and banners', 'Forgotten Kingdom Flag Animation Sheets.png and art/medieval/folds.png', 'Existing flags animate; faded and torn variants are optional.'),
 'G5-UW-01': ('COVERED', 'Underwater materials', 'shipped depth sprites: kelpLeaf, kelpTip, reefGrass, reefFan, anemone, caustic, archAlgae, jelly, shoal, ray and others (art/depths)', 'Sprites exist and animate. The three Sanctuary plates are the underwater gap (below).'),
 'G5-PL-01': ('NOT PURSUED', 'Coast masked refinement', 'new oak, bark and floor sheets now exist, but the 10G.4C Grove pilot showed material patches reading as pasted onto a painted plate', 'The Coast plate is retained. A masked regeneration of the plate remains the way to refine it (prompt in 10G5_GENERATION_PROMPTS.md).'),
 'G5-PL-02': ('GAP (confirmed)', 'Sunken Sanctuary plate set', 'checked art/depths, art/journeys and all owner zips: no acrylic Sanctuary, shoreline-approach or surf-approach painting exists', 'Genuine gap. Generation batch B03 stands.'),
 'G5-LM-01': ('BLOCKED', 'Fold cottage perspective set', 'the Homestead benchmark image is not in the repository or any supplied zip', 'Per the assignment: not invented. D-COTTAGE remains.'),
}
DUP = [
 ('Cloud sprite sheets', 'Oil-Painted Cloud Sprite Sheet; Palette-Knife Cloud Sprite Sheet (10G.4B); "Palette-Knife Cloud Sprite Sheet_2" zip (10G.6)', 'All three zip members hash-identical to the 10G.4B sources: nothing new. 10G.4D already uses the palette-knife sheet for art/atmosphere/clouds.webp.', 'KEEP palette-knife (integrated); oil-painted stays in the library.'),
 ('Texture atlas Stone, Wood and Earth-4', 'zip supplied again', 'hash-identical to the 10G.4B source', 'no action'),
 ('Oak leaf litter', 'acr.veg.maple-leaf-litter (rejected, orange maple, cut by sheet edge) vs 10G.6 floor.litter-oak-*', 'oak litter matches the Grove and Homestead oaks', 'Prefer 10G.6 oak litter; maple litter stays rejected.'),
 ('Oak foliage', 'acr.veg.broadleaf-* and maple (10G.4B) vs 10G.6 oak sheet', 'only the new sheet is oak (lobed leaves)', 'Prefer 10G.6 oak for every oak surface; broadleaf stays for understory.'),
 ('Bark', 'acr.tre.bark-* (straight columns) vs 10G.6 bark study (curved limbs, roots)', 'complementary: straight trunks vs curved limbs and roots', 'Keep both; limbs held back for matte.'),
 ('Forest water', 'Water Elements Asset Sheet-1, Sprite Sheet-3, Ocean and River Stickers-2 (10G.4B, blue/gold) vs 10G.6 Forest Water (green, lily pads, reeds, waterfalls)', 'forest sheet matches the Grove pool palette; older sheets suit coast and kingdom water', 'Keep both families by destination.'),
 ('Orange cat illustrations', 'two cat images produced by accident during B01', 'not present in any supplied zip, in the repository, or in the upload folder; nothing to exclude', 'none registered, none used'),
]
COVER = [
 ('Spring, summer, autumn, winter oak foliage', 'COVERED', 'oak sheet: spring buds/catkins, 6 summer, 1 early autumn, 2 autumn, winter bare twig'),
 ('Woodland floor, litter, humus', 'COVERED (visual) / PARTIAL (technical)', 'floor sheet, 4 usable feathered patches'),
 ('Curved bark, branches, roots', 'PARTIAL', 'roots and bark plate usable; 4 limb pieces need a matte'),
 ('Dappled light and shafts', 'COVERED (prepared, not placed)', 'light sheet, 8 items'),
 ('Forest water and reflections', 'COVERED (stills)', 'forest water sheet'),
 ('Reeds, aquatic vegetation, lily pads', 'COVERED', 'forest water sheet plus shipped Ancient Spring sprites'),
 ('Seasonal foreground vegetation', 'DONE', 'verge-spring, -autumn, -winter'),
 ('Snow, frost and ice', 'GAP (procedural cover works)', 'no painted snow material'),
 ('Atmospheric materials', 'COVERED / PARTIAL', '12 impasto clouds integrated; storm, fog sprites missing'),
 ('Underwater materials', 'COVERED (sprites) / GAP (plates)', 'art/depths sprites; Sanctuary plates not acrylic'),
 ('Architecture and civilization lifecycle', 'COVERED', '10G.4B masonry, wear atlases, works/damage/repair cells (10G.3C round 12); rubble partial'),
 ('Wildlife, inhabitants, transportation', 'COVERED (shipped, animating)', '50 retained 10G.3C batches plus working sheets; the 276 restyle batches stay optional'),
]
DEST = [  # id, retained, refined, replaced, seasonal, animation, validation, blockers
 ('tapestry', 'panorama plate, cottage cut-out, clouds (10G.4D)', 'none', 'none this stage', 'coast seasonal plates and procedural weather (unchanged)', 'existing water, cloud, hearth animation kept', 'not re-rendered in 10G.6 (nothing changed in this view)', 'cottage perspective (D-COTTAGE)'),
 ('east', 'panorama plate', 'none', 'none', 'as tapestry', 'existing', 'not re-rendered (unchanged)', 'none'),
 ('overview', 'panorama plate, impasto clouds', 'none', 'none', 'as tapestry', 'clouds drift; water atlas retained', 'clouds validated in 10G.4D', 'none'),
 ('coast', 'fold plate, 3 seasonal plates, mill, Layer 2 cottage', 'none (pilot approach rejected)', 'none', 'existing spring/autumn/winter blend', 'existing', 'not re-rendered (unchanged)', 'masked plate regeneration (B02); cottage set'),
 ('homestead', 'yard plate, cottage cut-out, wear atlases, hearth, pond, wildlife', 'none', 'foreground verge (10G.4B.1), plus 3 seasonal verges (10G.6)', 'foreground now follows spring, summer, autumn, winter (yard plate stays summer)', 'inhabitants suspended (render flag); simulation intact; water and grass animate', '17 scenes PASS: 0 pixels outside the verge; day, sunset, night, 4 seasons, rain, snow frames reviewed. Real snow cover not reproducible in the harness', 'seasonal yard plate; painted snow; population overhaul'),
 ('grove', 'Ancient Grove plate (benchmark), botany, wildlife', 'none', 'none', 'procedural', 'existing', 'not re-rendered (unchanged)', 'oak/light/water materials ready, placement needs owner decision (pilot rejected earlier)'),
 ('ancientSpring', 'Spring plate and its reeds, rushes, lily sprites', 'none', 'none', 'n/a (underwater)', 'sprites animate', 'unchanged', 'none; no humans'),
 ('sunkenSanctuary', 'Sanctuary sprites and depth effects', 'none', 'none', 'n/a', 'sprites animate', 'unchanged', 'three non-acrylic plates (no source exists); no humans'),
 ('kingdom', 'Kingdom plate (benchmark), flags, grandstand', 'none', 'none', 'procedural', 'existing', 'unchanged', 'none'),
 ('tournament', 'Tournament plate, flags, horses', 'none', 'none', 'procedural', 'existing', 'unchanged', 'owner verdict on the plate is still open'),
]
out = {'version': 1, 'base_commit': 'f765ff0', 'owner_sheets': {'new': 5, 'new_items': len(R6), 'prepared': prep, 'held_back': len(R6) - prep, 'duplicates_of_10G.4B': 10},
       'manifest_reconciliation': {k: dict(status=v[0], name=v[1], existing_source=v[2], disposition=v[3]) for k, v in REC.items()}, 'duplicate_dispositions': [dict(topic=a, sources=b, finding=c, decision=d) for a, b, c, d in DUP],
       'coverage': [dict(area=a, status=b, source=c) for a, b, c in COVER], 'destinations': [dict(zip(('id', 'retained', 'refined', 'replaced', 'seasonal', 'animation', 'validation', 'blockers'), d)) for d in DEST]}
(ROOT / '10G6_ARTWORK_RECONCILIATION.json').write_text(json.dumps(out, indent=1) + '\n')
c = {}
for v in REC.values(): c[v[0]] = c.get(v[0], 0) + 1
L = ['# 10G.6 Artwork reconciliation', '', 'The 10G.5 manifest checked against every artwork source in the repository and the three zips supplied for this assignment. Nothing was requested for generation if an existing source covers it. Generated by `reference/10G.6/reconcile.py`; machine-readable twin: `10G6_ARTWORK_RECONCILIATION.json`.', '',
     '## Supplied artwork', '', f'- Oak zip: 5 sheets, {len(R6)} items extracted, {prep} prepared, {len(R6) - prep} held back (see below). Library: `reference/10G.6/library/`, registry `reference/10G.6/registry.json`, preparation `reference/10G.6/prepare.py` (numpy and Pillow, built on the 10G.4B primitives), sources unchanged in `reference/10G.6/source/`.',
     '- Cloud sprite sheet zip (6 sheets) and texture atlas zip (4 sheets): all 10 files are byte-identical to the 10G.4B sources. No new content, nothing re-extracted.',
     '- Technical readiness differs from visual approval: three sheets (oak, light, water) arrive with real alpha; **bark and floor arrive with an opaque painted backdrop at about 25% alpha** (haze), so their free-form pieces carry an olive or ochre ring. Four limb pieces and two floor pieces (acorns, twigs) are held back as `needs-matte`; four floor items, the root flare, two root fields and the bark plate are kept as feathered interior patches. No sharpening, saturation or texture filter was applied anywhere.', '',
     '## Manifest items', '', '| 10G.5 id | Subject | Result | Existing source | Note |', '|---|---|---|---|---|']
L += [f'| {k} | {v[1]} | **{v[0]}** | {v[2]} | {v[3]} |' for k, v in REC.items()]
L += ['', '## Coverage of the twelve areas', '', '| Area | Status | Source |', '|---|---|---|'] + [f'| {a} | {b} | {c} |' for a, b, c in COVER]
L += ['', '## Duplicate disposition', '', '| Topic | Sources | Finding | Decision |', '|---|---|---|---|'] + [f'| {a} | {b} | {c} | {d} |' for a, b, c, d in DUP]
L += ['', '## Genuine remaining artwork gaps', '', '1. **Sunken Sanctuary, shoreline approach and surf approach plates** in acrylic (nothing exists).', '2. **Fold cottage perspective set**: blocked on the canonical Homestead benchmark image.', '3. **Forest water animation frames** (7 rows of 96x64 cells); stills only exist.', '4. **Painted snow, frost and ice** (procedural cover works).', '5. **Storm, fog and cirrus cloud sprites.**', '6. **Seasonal yard plate** (the lawn and trees stay one season; only the foreground follows the calendar).', '7. **Crop rows, stubble, loose rubble**, if the benchmark plates are ever repainted.', '8. **Oak limb pieces** with a clean matte (optional).', '', '## Library status', '', f'10G.4B: 252 materials (204 usable, 48 quarantined, unchanged). 10G.6: {len(R6)} materials ({prep} prepared). All `owner_approval` stay `pending`.']
(ROOT / '10G6_ARTWORK_RECONCILIATION.md').write_text('\n'.join(L) + '\n')
V = ['# 10G.6 Visual catalog', '', 'Before (left) is the 10G.4B.1 checkpoint (`f765ff0`); after (right) is this stage. Same fresh-page, deterministic renders for both (`reference/10G.6/run.sh`). The only difference is the foreground verge, by design: the validation proves 0 changed pixels outside it in all 17 scenes (`reference/10G.6/validation.json`).', '',
     '## Homestead, representative conditions', '']
for n, t in [('day', 'Daylight (time 3000 s: this clock reads as spring)'), ('spring', 'Spring'), ('summer', 'Summer (unchanged foreground)'), ('autumn', 'Autumn'), ('winter', 'Winter'), ('rain', 'Rain'), ('snow', 'Snow request (the harness cannot build real snow cover)'), ('sunset', 'Sunset'), ('night', 'Night')]:
    V += [f'### {t}', '', f'![{n}](reference/10G.6/previews/{n}.jpg)', '']
V += ['## Library contact sheets', '', '![dark](reference/10G.6/previews/library_dark.jpg)', '', '![light](reference/10G.6/previews/library_light.jpg)', '']
if (ROOT / 'reference/10G.6/previews/foreground_seasons.gif').exists(): V += ['## Foreground through the year', '', '![year](reference/10G.6/previews/foreground_seasons.gif)', '']
V += ['## Per destination', '', '| Destination | Retained | Refined | Replaced | Seasonal | Animation | Validation | Remaining blockers |', '|---|---|---|---|---|---|---|---|'] + ['| ' + ' | '.join(d) + ' |' for d in DEST]
V += ['', 'Destinations not shown above were not touched in 10G.6 (benchmark paintings retained by decision); their before and after are identical by construction.']
(ROOT / '10G6_VISUAL_CATALOG.md').write_text('\n'.join(V) + '\n')
print(c)
