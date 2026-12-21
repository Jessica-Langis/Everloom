#!/usr/bin/env python3
"""10G.7: writes 10G7_VISUAL_PRODUCTION_PACKAGE.md from the package files.  python3 reference/10G.7/document.py (after package.py and water_sequences.py)"""
import json, sys
from pathlib import Path
ROOT = Path.cwd(); P = ROOT / 'reference/10G.7'
sys.path.insert(0, str(P))
from scenes import SCENES
W = json.loads((P / 'water/sequences.json').read_text())
L = ['# 10G.7 Visual production package (coordinated repaints)', '',
 'Base `1ccc917`. Preparation only: nothing is generated, no production file changed, nothing merged or deployed. Strategy change from the owner: **no more patching library materials into plates**; the target is whole coordinated repaints that keep the approved geography and drop into the existing renderer. The next owner action is **generating the paintings below**. The artwork gap audit is not repeated.', '',
 '## What to generate, in this order', '',
 '| # | Session | Images (exact px) | Package folder | Seasonal layers | Humans |', '|---|---|---|---|---|---|',
 '| 1 | **Ancient Grove + Ancient Spring** (one coordinated session: same pool, same pigment) | Grove 1671x941; Spring 1674x939; pond approach 1672x941 | `reference/10G.7/grove/`, `ancientSpring/` | none (code) | none |',
 '| 2 | **Untamed Coast** | summer master + spring + autumn + winter, each 1672x941 | `reference/10G.7/coast/` | 3 plates, woodland mask only | yes (shore) |',
 '| 3 | **Sunken Sanctuary, three plates** | underwater 1674x939; shoreline 1672x941; surf 1675x939 | `reference/10G.7/sunkenSanctuary/` | none | none |',
 '| 4 | **Tournament Grounds** (refinement to the Kingdom standard) | 1672x941 | `reference/10G.7/tournament/` | none (code) | yes |',
 '| 5 | **Homestead seasons** (spring, autumn, winter) | 3 x 1672x941, cut through five masks | `reference/10G.7/homestead_seasons/` | the point of the session | yes |',
 '| 6 | **Animated water** (frame sequences, not stills) | atlas 1536x448 as 7 rows | `reference/10G.7/water/` | n/a | none |', '',
 'Order rationale: Grove and Spring share a pool and a descent, so they go first and set the oak and water language for everything after; the Coast depends on it for woodland; the Sanctuary plates are independent; the Homestead seasons are cut from the approved summer master and can run any time. The approved **Homestead, Kingdom and panorama** compositions are inputs, not outputs: they are not repainted.', '',
 '## Rules for every session', '',
 '- Attach the scene folder\'s `01_*` master (the exact shipped pixels), the two `overlay_*.jpg` references, and the owner Style C references (Homestead cottage and oaks, Kingdom panorama).',
 '- Output size is exact; never resize or crop afterwards. RGB, no alpha, no frame.',
 '- `mask_protected_landmarks_*.png` marks what may not move (white); `mask_animation_regions_*.png` marks water (R), actor slots (G) and other animated or occluding regions (B). Landmarks must stay within 2 px.',
 '- Generation tools may not honour masks. After generation we composite the original back inside protected areas where needed, then run `reference/10G.4A/registration/register_plate.py <plate> --check` for landmark shifts. Plates that fail are regenerated, not patched.',
 '- Do not bake anything the engine draws: ripples, foam, animals, people on animal-only scenes, smoke, snow, frost, rain.', '']
SC = {s[0]: s for s in SCENES}
OUTS = {'grove': '1 image, 1671x941 RGB', 'ancientSpring': '2 images: Spring 1674x939 RGB, pond approach 1672x941 RGB', 'coast': '4 images, 1672x941 RGB: summer master, spring, autumn, winter (not 1671 wide)',
        'sunkenSanctuary': '3 images RGB: underwater 1674x939, shoreline approach 1672x941, surf approach 1675x939', 'tournament': '1 image, 1672x941 RGB', 'homestead_seasons': '3 images, 1672x941 RGB: spring, autumn, winter'}
