#!/usr/bin/env python3
"""10G.9 production packages for Sessions 2 to 6 (Untamed Coast, Sunken Sanctuary, Tournament Grounds, Homestead seasons, Animated water).
Reuses the 10G.7 scene folders (masters, masks, overlays, geometry; verified pixel-identical to the shipped plates by reference/10G.7/check.py),
the Session 1 benchmark and style-reference folders, and the approved Ancient Grove (10G.8). Generates no artwork; changes no production file.
From the repository root:  python3 reference/10G.9/sessions.py   ->  reference/10G.9/Everloom_Session{2..6}_*.zip  (unpacked folders are git-ignored)"""
import json, shutil, zipfile, hashlib, subprocess, re
from pathlib import Path
from PIL import Image

R = Path('reference/10G.9'); S7 = Path('reference/10G.7'); S1 = S7/'session1'; G8 = Path('reference/10G.8')
STYLE = (S7/'grove/PROMPT.txt').read_text().split('Repaint')[0].strip()
TAIL = ('Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, '
        'no baked ripples, foam trails, reflections of actors, smoke, snow or frost. No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.')
GROVE_PIGMENT = ('Pigment family established by the approved Ancient Grove (00_approved_grove/): golden-yellow sunlit oak leaves with olive shade leaves, orange-umber ridged bark, '
                 'orange leaf litter, mossy yellow-green rock tops, jade water carrying golden reflections. Same knife-stroke scale as the approved Homestead benchmark.')

def cp(a, dst):
    dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy(a, dst)
def scene(src, dst, skip=('PROMPT.txt',)):
    for f in sorted((S7/src).iterdir()):
        if f.name in skip or f.is_dir(): continue
        cp(f, dst/f.name)
def benchmark(dst, kingdom=True):
    for f in sorted((S1/'04_benchmark').iterdir()):
        if f.name.startswith('kingdom') and not kingdom: continue
        cp(f, dst/f.name)
def approved_grove(dst):
    dst.mkdir(parents=True, exist_ok=True)
    Image.open('art/acrylic/hollow.png').convert('RGB').save(dst/'ancient_grove_approved_1671x941.png', optimize=True)
    for f in ('landmarks_v2.jpg', 'animation_v2.jpg'): cp(G8/'overlays'/f, dst/f)
    cp(G8/'grove_geometry_v2.json', dst/'grove_geometry_v2.json')

def package(n, slug, title, build, prompts, readme, integration, extra_rules=''):
    out = R/f'session{n}'
    if out.exists(): shutil.rmtree(out)
    out.mkdir(parents=True)
    build(out)
    for d, txt in prompts.items():
        (out/d).mkdir(parents=True, exist_ok=True); (out/d/'PROMPT.txt').write_text(txt.strip()+'\n')
    (out/'00_README_START_HERE.md').write_text(readme.strip()+'\n')
    (out/'INTEGRATION_ON_RETURN.md').write_text(integration.strip()+'\n')
    files = sorted(p for p in out.rglob('*') if p.is_file())
    man = {str(p.relative_to(out)): hashlib.sha256(p.read_bytes()).hexdigest()[:16] for p in files}
    (out/'MANIFEST.json').write_text(json.dumps(man, indent=1)); files.append(out/'MANIFEST.json')
    zp = R/f'Everloom_Session{n}_{slug}.zip'
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(files): z.write(p, f'Everloom_Session{n}/'+str(p.relative_to(out)))
    print(f'session {n} {title}: {len(files)} files, {zp.stat().st_size/1e6:.1f} MB -> {zp}')
    return zp

GENERIC_HARD = """## Hard rules
Exact output sizes; RGB; no text, frame, border or signature; no baked ripples, foam trails, caustics, fish, bubbles, smoke, snow, frost, rain or reflections of actors (the engine draws them). Landmarks stay within 2 px of the master. Overlays and masks are position guides only: never paint their colours, outlines or labels. No photorealism, pixel art, outlines, smoothing or sharpening halos. Nothing here is shipped until the owner approves the results and an integration pass registers them against `geometry.json`. Source masters are unchanged originals; nothing in the game has been modified by this package."""
MASKS = "`mask_protected_landmarks_*.png` (white = must not move), `mask_animation_regions_*.png` (R = animated water, G = actor slots that stay open, B = other animated or occluding regions), `overlay_landmarks.jpg` / `overlay_animation.jpg` (the same, drawn on the plate), `geometry.json` (all coordinates as data; scene units are 800 x 450, plate px = units x width/800)."

