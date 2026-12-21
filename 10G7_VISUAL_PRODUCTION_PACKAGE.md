# 10G.7 Visual production package (coordinated repaints)

Base `1ccc917`. Preparation only: nothing is generated, no production file changed, nothing merged or deployed. Strategy change from the owner: **no more patching library materials into plates**; the target is whole coordinated repaints that keep the approved geography and drop into the existing renderer. The next owner action is **generating the paintings below**. The artwork gap audit is not repeated.

## What to generate, in this order

| # | Session | Images (exact px) | Package folder | Seasonal layers | Humans |
|---|---|---|---|---|---|
| 1 | **Ancient Grove + Ancient Spring** (one coordinated session: same pool, same pigment) | Grove 1671x941; Spring 1674x939; pond approach 1672x941 | `reference/10G.7/grove/`, `ancientSpring/` | none (code) | none |
| 2 | **Untamed Coast** | summer master + spring + autumn + winter, each 1672x941 | `reference/10G.7/coast/` | 3 plates, woodland mask only | yes (shore) |
| 3 | **Sunken Sanctuary, three plates** | underwater 1674x939; shoreline 1672x941; surf 1675x939 | `reference/10G.7/sunkenSanctuary/` | none | none |
| 4 | **Tournament Grounds** (refinement to the Kingdom standard) | 1672x941 | `reference/10G.7/tournament/` | none (code) | yes |
| 5 | **Homestead seasons** (spring, autumn, winter) | 3 x 1672x941, cut through five masks | `reference/10G.7/homestead_seasons/` | the point of the session | yes |
| 6 | **Animated water** (frame sequences, not stills) | atlas 1536x448 as 7 rows | `reference/10G.7/water/` | n/a | none |

Order rationale: Grove and Spring share a pool and a descent, so they go first and set the oak and water language for everything after; the Coast depends on it for woodland; the Sanctuary plates are independent; the Homestead seasons are cut from the approved summer master and can run any time. The approved **Homestead, Kingdom and panorama** compositions are inputs, not outputs: they are not repainted.

## Rules for every session

- Attach the scene folder's `01_*` master (the exact shipped pixels), the two `overlay_*.jpg` references, and the owner Style C references (Homestead cottage and oaks, Kingdom panorama).
- Output size is exact; never resize or crop afterwards. RGB, no alpha, no frame.
- `mask_protected_landmarks_*.png` marks what may not move (white); `mask_animation_regions_*.png` marks water (R), actor slots (G) and other animated or occluding regions (B). Landmarks must stay within 2 px.
- Generation tools may not honour masks. After generation we composite the original back inside protected areas where needed, then run `reference/10G.4A/registration/register_plate.py <plate> --check` for landmark shifts. Plates that fail are regenerated, not patched.
- Do not bake anything the engine draws: ripples, foam, animals, people on animal-only scenes, smoke, snow, frost, rain.

## Ancient Grove

Folder: `reference/10G.7/grove/` (`geometry.json` has every coordinate; `PROMPT.txt` is the prompt below).

| Item | Value |
|---|---|
| Source paintings | `01_master_current_acrylic_1671x941.png` (1671x941, from `art/acrylic/hollow.webp`); `02_original_protected_1671x941.png` (1671x941, from `art/grove/hollow.png`) |
| Output | 1 image, 1671x941 RGB |
| Protected landmarks | 8 points in `geometry.json` + `mask_protected_landmarks_*.png`: art/grove/approved.sha256 (engine/build.py refuses a changed original; the new plate registers as art/acrylic/hollow.webp via register_plate.py); 21 moving canopy crowns sit on foliage clusters; 4 botany attachments need quiet soil/moss; 7 actor slots need unobstructed backdrops |
| Animation regions | 31: 21 canopy, 8 slot, 2 water |
| Transitions | entry: coast (grove-route, 10 s) and tapestry/overview (10 s). exit: ancientSpring (8 s) through the dive entry [580,306] u800 = [1211,640] native; coast (10 s); sunkenSanctuary (6.4 s) |
| Seasonal layers | none. day, dusk, night and seasons are applied in code (tone, leaf fall, snow traces); paint the plate as a calm summer day; no seasonal repaint is requested |
| Humans allowed | **no** |

