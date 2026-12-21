# 10G.4B.1 Homestead refinement

Scope: close-up Homestead only (view `homestead`, depth 2). Status: **implemented, requires visual review**.

## What changed in production (rollback in one line each)

| Change | Files | Rollback |
|---|---|---|
| New foreground verge (offline composite from the material library) | `art/homestead/acrylic/verge.webp` (new, 0.76 MB), `engine/artwork.mjs` (+1 line), `engine/build.py` (study PNG skipped when a registered image replaces it) | delete the `"verge"` line in `engine/artwork.mjs`. `study/art/verge.png` is untouched and is used again |
| Inhabitants suspended in the close-up | `engine/homestead-art.mjs` (`homesteadRefinement.suspendInhabitants`), `engine/renderer.mjs` (one condition around `paintPeople` at depth 2) | set `suspendInhabitants=false` |

Nothing else in production changed. Root `index.html` and `sw.js` are not rebuilt: that is a release step after owner review (`python3 engine/build.py <out>`).

## Inhabitants
The people and their work props (they share one call, `paintPeople`) are not painted in the close-up. Population, household routines, civilization state, works crews, history, character definitions, atlases, paths, wildlife, hearth and weather are untouched. The coast and every other destination still paint people. Measured: the simulation's actor list is identical across shipped, suspended and refined builds in all 17 test scenes (including 4 with actors on stage).

Deferred, not fixed here: locomotion and foot-sliding, bench scaling, character placement. These were reported by the owner; I did not reproduce or measure them in this stage. They belong to the deferred population overhaul.

## Foreground vegetation
15 placements of 14 library materials (prepared, no concerns, none quarantined): `veg.fern-green-small` (x2), `veg.fern-autumn-orange`, `veg.broadleaf-green`, `veg.broadleaf-green-small`, `veg.grass-tuft-green-b`, `veg.grass-tuft-green`, `veg.grass-tuft-long`, `veg.lavender-clump`, `veg.shrub-low`, `veg.ivy-trail`, `veg.moss-mound-a`, `veg.daisy-white`, `veg.primrose-white`, `veg.buttercup-yellow`. Plan: `verge/placements.json`. Rebuild: `python3 reference/10G.4B.1/verge/compose.py art/homestead/acrylic/verge.webp`.

- Same 1672x941 RGBA contract and registration as the old verge, so occlusion, the snow/wet trace mask (which reads the verge alpha) and the clip at y=295 behave as before.
- The engine squashes the overlay vertically, so each sprite is pre-stretched by the inverse once (single Lanczos resample, premultiplied alpha). No sharpening, smoothing or recolouring. The only tonal change is a per-sprite multiply of 0.72 to 0.92 to keep the foreground in woodland shade (recorded per placement).
- Tallest foliage stays at or below the old verge's tallest stem; the pond polygon is 0.00% covered.
- Pond-edge reeds: the library has no reed sprite, so the painted pond reeds on the plate stay. Logged as a supplemental-art need.
- The foreground is static across seasons, as the old verge was. Seasonal variants (autumn, winter) are a 10G.6 item.

## Evidence
`validate.py` renders three builds in fresh pages (shipped, inhabitants suspended, suspended plus new verge) for 17 scenes (day, sunset, night, four seasons, rain, snow, maintained, abandoned, reconstruction, restored, four household cases) and checks: shipped to suspended changes only people pixels; suspended to refined changes nothing outside the union of the old and new verge alpha (0 pixels in every scene); simulation actors identical. Result: PASS (`validation.json`). `check.py`: 13 checks (placements resolve, no quarantined material, reproducible bit for bit, contract, pond clear, rollback file untouched). Engine tests: 17 pass in `homestead-art.test.mjs`.

Previews (before left, after right): `previews/day.jpg`, `sunset.jpg`, `night.jpg`, `spring.jpg`, `summer.jpg`, `autumn.jpg`, `winter.jpg`, `household.jpg`, `rainfull.jpg`, `snowfull.jpg`, `foreground-detail-day.jpg`.

## Limits, said plainly
- The harness cannot produce real snow cover (cover builds from world history), so the snow-on-verge mask path is verified by contract (the same alpha mask), not by a frame. The wet/rain frame differs from shipped only inside the verge.
- Style: the sprites are brighter and more saturated than the plate's foreground; shading reduces it but the foliage reads cleaner and fresher than the plate. This needs the owner's eye.
- No frame-rate or load-time measurement was possible here (headless software rendering).