# ---------------------------------------------------------------- Session 2: Untamed Coast
def coast(out):
    scene('coast', out/'01_coast'); benchmark(out/'03_benchmark')
    approved_grove(out/'00_approved_grove')
    for f in ('Impasto Oak Branches and Leaves Asset Sheet.png', 'Oak Bark and Root Study Sheet.png', 'Woodland Dappled Light Elements.png'):
        cp(S1/'05_style_references'/f, out/'04_style_references'/f)
    (out/'04_style_references/NOTE.txt').write_text('Approved acrylic oak material sheets: artistic reference for leaf shape, bark and light only. Do not paste cells into the painting.\n')
coast_txt = (S7/'coast/PROMPT.txt').read_text().strip()
coast_prompt = coast_txt.replace('Do not move, add, remove', GROVE_PIGMENT.replace('Pigment family established by the approved Ancient Grove (00_approved_grove/)', 'Woodland pigment taken from the approved Ancient Grove (00_approved_grove/)') +
    ' The valley woodland must read as the same oaks as the Grove one ridge away. Spring, autumn and winter change ONLY the four woodland masks. Do not move, add, remove', 1)

# ---------------------------------------------------------------- Session 3: Sunken Sanctuary
def sanct(out):
    scene('sunkenSanctuary', out/'01_sunken_sanctuary'); benchmark(out/'02_benchmark')
sanct_prompt = (S7/'sunkenSanctuary/PROMPT.txt').read_text().strip()

# ---------------------------------------------------------------- Session 4: Tournament Grounds
def tour(out):
    scene('tournament', out/'01_tournament'); benchmark(out/'02_benchmark')
tour_prompt = (S7/'tournament/PROMPT.txt').read_text().strip()

# ---------------------------------------------------------------- Session 5: Homestead seasons
def home(out):
    scene('homestead_seasons', out/'01_homestead_seasons'); benchmark(out/'02_benchmark', kingdom=False)
home_prompt = (S7/'homestead_seasons/PROMPT.txt').read_text().strip()

# ---------------------------------------------------------------- Session 6: Animated water
def water_counts():
    js = ("import {waterPatches} from '%s/engine/water.mjs';const o={};for(const [e,ms] of Object.entries(waterPatches))for(const m of ms){(o[m[0]]??={});o[m[0]][e]=(o[m[0]][e]??0)+1}console.log(JSON.stringify(o))" % Path.cwd())
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], text=True))
def water(out):
    d = out/'01_water'; d.mkdir(parents=True)
    for f in sorted((S7/'water').iterdir()):
        if f.name == 'sequences.json': continue
        cp(f, d/f.name)
    meta = json.loads((S7/'water/sequences.json').read_text()); counts = water_counts()
    for r in meta['rows']: r['environments_marks'] = counts[str(r['row'])]   # re-read from engine/water.mjs after the Grove repaint (10G.8)
    meta['marks_note'] = 'Mark counts per environment are read from engine/water.mjs as of 10G.9 (the Grove pond and creek marks changed in 10G.8). pond, creek = Ancient Grove; puddle = Homestead.'
    (d/'sequences.json').write_text(json.dumps(meta, indent=1)+'\n')
    g = Image.open('art/acrylic/hollow.png').convert('RGB')
    (out/'02_grove_water_reference').mkdir(parents=True)
    g.crop((620, 440, 1671, 800)).save(out/'02_grove_water_reference/grove_pool_and_fall_approved.png', optimize=True)
    (out/'02_grove_water_reference/NOTE.txt').write_text('Crop of the approved Ancient Grove plate (waterfall and pool): the palette for the optional jade variant of rows 3 to 6 (pond and creek marks). Jade-teal water, golden reflections, pale blue-white fall with cream foam.\n')
    for f in sorted((S1/'04_benchmark').iterdir()):
        if f.name.startswith('kingdom'): cp(f, out/'03_benchmark'/f.name)
    cp(Path('art/water/water.png'), d/'water_atlas_current_1536x448.png')