- Existing full brief: reference/10G.4A/grove-package/BRIEF.md (kept; this package adds the correspondence masks).
- Current plate was accepted as the woodland benchmark in 10G.5; the owner now wants it repainted to the Homestead standard, so the Homestead oak bark and leaf language is the reference.

**Prompt**

```text
Traditional palette-knife acrylic painting in the owner's Style C: thick directional knife strokes, pronounced impasto ridges on lit edges, layered natural colour with warm and cool shifts, match the approved Homestead (stone cottage, mature oaks, heavy bark) and Kingdom panorama in brush scale and light. Repaint the Ancient Grove forest hollow: hollow oak with arch opening and nest knot (left), small cascade running from the distant clearing into a dark green pool (centre right), fallen log with bracket fungi, mossy roots, ferns, mushrooms. Warm light from the distant clearing and through the upper canopy, cool shade under the oak, as in the master plate. Oak leaves lobed and layered in thick knife strokes with separated sunlit clusters (21 clusters must stay readable with sky or dark gaps between them). Bark ridges heavy and curved. Quiet moss or soil at the four marked botany spots; calm water with no ripples; open backdrops at the seven actor slots. Output exactly 1671 x 941 px RGB. Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, people (unless the scene allows them), animals, boats or birds (the engine draws them), no baked ripples, foam trails, reflections of actors, smoke or snow. No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.
```

## Ancient Spring (with the pond approach plate)

Folder: `reference/10G.7/ancientSpring/` (`geometry.json` has every coordinate; `PROMPT.txt` is the prompt below).

| Item | Value |
|---|---|
| Source paintings | `01_master_current_acrylic_1674x939.png` (1674x939, from `art/acrylic/ancientSpring.webp`); `02_pond_approach_plate_1672x941.png` (1672x941, from `art/journeys/pondApproach.webp`); `03_pre_acrylic_original_1674x939.png` (1674x939, from `art/depths/ancientSpring.webp`) |
| Output | 2 images: Spring 1674x939 RGB, pond approach 1672x941 RGB |
| Protected landmarks | 3 points in `geometry.json` + `mask_protected_landmarks_*.png`: pairs with the Grove: same pool, same palette of dark green water and umber; 18 animation regions (open-water lanes, shore windows) from engine/spring-survey.mjs; springReeds, springRushes, springLily sprites are drawn over the plate at fixed anchors |
| Animation regions | 18: 5 animation, 10 slot, 3 water |
| Transitions | entry: grove (8 s) at dive entry [580,306] u800 of the Grove view; the descent crosses pondApproach (1672x941) before the underwater plate. exit: grove (6.4 s), coast, tapestry |
| Seasonal layers | none (underwater); the pondApproach plate shows the Grove pool surface: summer foliage only, seasons in code |
| Humans allowed | **no** |

- approach_plate_use: engine/underwater.mjs surfacePassage: pondApproach drawn at 800x450, panned up (u*69 units), pond water marks [row,x,y,w,h] u800: [5,600,115,26,32] [5,652,109,45,49] [6,625,134,91,9] [4,374,174,192,12] [3,551,192,157,14] [4,401,246,218,10] [3,507,307,184,13]
- underwater_framing: underwater.mjs:295 draws the plate at scale 1.16 - .022 x remaining about the centre; the outer ~7% is never visible: keep it painted but plain
- Treat Grove, pondApproach and Spring as one coordinated set: same pigment and brush scale; generate in one session.

**Prompt**