G = {k: json.loads((P / k / 'geometry.json').read_text()) for k in SC}
for sid, title, plates, key, ex, prompt in SCENES:
    g = G[sid]; kinds = {}
    for a in g['animation_regions']: kinds[a['kind']] = kinds.get(a['kind'], 0) + 1
    L += [f'## {title}', '', f'Folder: `reference/10G.7/{sid}/` (`geometry.json` has every coordinate; `PROMPT.txt` is the prompt below).', '',
          '| Item | Value |', '|---|---|',
          '| Source paintings | ' + '; '.join(f"`{n}` ({d['size'][0]}x{d['size'][1]}, from `{d['source']}`)" for n, d in g['files'].items()) + ' |',
          f"| Output | {OUTS[sid]} |",
          f"| Protected landmarks | {len(g['landmarks'])} points in `geometry.json` + `mask_protected_landmarks_*.png`: " + '; '.join(m for m in ex['protected']) + ' |',
          f"| Animation regions | {len(g['animation_regions'])}: " + ', '.join(f'{v} {k}' for k, v in sorted(kinds.items())) + ' |',
          f"| Transitions | entry: {ex['transitions']['entry_from']}. exit: {ex['transitions']['exit_to']} |",
          f"| Seasonal layers | {ex['seasons']['layers_required']}" + (f". {ex['seasons']['how']}" if 'how' in ex['seasons'] else '') + ' |',
          f"| Humans allowed | {'yes' if ex.get('humans', True) else '**no**'} |", '']
    for k in ('shoreline_water_marks_u800', 'surf_water_marks_u800', 'approach_plate_use', 'underwater_framing', 'sanctuary_dive_u800'):
        if k in ex['transitions']: L.append(f'- {k}: {ex["transitions"][k]}')
    for n in ex.get('notes', []): L.append(f'- {n}')
    for k in ('unchanged_in_every_season', 'weather_compat', 'foliage_rule', 'delivery', 'memory'):
        if k in ex['seasons']: L.append(f'- **{k}**: {ex["seasons"][k]}')
    L += ['', '**Prompt**', '', '```text', prompt.strip(), '```', '']
L += ['## Homestead seasonal layers: which surfaces change', '',
 'Not three full paintings: three repaints of **five surfaces**, cut through masks (`mask_season_*.png`, plate px). Everything else stays the approved summer master pixel for pixel.', '',
 '| Surface | Mask | Spring | Autumn | Winter | Notes |', '|---|---|---|---|---|---|',
 '| Left oak crown | `canopy_left_oak` | bud-break, pale green, sparse | rust, ochre, gold, some gaps | leafless; same limbs and forks | trunk base excluded; 10 of the 19 sway-crown sites |',
 '| Right oak crown | `canopy_right_oak` | as above | as above | as above | trunk excluded |',
 '| Background tree and left hill | `background_tree_and_hill` | fresh green | olive-gold | dormant brown-green | distant, low detail |',
 '| Lawn | `lawn` (pond cut out) | fresh bright | straw-green | dormant straw, moss green | **no snow, frost, wet sheen**: `traces.mjs` adds them from this luminance |',
 '| Garden beds and ivy | `garden_beds_and_ivy` | early flowers | late flowers, red ivy tips | bare beds, thin ivy | door, windows, wall stones unchanged |', '',
 'Already seasonal and reused: the foreground verge (`verge-spring/autumn/winter.webp`, 10G.6). Time of day, dusk, night, wind sway, rain, wetness and snow cover remain code layers on the existing environment state; no per-season weather art is requested.', '',
 '## Animated water and atmosphere: the exact sequences to replace', '',
 'Only **one** asset in the whole engine is a frame sequence: the water atlas `art/water/water.png` (1536x448, 16 columns x 7 rows of **96x64** cells; engine reads `drawImage(atlas, frame*96, row*64, 96, 64, ...)` and crossfades each frame into the next, so the loop must close). The originals are extracted, one strip and one preview loop per row, in `reference/10G.7/water/` (`sequences.json` has the data; `atlas_on_dark.png` shows the whole atlas).', '',
 '| Row | Name | Frames | Cell | Period | Movement the engine applies | Loop requirement | Used by (marks) |', '|---|---|---:|---|---:|---|---|---|']
for r in W['rows']:
    L.append(f"| {r['row']} | {r['name']} | {r['frames']} | 96x64 | {r['base_period_s']} s (x1 +/-17%) | {r['engine_motion']} | frame {r['frames'] - 1} flows into frame 0 | " + ', '.join(f'{k} {v}' for k, v in r['environments_marks'].items()) + ' |')