water_prompt = f"""{STYLE}

Animated water frame sequences for the Everloom engine (not stills). Replace each of the 7 rows of the current atlas (01_water/water_atlas_current_1536x448.png; per-row strips and preview loops alongside) with painted palette-knife frames at the SAME cell size (96 x 64 px RGBA), same frame counts (16,16,12,16,11,12,12) and the same direction of motion per row (sequences.json). Soft elliptical alpha fading to zero before the cell edge; no banks, labels or hard edges; fixed camera; the last frame must flow into the first (the engine crossfades frame n-1 into frame 0). Rows 0 to 2 and 3: coastal blue-green (ridges, breakers, wash, sun-columns). Rows 3 to 6 also come as a SECOND variant in the Grove palette of 02_grove_water_reference/ (jade-teal with golden reflections, pale blue-white falls). Creek-steps and pour must fall top to bottom. No fish, foam trails baked beyond the row's own motion, text or borders."""

PACKAGES = [
 (2, 'Untamed_Coast', 'Untamed Coast', coast, {'01_coast': coast_prompt}),
 (3, 'Sunken_Sanctuary', 'Sunken Sanctuary', sanct, {'01_sunken_sanctuary': sanct_prompt}),
 (4, 'Tournament_Grounds', 'Tournament Grounds', tour, {'01_tournament': tour_prompt}),
 (5, 'Homestead_Seasons', 'Homestead seasons', home, {'01_homestead_seasons': home_prompt}),
 (6, 'Animated_Water', 'Animated water', water, {'01_water': water_prompt}),
]