```text
Traditional palette-knife acrylic painting in the owner's Style C: thick directional knife strokes, pronounced impasto ridges on lit edges, layered natural colour with warm and cool shifts, match the approved Homestead (stone cottage, mature oaks, heavy bark) and Kingdom panorama in brush scale and light. Repaint the Ancient Spring underwater scene (clear green-gold water seen from below the surface, sunlight shafts from above, sandy and mossy bed, lily stems and pad undersides, reeds, stones) at exactly 1674 x 939 px, and the pond approach plate (the Grove pool seen at the waterline, surface above, plants below) at exactly 1672 x 941 px. Keep every stone, bed contour, lily root, shore line and open-water lane where the master puts it. Calm water: no caustic lines, fish, bubbles or ripples (the engine draws them). Both plates share one pigment family with the Ancient Grove. Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, people (unless the scene allows them), animals, boats or birds (the engine draws them), no baked ripples, foam trails, reflections of actors, smoke or snow. No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.
```

## Untamed Coast (fold plate and seasonal plates)

Folder: `reference/10G.7/coast/` (`geometry.json` has every coordinate; `PROMPT.txt` is the prompt below).

| Item | Value |
|---|---|
| Source paintings | `01_master_summer_fold_1672x941.png` (1672x941, from `gallery/fold.png`); `02_season_spring_1672x941.png` (1672x941, from `engine/spring.webp`); `03_season_autumn_1671x941.png` (1671x941, from `engine/autumn.webp`); `04_season_winter_1672x941.png` (1672x941, from `engine/winter.webp`) |
| Output | 4 images, 1672x941 RGB: summer master, spring, autumn, winter (not 1671 wide) |
| Protected landmarks | 6 points in `geometry.json` + `mask_protected_landmarks_*.png`: Layer 2 Homestead cottage cut-out box [770,444,1452,808] (hsCoast) and wear cells; mill with wheel (clip M430 390 H485 V460 L430 450Z) and bridge, roofCuts (engine/homestead-art.mjs); river runs and estuary water marks (engine/coast-motion.mjs, water.mjs); canopy crown sites (19) on foliage; standing-stone ridge anchor [551,98] |
| Animation regions | 28: 3 animation, 19 canopy, 1 occlusion, 4 seasonal, 1 slot |
| Transitions | entry: tapestry (4.8 s) via the Fold chain anchors [450,283] -> [575,237]; homestead (4.8 s). exit: homestead via the chain to [570,54]; grove (10 s) ridge [551,98]; sunkenSanctuary (7.4 s) dive entry [167,246] u800 = [350,514] native, crossing shorelineApproach then surfApproach |
| Seasonal layers | spring, autumn, winter plates (same size, same composition as the summer master). woodland.mjs blends season plates ONLY inside mask_season_woodland (4 polygons, 10 px feather, minus the 51x21 clear rect at [598,135] u800); everything else is the summer master. Generate each season as a full plate for fidelity; only the woodland mask region is used. Winter = bare dormant branches, NO snow (snow is a code overlay) |
| Humans allowed | yes |

- sanctuary_dive_u800: [167, 246]
- The cottage in this plate is the Layer 2 benchmark: keep it pixel-exact (composite the original back inside the cottage box after generation).
- autumn.webp is 1671x941 today (one pixel narrow); the replacement must be 1672x941.
- **memory**: each season plate is a full 1672x941 image resident in memory today; see 10G7 memory note: deliver seasonal repaints so they can be cropped to the mask bounding box

**Prompt**

```text
Traditional palette-knife acrylic painting in the owner's Style C: thick directional knife strokes, pronounced impasto ridges on lit edges, layered natural colour with warm and cool shifts, match the approved Homestead (stone cottage, mature oaks, heavy bark) and Kingdom panorama in brush scale and light. Repaint the Untamed Coast valley (fold plate): sea and cliffs on the left, estuary and river with mill and stone bridge, the Fold cottage on the hillside, woodland, meadow and roads. Keep the composition, coastline, river course, mill, bridge and cottage exactly; repaint only surface paint to the Homestead standard (heavy knife foliage, textured meadow, ridged cliff faces). Warm low sun from the upper left. Deliver four 1672 x 941 px images in one session with identical composition: summer, spring (fresh pale green, blossom), autumn (rust, ochre, thinning), winter (bare branches visible, dormant grass, NO snow). Only the woodland areas differ between seasons. Leave the cottage area unpainted-identical to the master. Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, new people, animals, boats or birds (the engine draws them), no baked ripples, foam trails, reflections of actors, smoke or snow. No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.
```

