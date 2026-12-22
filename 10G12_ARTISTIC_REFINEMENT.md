# 10G.12 — Tapestry-wide artistic refinement: status and production queue

**Status: partly done with existing assets and engine; the rest is blocked on painted artwork that cannot be made in this environment. Nothing merged or published. No production painting changed.** Acceptance: none claimed.

## Done (priority 1 and part of 2)

### 1. Kingdom foreground whitewater: restored (`engine/water.mjs`, `engine/kingdom.mjs`)
**Root cause (diagnosed, not guessed).** The animated foam is a set of registered stamps (`waterPatches.kingdom`, rows 5–6) and ripple runs (`currents.kingdom`), authored in 10C against the *original* Kingdom painting. The acrylic repaint (10G.3E) kept the rapids in the same place but painted much broader, brighter foam, including around the rocks. Only five tiny foam stamps (19–28 × 4–5 px in the 800-wide frame) covered it, and the downstream runs stopped at y≈375, above the new foam. So the painted foam read as stationary. Not a mask, ordering or eligibility fault: water is drawn after the clipped reflection and before actors, unchanged; the animation was running but covered under 5% of the painted white. Registration was not displaced by a repaint step; the repaint simply outgrew the old regions. The Grove and the mill wheel were not affected.

**Fix.** Measured the painted white from `art/acrylic/kingdom.webp` (cells with 30–60% white at u800 x 500–680, y 356–402) and added 14 foam/ripple stamps and 5 downstream runs in those cells, left of the rock at x≥660 so no foam is drawn on stone. Same system, same atlas, same timing; no new framework.
**Evidence.** Frame-difference energy in the lower-right water roughly doubled (≈2.5–3.4 → 5.9–6.3 mean grey levels per cell); motion map and recording: `reference/10G.12/recordings/kingdom_whitewater_after.gif` (16 frames). `engine/whitewater.test.mjs` pins coverage (≥12 foam stamps in the band, no gaps per 40 px, none on the rock).
**Other water spot-checked** by the same frame-difference method: Tournament river, Coast surf, Grove fall and plunge pool, Kingdom mill wheel (the wheel's motion shows clearly in the map) all move. Not re-verified: the panorama waterfalls and Sanctuary water this pass.

### 2. Clouds: library evaluated; warm-light gap closed with existing sprites
Finding: animated clouds already come from one function (`driftingClouds`) drawing the 12-sprite impasto atlas (`art/atmosphere/clouds.webp`, 10G.4D) in every sky destination, so the animated sprites are already one style. The remaining inconsistency is (a) the **painted clouds baked into the static plates** (Homestead, Coast, Panorama sky strips, Tournament and so on), which no engine change can restyle, and (b) sunrise/sunset/storm/night/fog variants (the atlas is only blue-lit cumulus, cirrus and band).
Done now: sunrise and sunset clouds are tinted from the same atlas (`warmClouds` in `engine/moonlight.mjs`): gold on lit faces, rose and lavender beneath, one atlas-sized canvas re-tinted only when quantised amber light changes (about four times a dusk), no extra pass. Check: `reference/10G.12/sky_overview_lighting.jpg`, `sky_coast_lighting.jpg` (daylight, sunrise, sunset, night). Night clouds already darken with the shared night grade; storm uses the existing slate multiply. Fog/mist unchanged.
Not done: indigo/silver night variants and heavier storm pigment (need either a re-tinted atlas or sprites), and the baked plate clouds.

## Blocked on artwork (not started; nothing faked)
I can only reuse, re-register or recolour existing pixels. More impasto in rocks, masonry, timber, foliage, coral, kelp, foreground grass and wildflowers means painting new pixels, which must come from the owner's image-editing workflow. A filter, sharpen or procedural texture is forbidden by the brief.

| Pri | Work | Package state |
|---|---|---|
| 3 | Tournament materials | **Ready**: `reference/10G.9/Everloom_Session4_Tournament_Grounds.zip` (originals, masks, protected geometry, prompts) |
| 4 | Kingdom materials | **New request needed** (below) |
| 5 | Whole-tapestry panorama | **New request needed** (below) |
| 6 | Sunken Sanctuary | **Ready**: Session 3 zip. Brief asks for review in daylight first: use the new Lighting menu |
| 7 | Untamed Coast | **Ready**: Session 2 zip |
| 8 | Homestead seasons, underwater | **Ready**: Session 5 zip (seasons), Session 3 (underwater) |
| 9 | Animated artwork reconciliation | After the repaints land; leaf, flag, smoke, seaweed and wildlife sprites are compared with the new plates then |
| – | Static-plate clouds | **New request needed**: one pass per plate, sky region only |
| – | Pond Approach / Ancient Spring | Awaiting owner choice and the original Pond 1C file and the frameless Spring (10G.11) |

### New requests (masked edits of existing paintings; nothing regenerated)
Common rules for every request: edit the supplied painting in place; output the same pixel size, RGB, frameless where the engine draws the border; change only the white area of the mask; Style C thick acrylic with directional palette-knife strokes, stronger in the foreground and softening with distance; no photorealism, airbrushing, sharpening or stamped repetition; do not move any landmark, edge or water outline; keep the Grove and the Homestead summer paintings as the benchmarks.
- **K1 Kingdom close-up** (`art/acrylic/kingdom.webp`, 1672×941): mask the foreground rocks, riverbank and wildflowers, exposed earth, bridge stonework, mill timber and stone, village roofs and castle masonry; exclude the water surface and foam (animated), the heraldic banner and every window. Landmark guide: `reference/10G.9/` landmark boxes. Integration: gate (`candidate_check.py kingdom`) then the existing `art/acrylic/register.sh` path; re-run the whitewater test and measure foam coverage again.
- **K2 Panorama** (`art/acrylic/panorama.webp`): foreground grass and wildflower clusters, canopy layering, fields, rock, masonry and roofs only; exclude coast, river and lake outlines, roads, settlement sites and every registered water region in `panorama-water.mjs`. Gate key `panorama` is not in `candidate_check.py`; add it when the file arrives.
- **C1 baked clouds** per plate (Homestead, Coast, Panorama sky strip, Tournament, Kingdom): sky mask only, same painting size; cumulus as sculptural pigment layers, cirrus as long palette-knife sweeps, no smooth airbrushed wisps; keep each cloud's position and silhouette so the animated sprites drift in front of a matching sky; never bake the sun disc, rainbow or storm into the plate.

## Performance and size
This pass adds: one atlas-sized canvas (1600×485 RGBA ≈ 3.1 MB decoded, created only during sunrise/sunset), 19 small water stamps, no assets. Bundle `index.html` grew by 3.8 KB since the lighting commit (40,947,900 → 40,952,351 bytes including the lighting work). Superseded assets: none yet.

## Not verified in this pass
Full Node sweep, the 4A/4B/10 reference checks after the final edit (run before the commit below), Panorama and Sanctuary water motion, any impasto comparison (no new paint exists).