README = {
2: f"""# Everloom - Session 2: Untamed Coast (summer master + spring, autumn, winter)

Generate the four Coast plates in ONE session so they share composition, light and pigment. The approved Ancient Grove (`00_approved_grove/`) sets the woodland language: the valley's oaks must read as the same trees one ridge away.

## Deliver (exact size, RGB)
1672 x 941 summer (replaces the fold master), spring, autumn, winter. Identical composition. Only the four woodland masks (`mask_season_woodland_1672x941.png`) differ between seasons; the Layer 2 Homestead cottage box is returned pixel-identical to the master (we composite it back).

## Folders
- `01_coast/` masters (`01_master_summer_fold`, `02_season_spring`, `03_season_autumn` (1671 wide today; yours must be 1672), `04_season_winter`), masks, overlays, `geometry.json`, transition references (`ref_*.jpg` show how the player moves through; the Grove frames in them pre-date the Grove repaint).
- `00_approved_grove/` the approved Grove plate, its landmark and animation overlays and geometry: pigment and brush reference.
- `03_benchmark/` approved Homestead and Kingdom paintings: quality bar. `04_style_references/` three oak material sheets: artistic reference only.

## People
The Coast shore may carry people (engine-drawn); paint none. The Grove, Ancient Spring and ocean never carry people.

{MASKS}

{GENERIC_HARD}""",
3: f"""# Everloom - Session 3: Sunken Sanctuary (three coordinated plates)

One session, one place: the underwater plate (1674 x 939), the shoreline approach above water (1672 x 941) and the surf approach just under the surface (1675 x 939). These are the largest style gap: they read photographic beside every other plate. Repaint all three in palette-knife acrylic with the same pigment and brush scale as the benchmark paintings.

## Folders
`01_sunken_sanctuary/` the three masters and the pre-6C original, masks, overlays, `geometry.json`, `ref_sanctuary_descent.jpg` (transition frames). `02_benchmark/` approved Homestead and Kingdom paintings (brush scale and edge handling only).

## Notes
Independent of the Ancient Spring session: do not wait for the Spring. Underwater: teal and blue-green glazes, filtered sunlight from above, warm sand highlights, horizontal knife sweeps in water, crisp ridges on stone; the outer ~7 percent stays painted but plain (the engine scales the plate 1.16 about centre). No people, boats, fish or kelp sprites (the engine draws kelp, fans, anemones and arch algae at fixed anchors).

{MASKS}

{GENERIC_HARD}""",
4: f"""# Everloom - Session 4: Tournament Grounds (refinement to the Kingdom standard)

A refinement, not a reimagining: the Tournament plate must read as the same valley and the same castle as the approved Kingdom panorama (`02_benchmark/kingdom_panorama_approved.png`). One image, 1672 x 941.

## Folders
`01_tournament/` the current master and the protected original, masks, overlays, `geometry.json`, `ref_keep_chain.jpg` (the keep-chain transition). `02_benchmark/` approved Homestead and Kingdom paintings.

## Notes
Keep the castle roofs and keep anchor [617,76] u800, lit windows, the grandstand, lists and flag anchors (the engine draws them), heron bank and stream marks. People are engine-drawn here: paint none. Paint a sunlit late-spring or summer day; seasons, weather and time of day are code overlays.

{MASKS}

{GENERIC_HARD}""",
5: f"""# Everloom - Session 5: Homestead seasons (spring, autumn, winter)

Three seasonal versions of the APPROVED summer Homestead master (`01_master_summer_yard_1672x941.png`, not repainted). Each is a full 1672 x 941 image; we composite it through five seasonal masks and store only the masked rectangles.

## Folders
`01_homestead_seasons/` summer master, protected cottage cut-out (994 x 576), the five `mask_season_*.png` (canopy_left_oak, canopy_right_oak, background_tree_and_hill, lawn, garden_beds_and_ivy), protected and animation masks, overlays, `geometry.json`. `02_benchmark/` the approved yard painting again, for stroke scale.

## Notes
Unchanged in every season: cottage stonework, roof tiles, chimney, door, windows, gate, stone wall, trunk bases, path, sea and sky, pond outline and the foreground verge. Winter contains NO snow, frost, ice, wet sheen or puddles (the engine adds them); spring is bud-break light green and sparse; autumn is rust, ochre and gold with thinning; winter is leafless with the same limbs and forks visible. People are engine-drawn: paint none.

{MASKS}

{GENERIC_HARD}""",
6: f"""# Everloom - Session 6: Animated water (frame sequences, not stills)

The engine reads one atlas, `art/water/water.png` (1536 x 448): 7 rows of 96 x 64 RGBA cells, 95 frames in total. Each row has its own frame count and direction of motion (`01_water/sequences.json`; strips and preview loops per row beside it).

## Deliver
1. Seven strips (rows 0 to 6) at the exact cell size and frame count, in the coastal blue-green palette.
2. A second variant of rows 3 to 6 (sun-columns, calm-panels, creek-steps, pour) in the Ancient Grove palette (`02_grove_water_reference/`): jade-teal with golden reflections and pale blue-white falls. The Grove pond and creek marks use these rows; the engine change to select a second atlas for them is small and is NOT made here, it is part of the integration pass once the strips exist.
Loops must close: frame n-1 crossfades into frame 0. Creek-steps and pour fall top to bottom; ridges and breakers drift sideways; sun and calm panels shimmer in place.

## Not frames
Clouds, the chimney plume and the lights sheet are single sprites the engine drifts and fades in code. Nothing to supply as frames. Library water sheets are stills and cannot fill these rows.

{GENERIC_HARD}""",
}