## Sunken Sanctuary (three plates)

Folder: `reference/10G.7/sunkenSanctuary/` (`geometry.json` has every coordinate; `PROMPT.txt` is the prompt below).

| Item | Value |
|---|---|
| Source paintings | `01_master_underwater_1674x939.png` (1674x939, from `art/depths/sunkenSanctuary.webp`); `02_shoreline_approach_1672x941.png` (1672x941, from `art/journeys/shorelineApproach.webp`); `03_surf_approach_1675x939.png` (1675x939, from `art/journeys/surfApproach.webp`); `04_pre_6c_original_1674x939.png` (1674x939, from `art/depths/originals/sunkenSanctuary.pre-6c.webp`) |
| Output | 3 images RGB: underwater 1674x939, shoreline approach 1672x941, surf approach 1675x939 |
| Protected landmarks | 3 points in `geometry.json` + `mask_protected_landmarks_*.png`: channel, ruins, reef, distant water, octopus den, crab flat and seahorse bed slots (17 regions); kelp, reef grass, fan, anemone and arch algae sprites at fixed anchors; open channel leading toward the arches; no people, boats or divers |
| Animation regions | 17: 6 animation, 7 slot, 4 water |
| Transitions | entry: coast dive entry [167,246] u800 (7.4 s): shorelineApproach (1672x941) zooms 1 -> 1.91 with pan (-38,-56)*push, then surfApproach (1675x939) crosses the surface, then the underwater plate. exit: coast (7.4 s), tapestry/homestead/grove/east/kingdom/tournament/overview/ancientSpring (6.4 s) |
| Seasonal layers | none (ocean, no seasons) |
| Humans allowed | **no** |

- shoreline_water_marks_u800: [0,522,157,160,12] [0,679,170,160,13] [1,509,207,138,21] [1,631,214,145,18] [2,255,263,125,13] [2,298,324,124,18] [3,493,279,182,12]
- surf_water_marks_u800: [0,210,69,138,26] [0,407,55,214,33] [1,623,68,139,17] [3,344,104,245,12] [4,458,138,163,15]
- underwater_framing: plate drawn at scale 1.16 - .022 x remaining about the centre; outer ~7% hidden
- Never acrylic: the three plates read photographic beside every other plate and are the largest style gap.
- These three plates are the "three associated plates": underwater (1674x939), shoreline (1672x941), surf (1675x939). The pre-6C original is a rollback only.

**Prompt**

```text
Traditional palette-knife acrylic painting in the owner's Style C: thick directional knife strokes, pronounced impasto ridges on lit edges, layered natural colour with warm and cool shifts, match the approved Homestead (stone cottage, mature oaks, heavy bark) and Kingdom panorama in brush scale and light. Repaint three coordinated plates of one place in the same pigment and brush scale, one session: (1) the Sunken Sanctuary underwater plate with sunken arches, open channel, reef and ruins, exactly 1674 x 939 px; (2) the shoreline approach above water at the coast, exactly 1672 x 941 px; (3) the surf approach just under the surface, exactly 1675 x 939 px. Keep each plate's composition: arches, channel, reef, ruins, shoreline, rocks and horizon where the masters put them. Underwater: teal and blue-green glazes, filtered sunlight from above, warm sand highlights, horizontal knife sweeps in water, crisp ridges on stone. Keep the outer 7% of the underwater plate painted but plain. No fish, kelp sprites, divers, foam trails, bubbles or caustic lines (drawn by the engine). Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, people, animals, boats or birds (the engine draws them), no baked ripples, foam trails, reflections of actors, smoke or snow. No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.
```

## Tournament Grounds

