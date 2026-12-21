# 10G consolidated completion report

## 10G.7 update: coordinated repaint production package (preparation only)

Strategy change from the owner: stop patching materials into plates; produce whole coordinated repaints. [`10G7_VISUAL_PRODUCTION_PACKAGE.md`](10G7_VISUAL_PRODUCTION_PACKAGE.md) and `reference/10G.7/` hold, per scene, the exact shipped master(s), protected-landmark mask, animation/occlusion mask, overlays, transition entry and exit points, seasonal layers, exact output sizes and a concise prompt: Ancient Grove, Ancient Spring (with the pond approach plate), Untamed Coast (summer plus three season plates and the woodland mask), Sunken Sanctuary (three plates), Tournament Grounds, and the Homestead spring, autumn and winter repaints (five surface masks, no snow or frost baked in). Water: the one frame-sequence asset (95 frames, 7 rows of 96x64) is extracted with periods, movement and loop requirements; atmosphere has no frame sequences. Memory: 103 to 157 MB traced to eager residency of the seasonal verges (not the cross-fade) and logged as a performance concern with rules for later destinations. `reference/10G.7/check.py`: 82 checks pass. Nothing generated, nothing in `art/` or `engine/` changed.

## 10G.6 update: reconciliation and seasonal foreground (this checkpoint)

Status: **partially complete, requires visual review.** Not merged, not deployed, root `index.html` and `sw.js` not rebuilt (review builds were made in scratch space; the shipped bundle is a release step). Not a 100% result: see "Not done".

**Done**
- **Artwork reconciled** against every source ([`10G6_ARTWORK_RECONCILIATION.md`](10G6_ARTWORK_RECONCILIATION.md) / `.json`). Result: most of what 10G.5 listed as missing already exists. Of 17 manifest items: 6 covered, 3 partial, 1 retained, 1 done, 2 real gaps, 1 gap confirmed (Sanctuary plates), 2 blocked, 1 deliberately not pursued. Two of the three zips supplied (cloud sheets, stone/wood/earth atlas) are byte-identical to the 10G.4B sources. The two orange cat images are not in any supplied file, so nothing was registered.
- **New owner sheets prepared** (5 sheets: oak foliage by season, bark and roots, woodland floor, dappled light, forest water): 44 items, 38 prepared, 6 held back as `needs-matte` (bark and floor sheets are not transparent; 25% haze over a painted backdrop). `reference/10G.6/` (prepare.py, registry, library, unchanged sources, check.py: 27 checks pass).
- **Static summer foreground fixed**: three new Homestead verges (spring, autumn, winter) from library and oak-sheet pixels, selected by the existing Coast season clock (`coastalSeason`) and cross-faded between seasons. No new season system. Summer verge byte-identical; deleting the three artwork lines falls back to it.
- **Validation**: 17 fresh-page scenes rendered for the 10G.4B.1 checkpoint and for this build; 0 pixels changed outside the foreground region, simulation actors identical (`reference/10G.6/validation.json`, PASS). Before/after catalog: [`10G6_VISUAL_CATALOG.md`](10G6_VISUAL_CATALOG.md) (day, sunset, night, spring, summer, autumn, winter, rain, snow request; library contact sheets; a 11-frame foreground-through-the-year recording `reference/10G.6/previews/foreground_seasons.gif`).

**Measured**
- Bundle 39,007,950 to 40,223,245 bytes (+3.1%); the three verges are 292, 318 and 278 KB (near-lossless WebP, exact alpha).
- Load about 2.9 s before and after (headless software render, 3 runs each); first preview 550 to 609 ms; JS heap 103 to 157 MB (+54 MB, not profiled on a TV).
- Tests: 43 engine files, 287 pass, 1 fail; the same two timeouts and the same one failure as the baseline (`memory.test`, `settlements`, `intelligence`; see `10G5_DEFERRED_BUGS.md`). `homestead-art.test.mjs` 18 pass (one new). Checks: `10G.4A` 177, `10G.4B` 39, `10G.4B.1` 12, `10G.3C`, `10G.6` 27, all pass. `10G.4B/check.py` now skips supplied zip members that are not 10G.4B sources (the oak zip is 10G.6): no rule weakened.

**Not done, and why**
- **Grove, Coast, Spring, Kingdom, Tournament, Panorama plates unchanged.** The new oak, light and forest-water materials are prepared but not composited into plates: the 10G.4C pilot showed patches reading as pasted onto a painted plate, and the benchmark paintings are superior to a material composite. Per the brief, they are retained and documented.
- **Fold cottage perspective set: blocked.** The Homestead benchmark image is not in the repository or any supplied zip, so no perspective was invented.
- **Water animation: blocked** (stills only). **Sanctuary plates: genuine gap.** **Painted snow, storm and fog clouds: gaps.** Yard plate stays one season (DB-13).
- **Inhabitants stay suspended in the Homestead close-up** (render flag; the simulation still runs). Restoring them needs the population overhaul, not artwork.
- Real snow cover, sustained frame rate and TV behaviour were not reproducible here.