L += ['', '- **Total 95 frames.** Source sheets for the original frames ("Everloom Coastal Ocean / Grove Water Animation Sheet") are outside this repository; the atlas rows are the only copy here, at 96x64.',
 '- **Replacement spec**: RGBA, each frame centred in its cell, soft elliptical alpha fading to zero before the cell edge (no banks, labels, hard edges); fixed camera; consecutive frames differ slightly in the movement direction of that row (ridges and breakers drift left-to-right-and-back, sun and calm panels shimmer in place, **creek steps and pour fall top to bottom**); identical palette and highlight positions across frames (no flicker); last frame matches the first. Deliver at 96x64 for zero engine change; a 2x atlas (192x128) is better quality and needs the two literals `96`/`64` in `engine/water.mjs` (and the `1536` width) changed: a small, separate decision.',
 '- **Palette**: rows 0 to 2 and 3 coastal blue-green (Coast, panorama, Kingdom); rows 4 to 6 also serve the Grove pond and creek (dark green) via `water(\'pond\')` and `water(\'creek\')` in `engine/moonlight.mjs`: if the Grove is repainted dark green, a second atlas variant is needed (engine takes the atlas as one argument; a second atlas is a small change, not made here).',
 '- **Do not substitute stills**: the library water sheets (10G.4B, 10G.6) are single frames and cannot fill these rows.', '',
 '**Atmosphere is not an animation sequence.** Clouds (`art/atmosphere/clouds.webp`, 12 sprites on a 1600x485 sheet), the chimney plume (`art/medieval/plume.png`, one 150x143 sprite) and the lights sheet are single sprites that the engine drifts, scales and fades in code. Nothing to supply as frames. Originals are copied to `reference/10G.7/atmosphere/`. Replace them only as a matched set with the repaints above (same light direction and palette).', '',
 '## Memory regression: 103 MB to 157 MB (performance concern, logged)', '',
 '| Build | JS heap after load and first Homestead frame (headless, 3 runs) |', '|---|---|', '| 10G.4B.1 checkpoint | 103 MB |', '| 10G.6, seasonal verges loaded and used | 157 MB |', '| 10G.6 variant: seasonal verges loaded but **never drawn** (cross-fade canvas removed) | **157 MB** |', '',
 '**Finding.** The increase is pure residency: `loadPaintings()` decodes every registered image at start, so the three seasonal verges are decoded and held simultaneously with the summer one. The cross-fade canvas (one extra 1672x941 surface) is not the cause. Each full-size RGBA image costs about **18 MB** in this measure (about 3x its raw 6.3 MB; the multiple is not diagnosed). Duplication: the four verges are the same footprint, each occupying only **34% to 38%** of its image (non-empty rows start at y 480 to 535 of 941), so about **62% of each image is transparent padding** (about 30 MB recoverable by cropping the three seasonal files to their bounding box).',
 '**Same pattern already exists**: the Coast ships spring, autumn and winter as three full-plate images next to the summer plate (`engine/{spring,autumn,winter}.webp`), all resident, though blended only inside a mask covering about a third of the plate. The package keeps that in mind: the 88 registered images total about 284 MB of raw decoded RGBA (the two largest atlases are 14 MB and 13 MB).',
 '**Rules for the remaining destinations (not applied retroactively):** (1) a replacement plate **replaces** its predecessor in the artwork map; old and new are never shipped together; (2) seasonal repaints are stored as cropped RGBA rectangles of their masks, not full plates (Coast woodland and Homestead masks cover 35 to 40%); (3) only the active season and its neighbour may be decoded (load on demand, release the rest); (4) any new image over 3 MB decoded needs a stated reason. **Deferred:** implementing lazy loading and cropping, and a TV-class measurement, wait until the visual overhaul is complete (owner direction). Register: `10G5_DEFERRED_BUGS.md` DB-15 (raised).', '',
 '## After generation (our side, per scene)', '',
 '1. Verify exact size and mode. 2. Composite originals back inside protected areas (cottage box, mill, Layer 2 art). 3. `register_plate.py <plate> --check`: landmark edge shifts. 4. Render with the existing harness (`reference/10G.4B.1/render.js`, fresh pages) for day, sunset, night, four seasons, rain, snow request. 5. Check actor slots, canopy crowns, botany attachments and water regions with the overlays. 6. Owner visual approval before any `art/` file is replaced; originals and rollback paths are listed in each `geometry.json`.', '',
 '## Index of files', '', '`reference/10G.7/`: `package.py`, `scenes.py`, `water_sequences.py`, `document.py` (the generators; they only read existing registries `spec.py`, `registry.json`, `annotated/`, `shared/transitions/`); one folder per scene with masters, overlays, masks, `geometry.json`, `PROMPT.txt`; `water/`; `atmosphere/`; `index.json`.']
(ROOT / '10G7_VISUAL_PRODUCTION_PACKAGE.md').write_text('\n'.join(L) + '\n')
print(len(L), 'lines')