Folder: `reference/10G.7/tournament/` (`geometry.json` has every coordinate; `PROMPT.txt` is the prompt below).

| Item | Value |
|---|---|
| Source paintings | `01_master_current_acrylic_1672x941.png` (1672x941, from `art/acrylic/tournament.webp`); `02_original_protected_1672x941.png` (1672x941, from `art/medieval/Sunlit Medieval Tournament Valley.png`) |
| Output | 1 image, 1672x941 RGB |
| Protected landmarks | 18 points in `geometry.json` + `mask_protected_landmarks_*.png`: castle roofs and keep anchor [617,76] (u800); lit windows (valley-motion.mjs); grandstand, lists and flag anchors drawn by engine/grandstand.mjs; heron bank / stream water marks (water.mjs tournament set); 10G.3E: unresolved contrast concerns near the old bridge in the Kingdom plate; keep the bridge identical to the Kingdom plate |
| Animation regions | 13: 11 animation, 1 canopy, 1 occlusion |
| Transitions | entry: kingdom (keep chain) anchors [502,110] -> [687,83] -> [617,76]; tapestry (3.6 s). exit: kingdom, east, overview, tapestry |
| Seasonal layers | none requested. seasons, weather and time of day are code overlays on the Kingdom family of plates; paint a sunlit late-spring/summer day |
| Humans allowed | yes |

- Refinement, not a reimagining: the Kingdom panorama is a benchmark and the Tournament plate must read as the same valley and the same castle.
- Open owner verdict from 10G.3E; the repaint is the proposed answer.

**Prompt**

```text
Traditional palette-knife acrylic painting in the owner's Style C: thick directional knife strokes, pronounced impasto ridges on lit edges, layered natural colour with warm and cool shifts, match the approved Homestead (stone cottage, mature oaks, heavy bark) and Kingdom panorama in brush scale and light. Refine the Tournament Grounds valley painting to match the Kingdom benchmark: same castle on its hill, same village and stream, tournament field with lists and pavilions in the foreground, flowering verge at left, oak and pasture. Keep every building, tent footprint, fence, path and tree position; raise the paint surface to the Kingdom's loaded knife texture and warm golden light. Match the castle and bridge pixel-for-pixel in design with the Kingdom plate (same towers, same roofs). Output exactly 1672 x 941 px RGB. Leave flags, riders, horses and smoke out (drawn by the engine). Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, people, animals, boats or birds (the engine draws them), no baked ripples, foam trails, reflections of actors, smoke or snow. No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.
```

## Forgotten Homestead: spring, autumn and winter

Folder: `reference/10G.7/homestead_seasons/` (`geometry.json` has every coordinate; `PROMPT.txt` is the prompt below).

| Item | Value |
|---|---|
| Source paintings | `01_master_summer_yard_1672x941.png` (1672x941, from `art/homestead/acrylic/yard.webp`); `02_cottage_cutout_protected_994x576.png` (994x576, from `art/homestead/acrylic/cottage.webp`) |
| Output | 3 images, 1672x941 RGB: spring, autumn, winter |
| Protected landmarks | 3 points in `geometry.json` + `mask_protected_landmarks_*.png`: Layer 2 Homestead cottage and its wear cells; gate, wall, door, pond geometry (protected by 10G.4B.1 validation: 0 pixels outside the verge); 19 moving crowns (sample sites in geometry.json) remain on foliage in spring, summer and autumn; in winter they sit on branch tips |
| Animation regions | 27: 20 canopy, 3 occlusion, 1 slot, 3 wear |
| Transitions | entry: coast via the Fold chain to [570,54] u800 (4.8 s). exit: coast (4.8 s), tapestry (6.2 s) |
| Seasonal layers | three repaints (spring, autumn, winter) of the SEASONAL SURFACES ONLY: canopy_left_oak, canopy_right_oak, background_tree_and_hill, lawn, garden_beds_and_ivy (masks included, plate px, indicative polygons drawn on the master; adjust before compositing) |
| Humans allowed | yes |