Branch `claude/confident-tesla-o1jnpb`. Not merged, not deployed. Root `index.html` and `sw.js` are **not rebuilt** (a release step, `python3 engine/build.py <out>`, after owner review). Honest summary: two visible refinements are implemented and need your eye (Homestead foreground and inhabitants, impasto clouds); the rest of the master assignment is either blocked by missing artwork, rejected after a test, or not attempted in this session. Nothing is marked complete merely because checks pass.

## Assignment matrix

| Stage | Status | One line |
|---|---|---|
| 10G.4B quarantine, material review | **Partially complete** | 48 flagged materials quarantined in the registry (`quarantine` record, check enforces it). Decisions for all 252: 204 implementation-approved, 12 repair-deferred, 36 rejected. None of the 48 was repaired (missing paint cannot be recovered). Catalog pages viewed: vegetation 1, water 1, terrain 1, atmosphere 1, trees, masonry, architecture, tiles, review. Not viewed: vegetation 2, water 2, atmosphere 2. Stroke scale measured for plates and sprites |
| 10G.4B.1 Homestead | **Implemented, requires visual review** | Inhabitants suspended in the close-up only; foreground verge replaced from the library |
| 10G.4B.2 supplemental material | **Blocked by missing artwork** | Inventory and priorities written; no generation capability, none claimed |
| 10G.4C Ancient Grove | **Pilot rejected, no change** | Library patches lowered the plate; see `reference/10G.4C/` |
| 10G.4D clouds | **Implemented, requires visual review** | 12 impasto cloud sprites inside the existing drift function; cooler palette than the plates |
| 10G.4E water | **Blocked by missing artwork** | Engine animates 7 frame sequences; library has stills only |
| 10G.4F whole-tapestry surfaces | **Not attempted** | No destination-by-destination pass was done. Candidate materials for oak, forest floor, dark water do not exist; terrain is orange-red |
| 10G.5 continuity | **Partially complete** | No shipped plate, landmark or animation anchor was changed (git diff shows only two new image files and six engine files). `register_plate.py --check` passes on the Grove. Cottage identity unresolved (below) |
| 10G.6 seasonal/environmental art | **Not attempted** | Known defect recorded below |
| 10G.7 sprite consistency | **Not attempted** | No sprite sheet was touched |
| 10G.8 final validation | **Partially complete** | Done: engine test sweep, isolation renders, bundle size, load time, heap. Not done: navigation, parallax, screensaver/TV, underwater transitions, save-compatibility beyond the existing tests, frame-rate |

## Completed refinements by destination
- **Homestead close-up**: foreground verge (15 placements of 14 library materials, `art/homestead/acrylic/verge.webp`); household and work props not painted (render only). Cottage, trees, walls, garden, pond, gate unchanged (0 pixels changed outside the verge region in 17 scenes).
- **All destinations with sky** (Homestead, Coast, Overview/Kingdom, Tournament): impasto clouds through `driftingClouds`.
- **Ancient Grove, Spring, Sanctuary, Kingdom, Tournament plates, Coast plate**: unchanged.

## Before and after
`reference/10G.4B.1/previews/` (day, sunset, night, spring, summer, autumn, winter, household, rainfull, snowfull, foreground-detail-day: before left, after right). `reference/10G.4D/previews/overview_sky_before_after.jpg`. `reference/10G.4C/pilot_trial.jpg`.

## Material library statistics and usage
252 materials (atmosphere 67, water 54, vegetation 42, masonry 36, trees 19, terrain 19, architecture 15). Decisions: 204 implementation-approved, 12 repair-deferred, 36 rejected; all 252 owner approval pending; 48 quarantined (`reference/10G.4B/decisions.json`). In production: Homestead verge 14 materials, clouds 12 materials (26 distinct, none quarantined). Everything else is unused.

## Rejected and unresolved assets
36 rejected (26 cut by the sheet edge, others cut through paint or too small), 12 repair-deferred (small neighbour cuts). List: `decisions.json`. The library's feathered `.blend` alphas leave a pale ring on dark plates (seen in the Grove trial) and need re-feathering before use.

