# 10G.5 deferred bug register

No bug in this list was fixed in 10G.5. "Artwork blocker" items are solved by generation or integration in the queue; "Stabilization-later" items wait for the later stabilization assignment and do not block artwork production. Test results come from `node --test` runs in this container: memory 13 pass 1 fail, persistence 6 pass 0 fail, settlements and intelligence terminated at their time caps.

| ID | Type | Defect | Evidence | Area / batch |
|---|---|---|---|---|
| DB-01 | Stabilization-later | engine/memory.test.mjs fails: "durable milestones and the current save are untouched by memory" (expected false, actual true). Fails on baseline and branch. | Test run 10G.4B.1 sweep and re-run at 10G.5 | persistence/save integrity |
| DB-02 | Stabilization-later | settlements.test.mjs and intelligence.test.mjs exceed 120 s / 60 s in this container (terminated). Not shown to be failures, only slow or hung. | Re-run at 10G.5 (settlements terminated, intelligence terminated) | test infrastructure |
| DB-03 | Stabilization-later | persistence.test.mjs failed once on baseline and passed on branch and on re-run (flaky). | 10G.4B.1 sweep | persistence |
| DB-04 | Stabilization-later | Homestead locomotion, foot sliding, bench scale and character placement reported by owner; unmeasured. Inhabitants suspended in the close-up since 10G.4B.1. | Owner report; not reproduced | population |
| DB-05 | Artwork blocker | Baked hens, dog and bench in household cells (e.g. hhFeedHens): suspending the person also removes them. Restyle needs separated cells (round 1). | 10G.4B.1 review | B10 |
| DB-06 | Stabilization-later | Review harness: trace survey builds asynchronously so frames depend on prior draws; it cannot produce real snow cover, so snow on the foreground is unverified visually. | 10G.4B.1 | harness |
| DB-07 | Stabilization-later | reference/10G.4A/inventory/assets.json predates the new verge and clouds entries. | Compare registry vs assets.json | registry |
| DB-08 | Artwork blocker | Library blend alphas leave a pale ring on dark plates; terrain/dirt sheet is orange-red; clouds are cooler than the plates. | 10G.4B.1 and 10G.4D reviews | B01, B07 |
| DB-09 | Artwork blocker | Homestead foreground is static across seasons: reads as summer in autumn and winter. | 10G.4B.1 review | B05 |
| DB-10 | Stabilization-later | No sustained frame-rate, TV or screensaver measurement exists; perf data is a headless software render (bundle +2.5%, load 3.3 s, heap 103 MB). | 10G.4B.1 perf.js | performance |
| DB-11 | Artwork blocker | Water frame sequences are not available as library art (stills only). | reference/10G.4E_WATER.md | B06 |
| DB-12 | Artwork blocker | Cottage identity differs across four perspectives (10G.4A C1/C7). | 10G.4A AUDIT | B04 |

## Added in 10G.6

| ID | Type | Defect | Evidence | Area / batch |
|---|---|---|---|---|
| DB-13 | Artwork gap | The Homestead yard plate (lawn, trees, wall) is a single season; only the foreground verge follows the calendar, so winter shows bare twigs on a green lawn. | 10G.6 previews `winter.jpg`, `snow.jpg` | seasonal yard plates |
| DB-14 | Stabilization-later | Snow-on-foreground uses the summer verge alpha as its mask (`engine/traces.mjs`); seasonal verges have slightly different footprints. | code reading; harness cannot build snow cover | traces |
| DB-15 | Stabilization-later | Decoded foreground adds about 54 MB of JS heap in the headless build (103 to 157 MB); load time unchanged. Not profiled on a TV. | `reference/10G.4B.1/perf.js` x3 | memory |
| DB-16 | Artwork blocker (minor) | Owner bark and floor sheets are not transparent (25% haze over a painted backdrop); 6 pieces held back. | `reference/10G.6/registry.json` | matte or regenerate |
| DB-17 | Stabilization-later | The 10G.4B.1 harness async-survey and snow limits still apply to every 10G.6 comparison. | DB-06 | harness |

## Updated in 10G.7

| ID | Type | Update |
|---|---|---|
| DB-15 | **Performance concern (raised)** | Heap 103 MB (10G.4B.1) to 157 MB (10G.6). Cause isolated: residency of the three eagerly decoded seasonal verges (a build that loads them but never draws them is also 157 MB); not the cross-fade canvas. Each full-size RGBA image costs about 18 MB in this metric; the verges are 34 to 38% of their image, the rest transparent padding. The Coast already keeps three full seasonal plates resident. Rules for the remaining destinations are in `10G7_VISUAL_PRODUCTION_PACKAGE.md`; optimization (crop, lazy decode, TV-class measurement) is deferred until the visual overhaul is complete. |