- The summer master is the governing artistic benchmark and is not repainted.
- Polygons are indicative: drawn by eye over the master (grid view); the generator output is cut with soft masks, so small errors do not show.
- **unchanged_in_every_season**: cottage stonework, roof tiles, chimney, door, windows, gate, stone wall, trunk bases, path, sea and sky, pond outline (M639 413 Q685 406 738 395 L800 388 V440 L737 443Z u800), the foreground verge (separate seasonal overlays exist: verge-spring/autumn/winter.webp)
- **weather_compat**: snow, frost, wetness and puddles are code overlays (engine/traces.mjs reads the plate luminance and the verge alpha): the winter plate must contain NO snow, frost or ice and no wet sheen; autumn and spring must contain no rain. Time-of-day tone, dusk, night and wind sway are code (crown sampling sites listed in geometry.json).
- **foliage_rule**: tree identities and branch structure fixed: spring = bud-break leaves lighter and sparser; autumn = rust, ochre, gold with thinning; winter = leafless, the same limbs and fork positions visible against the sky (paint the branches hidden under summer leaves consistently), dormant straw lawn with moss left green
- **delivery**: return each season as a full 1672x941 image; the pipeline composites it through the masks and stores only the masked bounding rectangles (about 40% of the plate) to avoid another full-plate allocation

**Prompt**

```text
Traditional palette-knife acrylic painting in the owner's Style C: thick directional knife strokes, pronounced impasto ridges on lit edges, layered natural colour with warm and cool shifts, match the approved Homestead (stone cottage, mature oaks, heavy bark) and Kingdom panorama in brush scale and light. Using the attached summer Homestead master as the exact reference, produce three seasonal versions of the same painting (spring, autumn, winter), each exactly 1672 x 941 px, same camera, same cottage, gate, wall, pond, path, sky and trunks, pixel-identical outside the foliage, lawn and garden. Spring: bud-break light green oak leaves, fresh meadow grass, early flowers. Autumn: rust, ochre and gold oak leaves, some bare gaps, straw-green lawn, late flowers. Winter: leafless oaks with the same limbs and forks visible, dormant straw lawn, bare garden beds, ivy thin but alive. Same warm midday light. Winter must NOT contain snow, frost, ice, wet ground or puddles (the engine adds these). Heavy palette-knife texture identical to the master. Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, people (unless the scene allows them), animals, boats or birds (the engine draws them), no baked ripples, foam trails, reflections of actors, smoke or snow. No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.
```

## Homestead seasonal layers: which surfaces change

Not three full paintings: three repaints of **five surfaces**, cut through masks (`mask_season_*.png`, plate px). Everything else stays the approved summer master pixel for pixel.

| Surface | Mask | Spring | Autumn | Winter | Notes |
|---|---|---|---|---|---|
| Left oak crown | `canopy_left_oak` | bud-break, pale green, sparse | rust, ochre, gold, some gaps | leafless; same limbs and forks | trunk base excluded; 10 of the 19 sway-crown sites |
| Right oak crown | `canopy_right_oak` | as above | as above | as above | trunk excluded |
| Background tree and left hill | `background_tree_and_hill` | fresh green | olive-gold | dormant brown-green | distant, low detail |
| Lawn | `lawn` (pond cut out) | fresh bright | straw-green | dormant straw, moss green | **no snow, frost, wet sheen**: `traces.mjs` adds them from this luminance |
| Garden beds and ivy | `garden_beds_and_ivy` | early flowers | late flowers, red ivy tips | bare beds, thin ivy | door, windows, wall stones unchanged |

Already seasonal and reused: the foreground verge (`verge-spring/autumn/winter.webp`, 10G.6). Time of day, dusk, night, wind sway, rain, wetness and snow cover remain code layers on the existing environment state; no per-season weather art is requested.

## Animated water and atmosphere: the exact sequences to replace