## Remaining artwork requirements
Oak canopy clusters, hanging branches, woodland leaf litter, dark humus, curved bark and branch joints, exposed-root sprites, dark green forest-water reflections, dappled sunlight, field and crop textures, large cliff/mountain surfaces, underwater materials, snow/frost/ice, weathered banners, rubble, reed sprites, **water frame sequences per environment**, winter and autumn foreground variants, warm sunrise/sunset and storm clouds (`reference/10G.4B.2/README.md`, `reference/10G.4E_WATER.md`).

## Landmark continuity
Geometry untouched by construction and by test: the isolation renders show cottage, gate, steps, walls, trees and pond pixel-identical outside the verge in all 17 scenes. `register_plate.py hollow --check` on the shipped Grove: PASS.
**Canonical cottage:** the owner's Homestead screenshot is not in the repository or the session uploads, so I could not match it. By description (single chimney, terracotta tiles, stone, central wooden door, front window, side window) the match is the close-up yard painting served by `yard.webp` plus `cottage.webp` (artwork keys `yard`, `hsHomestead`). That is a match by description only, not confirmed against the screenshot. The coast, tapestry and panorama cut-outs were not touched, and cut-outs A to D were not chosen. If the screenshot is provided, a correspondence check can be run.

## Environmental animation and civilization
The simulation's actor list was identical across shipped, suspended and refined builds in 17 scenes (population, routines, history, works untouched). Clouds keep their weather, time and region inputs. The new foreground is static across seasons: it reads as summer in the autumn and winter frames (known defect; wind sway comes from the existing grass and meadow painters on top). Snow and wet traces use the verge's alpha as a mask, unchanged by contract, but the harness could not build real snow cover, so snow on the new verge is **not visually verified**.

## Performance (headless Chromium, software rendering, 3 runs x 2)
| | Shipped | Final |
|---|---|---|
| Packaged HTML | 38,057,266 B | 39,007,950 B (+950,684, +2.5%: verge 761 KB, clouds 240 KB, less the old embedded verge) |
| Page load to ready | 3.26 to 3.36 s | 3.11 to 3.33 s (within noise) |
| First Homestead preview | 0.63 to 0.68 s | 0.63 to 0.67 s |
| JS heap | 97 to 103 MB | 103 MB |
| Decoded art memory | verge 6.3 MB | verge 6.3 MB + clouds atlas 3.1 MB |
Not measurable here: sustained frame rate, television/screensaver performance, real GPU behaviour. No extra render pass was added (one `drawImage` per cloud, the verge is the same single draw).

## Validation results
`reference/10G.4B/check.py` 39 pass; `reference/10G.4A/check.py` 177 pass (registry regenerated for the two new artwork keys); `reference/10G.4B.1/check.py` 12 pass; `reference/10G.4B.1/validate.py` PASS on 17 scenes. Engine tests, 43 files, 120 s cap per file: shipped baseline 283 pass / 2 fail, this branch 286 pass / 1 fail. The same files fail in both (`intelligence` times out; `memory`, `settlements`); the only differences are +2 new passing tests and `persistence.test.mjs`, which failed on the baseline run and passed on this branch (looks flaky). No failing test was skipped or edited.

## Known defects
Foreground static across seasons; sprites brighter and cleaner than the plate foreground; clouds cooler than the plates and drift as whole shapes; no reed sprite (pond reeds stay as painted); library blend-alpha pale ring; `ter.*` orange-red palette; `recommended_scale` in the registry is the old heuristic (measured values are in `stroke_scale.json`).

## Deferred population work
Locomotion, foot-sliding, bench scaling and character placement defects (owner-reported; not reproduced or measured here). Suspension flag: `homesteadRefinement.suspendInhabitants`.

## Rollback
- Foreground: delete the `"verge"` line in `engine/artwork.mjs` (`study/art/verge.png` is untouched).
- Inhabitants: `homesteadRefinement.suspendInhabitants=false` in `engine/homestead-art.mjs`.
- Clouds: `impastoClouds.active=false` in `engine/moonlight.mjs`, or delete the `"clouds"` line.
- Everything: `git revert` the commits `803c324`, `f612014` and the final report commit; the branch started from `4bbe483`.

## Deployment readiness
Not ready to deploy: needs owner visual review of the Homestead foreground and the clouds, a decision on the seasonal foreground defect, root `index.html`/`sw.js` rebuilt for release, and (if wanted) the cottage screenshot for the identity check.

## Review artifacts
Homestead: `reference/10G.4B.1/README.md`, `previews/`, `validation.json`. Clouds: `reference/10G.4D/README.md`. Grove: `reference/10G.4C/README.md`. Water: `reference/10G.4E_WATER.md`. Materials: `reference/10G.4B.2/README.md`, `reference/10G.4B/decisions.json`, `reference/10G.4B.1/stroke_scale.json`, `reference/10G.4B/catalog/index.html`.