INTEG = {
2: """# On return: Untamed Coast
1. Verify exact sizes (1672 x 941 x4) and RGB. Composite the master back inside the cottage box [770,444,1452,808] and the mill/bridge clips (Layer 2 art, `engine/homestead-art.mjs`).
2. `reference/10G.4A/registration/register_plate.py <plate> --check` for landmark edge shifts; plates that fail are regenerated, not patched.
3. Replacement rule (owner, 10G.7): the new fold plate REPLACES `gallery/fold.png` in the artwork map; the three seasonal plates replace `engine/{spring,autumn,winter}.webp` and are stored as cropped RGBA rectangles of `mask_season_woodland` (about a third of the plate), not full plates. Only the active season and its neighbour may be decoded. Old and new are never resident together.
4. Re-register every Coast-bound piece of code against `geometry.json` the way 10G.8 did for the Grove: crown sites (engine/canopy.mjs), river and estuary water marks (engine/water.mjs coast set), mill wheel, bridge, ridge transition [551,98] to the Grove.
5. Render day, sunset, night, rain, four seasons, snow with `reference/10G.4B.1/render.js`; frame-difference to confirm only intended regions move; people appear only where the engine draws them.
6. No gate is marked complete without the owner's approval of the images.""",
3: """# On return: Sunken Sanctuary
1. Verify sizes (1674 x 939, 1672 x 941, 1675 x 939) and RGB; no people, fish, kelp or caustics baked in.
2. `register_plate.py --check` per plate; landmarks (arches, channel, reef, ruins, shoreline, rocks, horizon) within 2 px.
3. Replace `art/depths/sunkenSanctuary.webp`, `art/journeys/shorelineApproach.webp`, `art/journeys/surfApproach.webp`; keep the pre-6C original and the superseded plates in an archive folder (rollback), never resident together.
4. Re-register the 17 animation regions and the sprite anchors (kelp, reef grass, fan, anemone, arch algae) in `engine/underwater.mjs` and `engine/sanctuary.mjs`; the shoreline and surf water marks in the transition passage.
5. Render the descent from the Coast (shoreline, surf, underwater) at several transition times, plus day, night and the ocean actors; check the outer 7 percent is plain.
6. Owner approval required.""",
4: """# On return: Tournament Grounds
1. Verify 1672 x 941 RGB. Composite protected castle roofs and keep anchor [617,76] back where the master must not change; `register_plate.py --check`.
2. Replace `art/acrylic/tournament.webp` (archive the superseded plate; `art/medieval/Sunlit Medieval Tournament Valley.png` stays the protected original); update `art/acrylic/register.sh` the way 10G.9 did for `hollow` if the plate is a direct export.
3. Re-register lit windows (engine/valley-motion.mjs), grandstand, lists and flag anchors (engine/grandstand.mjs), heron bank and stream water marks (engine/water.mjs tournament set), canopy crowns.
4. Render day, sunset, night, rain, four seasons and the keep-chain transition; check the Kingdom family still reads as one valley.
5. Resolves the open 10G.3E verdict only with the owner's approval.""",
5: """# On return: Homestead seasons
1. Verify 1672 x 941 RGB for spring, autumn and winter. Composite each through the five `mask_season_*` masks (soft edge) over the approved summer master; the cottage box and verge are untouched by construction.
2. Store each season as the masked bounding rectangles only (RGBA), not a full plate (about 40 percent of the area), and decode only the active season and its neighbour (10G.7 memory rule). Replace, never add alongside, any earlier seasonal plate.
3. Winter must contain no snow, frost, ice, wet sheen or puddles: verify, then check the code overlays (engine/traces.mjs) still read the plate luminance correctly.
4. Re-site the 19 moving crowns, shedding and bud-break timing if the new foliage clusters moved; keep the Layer 2 cottage and wear cells pixel-exact.
5. Render all seasons in day, sunset, night, rain and snow; verify the seasonal verge blend still matches the plate palette.""",
6: """# On return: Animated water
1. Verify 7 strips at 96 x 64 per cell with the exact frame counts (16,16,12,16,11,12,12), RGBA, soft elliptical alpha, closed loops (frame n-1 to 0).
2. Pack with `art/water/pack.mjs` into a 1536 x 448 atlas; `reference/10G.7/water_sequences.py` slices it for preview. The new atlas REPLACES `art/water/water.png`.
3. Grove variant: add a second atlas for rows 3 to 6 and select it for the Grove `pond` and `creek` marks (small change in `waterPainter` / `engine/moonlight.mjs`); only after owner approval of the strips.
4. Render the Coast, the Kingdom, the Tournament and the Grove in several conditions and compare with the current water; check no row loses its direction of motion.""",
}

if __name__ == '__main__':
    R.mkdir(exist_ok=True)
    for n, slug, title, build, prompts in PACKAGES:
        package(n, slug, title, build, prompts, README[n], INTEG[n])