Only **one** asset in the whole engine is a frame sequence: the water atlas `art/water/water.png` (1536x448, 16 columns x 7 rows of **96x64** cells; engine reads `drawImage(atlas, frame*96, row*64, 96, 64, ...)` and crossfades each frame into the next, so the loop must close). The originals are extracted, one strip and one preview loop per row, in `reference/10G.7/water/` (`sequences.json` has the data; `atlas_on_dark.png` shows the whole atlas).

| Row | Name | Frames | Cell | Period | Movement the engine applies | Loop requirement | Used by (marks) |
|---|---|---:|---|---:|---|---|---|
| 0 | rolling-ridges | 16 | 96x64 | 6.4 s (x1 +/-17%) | drifts sideways (sinusoidal, about 5.5% of the stamp width) and lifts about 13% of its height; opacity .5-1 with frame; height x1.57 | frame 15 flows into frame 0 | coast 10, cloth 6, panorama 1 |
| 1 | breakers | 16 | 96x64 | 4.9 s (x1 +/-17%) | drifts sideways; opacity sin^2 over the frame; height x1.28; also the sea beyond the gate | frame 15 flows into frame 0 | horizon 12, coast 5, cloth 3, panorama 1 |
| 2 | wash | 12 | 96x64 | 5.8 s (x1 +/-17%) | drifts sideways, lifts 34% of its height (foam shelf) | frame 11 flows into frame 0 | coast 4, cloth 2, creek 1 |
| 3 | sun-columns | 16 | 96x64 | 7.7 s (x1 +/-17%) | travels along a surveyed run from start to end, two staggered patches, fades in and out (sin^2); on pond and puddle slides about 11.5% of its width | frame 15 flows into frame 0 | kingdom 6, panorama 7, pond 4, puddle 2, tournament 2 |
| 4 | calm-panels | 11 | 96x64 | 10.6 s (x1 +/-17%) | as sun-columns (run travel) and as pond reflection panels | frame 10 flows into frame 0 | kingdom 6, pond 7, puddle 3, panorama 1, tournament 1 |
| 5 | creek-steps | 12 | 96x64 | 1.91 s (x1 +/-17%) | DESCENDS: two overlapping streams fall past each rock lip, vertical travel 49% of the stamp height, reset at zero opacity | frame 11 flows into frame 0 | kingdom 6, creek 6, panorama 2, coast 1 |
| 6 | pour | 12 | 96x64 | 1.33 s (x1 +/-17%) | DESCENDS faster, same two-stream waterfall treatment | frame 11 flows into frame 0 | kingdom 5, coast 4, cloth 3, creek 2, panorama 1, tournament 1 |

- **Total 95 frames.** Source sheets for the original frames ("Everloom Coastal Ocean / Grove Water Animation Sheet") are outside this repository; the atlas rows are the only copy here, at 96x64.
- **Replacement spec**: RGBA, each frame centred in its cell, soft elliptical alpha fading to zero before the cell edge (no banks, labels, hard edges); fixed camera; consecutive frames differ slightly in the movement direction of that row (ridges and breakers drift left-to-right-and-back, sun and calm panels shimmer in place, **creek steps and pour fall top to bottom**); identical palette and highlight positions across frames (no flicker); last frame matches the first. Deliver at 96x64 for zero engine change; a 2x atlas (192x128) is better quality and needs the two literals `96`/`64` in `engine/water.mjs` (and the `1536` width) changed: a small, separate decision.
- **Palette**: rows 0 to 2 and 3 coastal blue-green (Coast, panorama, Kingdom); rows 4 to 6 also serve the Grove pond and creek (dark green) via `water('pond')` and `water('creek')` in `engine/moonlight.mjs`: if the Grove is repainted dark green, a second atlas variant is needed (engine takes the atlas as one argument; a second atlas is a small change, not made here).
- **Do not substitute stills**: the library water sheets (10G.4B, 10G.6) are single frames and cannot fill these rows.

**Atmosphere is not an animation sequence.** Clouds (`art/atmosphere/clouds.webp`, 12 sprites on a 1600x485 sheet), the chimney plume (`art/medieval/plume.png`, one 150x143 sprite) and the lights sheet are single sprites that the engine drifts, scales and fades in code. Nothing to supply as frames. Originals are copied to `reference/10G.7/atmosphere/`. Replace them only as a matched set with the repaints above (same light direction and palette).

## Memory regression: 103 MB to 157 MB (performance concern, logged)

| Build | JS heap after load and first Homestead frame (headless, 3 runs) |
|---|---|
| 10G.4B.1 checkpoint | 103 MB |
| 10G.6, seasonal verges loaded and used | 157 MB |
| 10G.6 variant: seasonal verges loaded but **never drawn** (cross-fade canvas removed) | **157 MB** |

**Finding.** The increase is pure residency: `loadPaintings()` decodes every registered image at start, so the three seasonal verges are decoded and held simultaneously with the summer one. The cross-fade canvas (one extra 1672x941 surface) is not the cause. Each full-size RGBA image costs about **18 MB** in this measure (about 3x its raw 6.3 MB; the multiple is not diagnosed). Duplication: the four verges are the same footprint, each occupying only **34% to 38%** of its image (non-empty rows start at y 480 to 535 of 941), so about **62% of each image is transparent padding** (about 30 MB recoverable by cropping the three seasonal files to their bounding box).
**Same pattern already exists**: the Coast ships spring, autumn and winter as three full-plate images next to the summer plate (`engine/{spring,autumn,winter}.webp`), all resident, though blended only inside a mask covering about a third of the plate. The package keeps that in mind: the 88 registered images total about 284 MB of raw decoded RGBA (the two largest atlases are 14 MB and 13 MB).
**Rules for the remaining destinations (not applied retroactively):** (1) a replacement plate **replaces** its predecessor in the artwork map; old and new are never shipped together; (2) seasonal repaints are stored as cropped RGBA rectangles of their masks, not full plates (Coast woodland and Homestead masks cover 35 to 40%); (3) only the active season and its neighbour may be decoded (load on demand, release the rest); (4) any new image over 3 MB decoded needs a stated reason. **Deferred:** implementing lazy loading and cropping, and a TV-class measurement, wait until the visual overhaul is complete (owner direction). Register: `10G5_DEFERRED_BUGS.md` DB-15 (raised).

## After generation (our side, per scene)

1. Verify exact size and mode. 2. Composite originals back inside protected areas (cottage box, mill, Layer 2 art). 3. `register_plate.py <plate> --check`: landmark edge shifts. 4. Render with the existing harness (`reference/10G.4B.1/render.js`, fresh pages) for day, sunset, night, four seasons, rain, snow request. 5. Check actor slots, canopy crowns, botany attachments and water regions with the overlays. 6. Owner visual approval before any `art/` file is replaced; originals and rollback paths are listed in each `geometry.json`.

## Index of files

`reference/10G.7/`: `package.py`, `scenes.py`, `water_sequences.py`, `document.py` (the generators; they only read existing registries `spec.py`, `registry.json`, `annotated/`, `shared/transitions/`); one folder per scene with masters, overlays, masks, `geometry.json`, `PROMPT.txt`; `water/`; `atmosphere/`; `index.json`.

## Session 1 package (Grove, pond approach, Spring)

`reference/10G.7/Everloom_Session1_Grove_Spring.zip` (48 MB, 37 files; built by `reference/10G.7/session1.py`, folder `reference/10G.7/session1/`). Contains for each of the three paintings its own master, its own `PROMPT.txt`, landmark and animation overlays, protected-landmark and animation-region masks, and `geometry.json`; plus the approved Homestead (`yard.webp`, stand-in for the owner's screenshot, which is not in the repository) and Kingdom benchmarks, the five woodland sheets as style references, and a README with generation order (Grove, pond approach, Spring). The pond approach was previously bundled with the Spring prompt; it now has its own prompt, geometry and a water-mark overlay (marks from `engine/underwater.mjs`). Note: the Spring master carries a decorative border, so its prompt says not to reproduce it. Nothing generated; no production file changed.
