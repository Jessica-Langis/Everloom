# 10G.0 · Seasonal consistency investigation

Priority investigation inside [10G.0](10G0_UNIFIED_WORLD_AUDIT.md), prompted by the owner's report that seasons look inconsistent across destinations. Read-only: no runtime code, artwork or save format changed. Reference code: `e80174b` (10F.5C) as packaged in this branch. Probes and the capture script are in [reference/10G.0/season/tools](reference/10G.0/season/tools/); run them from that folder with `node`. Labels: **Confirmed** (reproduced by probe or capture), **Inspection** (read in code only), **Proposal**.

## Owner decisions (accepted)

The owner accepted this audit as the basis for implementation: **R1, R2, R3, R4 and R7 are approved**, **R5 is approved in the broader form of geographic ownership**, and **R6 is deferred**. They are scheduled inside the existing 10G.A–H roadmap ([section 6](10G0_UNIFIED_WORLD_AUDIT.md#6-implementation-roadmap-10ga-h-revised-after-owner-acceptance-of-the-seasonal-audit)). Decisions are recorded in [DECISIONS.md](DECISIONS.md), acceptance criteria in [ACCEPTANCE.md](ACCEPTANCE.md), the zone design in [LANDMARKS.md](LANDMARKS.md#environmental-zones-proposal-r5) and the artwork inventory in [10F6_SEASONAL_ART.md](10F6_SEASONAL_ART.md). The findings and evidence below are unchanged.

## Summary

The simulation has **one** season clock and it is synchronized correctly. The owner's observation is real, and it comes from three other things:

1. **Seasonal art exists for one destination only.** Only the Untamed Coast (Fold) has painted spring, autumn and winter plates. The other seven destinations draw a single summer plate with light tints, so at midwinter they look like late summer (SEA-2).
2. **The Coast plate runs on its own hand-set schedule,** not the simulation's seasonal state. It turns autumn about 5 days of world time (0.19 of a year) before the foliage state does (SEA-1).
3. **Views of the same place read different ground conditions.** East and Overview show no snow while the Kingdom and Tournament, painted from the same valley, do. Tapestry shows none where the Coast does (SEA-3).

A smaller defect: the temperature that decides rain versus snow depends on physical-time rain, so it changes with playback speed (SEA-4). About ten separate winter and season thresholds are duplicated across modules (SEA-5).

No fix needs a new clock. Corrections R1–R4 are small. R6 is an art request that the owner must approve.

## 1. Authoritative date and season

| Item | Where | Value |
|---|---|---|
| World time | `clocks.calendar.elapsed` plus speed `marks` (`world.mjs`, `timeline.mjs`) | Runs while the app is closed. Physical seconds map to calendar seconds with `toWorld()` |
| Seasonal phase | `meadowAt(seed, calendar seconds)` in `meadow.mjs:17-31` | `phase` 0 to 1 and an integer `year`. Year = 28 × 86,400 calendar seconds = 112 world days = 28 real days at 4× |
| Per-world offset | `meadow.mjs:18` `(seed % 7) × 86,400` | The year starts up to 6 of 28 days later per seed. The seed-45 world starts at phase 0.125 |
| Exposed to scenes | `scene.plants[0..2]` from `seasonFor` (`meadow.mjs:71-74`) | Three patches offset by −1, 0 and +1.2 days (±0.04 phase). `plants[0]` is the shared season |
| Season names | none | There is no "date" or "season" object. Each module compares the raw phase with its own constants (SEA-5) |
| Temperature minimum, maximum | `memory.mjs:47-51` | Coldest at phase 0.875, warmest at 0.375. Pulses in `meadow.mjs` and `environment.mjs` use the same centres |

## 2. How each destination consumes it

| Destination | Seasonal sources | Seasonal art |
|---|---|---|
| Coast (Fold) | `woodlandPainter` crossfades painted plates by `phase` (`woodland.mjs:3`, `renderer.mjs:104-119`); crown tint from `env.oak`; snow from habitat `coast` | **Spring, summer, autumn, winter plates** (`engine/spring.webp`, `autumn.webp`, `winter.webp`) |
| Tapestry | one plate; crown tint from `env.oak` on a few crown sprites; snow from habitat `tapestry` (wet 0.48) | none |
| Homestead, Grove | one plate; crown tint (`canopy.mjs:74-78`); ground and snow from `homestead` and `grove` habitats | none |
| Overview, East | one plate; tint; snow from habitat 0 (`tapestry`) | none |
| Kingdom, Tournament | one plate; `kingdom.mjs:486-491` tints the whole frame (`oak.bare` pale blue, `oak.gold` amber at ≤ 0.3 alpha); snow from the `valley` habitat | none |
| Everyone | atmosphere, meadow flowers (`flowers.mjs`), grass, hearth smoke (`hearth.mjs:51`), population, wildlife, festivals | n/a |

Transitions draw both endpoints from one scene object (`composeTrip`), so a dissolve never mixes two dates. The mix of art states in a dissolve is a different matter (SEA-2).

## 3. Synchronization checks (all Confirmed, `tools/sync-checks.mjs`)

| Condition | Result |
|---|---|
| Same calendar instant at 4× and at 16×, and with a mid-year speed change | `phase`, patch phases, `oak.bud/gold/bare`, snow cover, frost, water level and hour of day are identical (difference 0) |
| Speed change at one instant | phase 0.28573 before and after |
| Save to JSON, `recover()` | all seasonal fields identical |
| Closed 3 days (`progress`) versus continuous play | calendar phase 0.3929 in both; ecology and snow identical. Structure hour differs (120 vs 192), the owner-approved pause (G5 in the main audit) |
| Same instant at 4× and 16×: **temperature and rain** | **differ**: temperature by 2.2 °C, visible rain by 0.75 (SEA-4) |

No stale-cache defect was found. The crown atlas is keyed by quantized tone, the Coast plate by 0.01 of a day, traces by the 60 s environment step and the memory inputs by window.

## 4. Findings

| ID | Class | Finding | Evidence | References |
|---|---|---|---|---|
| SEA-1 | Rendering inconsistency, **Confirmed** | The Coast plate follows keys at days 4, 8, 17, 24 and 32 of the year, independent of the foliage pulses. At phase 0.446 the plate is already 50 % autumn while `oak.gold` is 0. Foliage reaches 50 % at 0.632. The plate leads by 0.19 of a year (about 5 days at 4×). Winter agrees within 0.04 (plate 0.732, oak 0.768). Spring agrees. | `tools/plate-vs-oak.mjs`; [d10 montage](reference/10G.0/season/summer-d10-all-views.jpg): Coast is brown, every other view green at the same instant | `woodland.mjs:3`, `environment.mjs:95-99` |
| SEA-2 | **Art gap** (and tint limit), **Confirmed** | At midwinter (`oak.bare` 0.98) Tapestry, Overview, East, Kingdom, Tournament, Homestead and Grove show full green summer canopy. Only the Coast has bare trees. `livingPainter` retints only the small crown sprites; trees in the plates are baked. In a Tapestry to Coast dissolve the bare Coast trunks ghost over green crowns. | [d21 montage](reference/10G.0/season/midwinter-d21-all-views.jpg), [dissolve](reference/10G.0/season/dissolve-d21-tapestry-coast_east-kingdom.jpg), [d19 montage](reference/10G.0/season/winter-d19-all-views.jpg) | `canopy.mjs:72-78`, `kingdom.mjs:486-491`, `renderer.mjs:94-119` |
| SEA-3a | Simulation defect, **Confirmed** | East reads the Tapestry habitat although it shows the same valley as Kingdom and Tournament, and `viewWaters` already names it `valley`. At the d21 instant snow cover is East 0.06, Kingdom and Tournament 0.59. The painted result differs: snow lies on the Kingdom and Tournament fields and not on East. Falling precipitation has the same split (`kingdom.mjs:376`: master views use `sites[0]`, near views `valley`). | `tools/instant-values.mjs`; d21 montage | `memory.mjs:295` (`level>1`), `kingdom.mjs:375-380` |
| SEA-3b | Design-origin inconsistency, **Confirmed**, owner decision | Tapestry and Coast depict the same Fold hillside but read different habitats (`tapestry` catch 0.48, `coast` 1.0): snow cover 0.06 versus 0.29 at d21, 0.00 versus 0.36 at d19. | same | `memory.mjs:36-37` |
| SEA-4 | Simulation defect, **Confirmed (reproduced)** | `environmentAt` computes air temperature with the physical-time `rain` but the memory model uses calendar-time rain. At one calendar instant 4× and 16× give temperatures 2.2 °C apart, which moves the ice threshold that decides rain versus snow in `sites[].rain/snow`. Ground snow (memory) stays correct, so falling snow can disagree with the ground at non-default speed. Extends G4 of the main audit. | `tools/sync-checks.mjs` | `environment.mjs:89-93`, `memory.mjs:47-51`, `rainfall.mjs:36` |
| SEA-5 | Maintainability and thresholds, **Confirmed** | There is no shared season API. Winter and season limits are literals in ten places and disagree: quartiles (winter from 0.75): households, population `phase<.75` for markets and fairs; wildlife `>.78` or `<.04` (`panorama-life.mjs:62`); kingdom birds `>.78` without wrap (`kingdom-life.mjs:108`); flights `≤.86` (`kingdom-life.mjs:44`); meadow winter pulse nonzero from 0.655 (`meadow.mjs:30`); Coast winter plate blending in from 0.607 and held until about 0.14; doe visits `.2/.47/.42/.81` (`art/doe/visit.mjs:52`); aurora and meteors in `night.mjs:45-57`. Examples of visible disagreement: phase 0.75–0.78 is winter for people and not for wildlife; phase 0–0.04 is winter for panorama wildlife, spring for people and bare for the Coast plate. | code reading of the files listed | files listed |
| SEA-6 | Validation limit, **Confirmed** | Ground traces (snow, puddles, water edges) are built over several idle callbacks. The first frames after arriving at a view show none (`entry.ready`, `traces.mjs:770-777`, `waterSteps`). Single-frame captures, including the 10F.5C reference frames and `landmark_review.py`, therefore omit snow and puddles. The pop-in time on a real device was not measured. | first capture lacked snow, second (24 redraws over 6 s) showed it | `traces.mjs`, `panorama-water.mjs:64-83` |
| SEA-7 | Edge case, **Confirmed** | After more than 12 speed changes the physical to calendar map for earlier times is rewritten, so lookbacks (weather archive, tracks) shift. It never changes the stored phase. | G7 in the main audit | `world.mjs:86` |

### Legitimate geographic or local variation (not defects)

- Patch offsets of ±0.04 phase between flower patches (`patches` in `meadow.mjs`).
- Temperature lapse of 0.0065 °C per metre (0.35 °C between 38 m and 92 m).
- Separate water bodies: the river (Tapestry, Overview, Coast), the valley river (East, Kingdom, Tournament), the pool, the brook and the spring have their own levels.
- Grove snow is lower (shade 0.75, soak 0.75) and Homestead holds standing water (hollow 1.0).
- Frost, litter and puddle differences that follow habitat parameters, provided views of one place share a habitat (see SEA-3).

## 5. Missing seasonal artwork (separate from the defects above)

Request for owner approval, to go with [MISSING_ART.md](MISSING_ART.md). The existing Coast plates are the style and timing reference, and none of this touches approved plates until approved.

| Destination | Needed | Notes |
|---|---|---|
| Tapestry and Overview | autumn and winter registered states for the oak masses and hill grass in the Fold region, matching the Coast plates | The Fold hillside is the shared landmark with the Coast |
| East, Kingdom, Tournament | autumn and winter states for the deciduous canopy, willow, meadow and field tone; winter and spring blossom states for the orchard | Keep castle, village, spire, tents and mill untouched (see 10F.5C locks). Evergreens stay |
| Homestead | seasonal canopy and ground states in the yard | Cottage, gate and household art stay locked |
| Grove | seasonal canopy states | Roots, pool and wildlife unchanged |
| All | the transition rule: dissolves between views should use the same state weights | Needs R2 below first |

An interim, art-free option for review: reuse the Coast plate states, registered through the existing landmark cut-out method (as 10F.5B did for the cottage), for the Fold masses in Tapestry. This needs owner approval because it alters an approved composition.

## 6. Smallest effective corrections (proposals)

Ordered by size and risk. None changes artwork. Each needs a regression test listed alongside.

| # | Change | Fixes | Test |
|---|---|---|---|
| R1 | In `memoryFor`, use `memory.valley` for every kingdom-territory view, East included (`memory.mjs:295`, drop `&&view.level>1`). In `kingdom.mjs:376` use `env.valley` for the master East view as well | SEA-3a | Snow, frost and water equal for East and Kingdom at several instants; `traces` and `environment` tests; a new probe in `tools/` as a fixture |
| R2 | Drive the Coast plate blend from the shared foliage state instead of its own keys: autumn layer alpha = `oak.gold`, winter layer alpha = `oak.bare`, spring layer alpha = `oak.bud`, drawn over the summer plate. Keep the 0.01-day quantisation as the cache key | SEA-1, and aligns the dissolve rule for R6 | Plate weights equal foliage weights across a full year; matched before and after frames at d3, d10, d15, d19, d21 |
| R3 | Compute `airTemperature` in `environmentAt` from calendar-time rain (`rainfall(seed,tw,synopticAt)`), as memory does | SEA-4 | Temperature and snow/rain classification identical at 4×, 8×, 16×, 32× at the same calendar instant |
| R4 | Add one small `seasons.mjs` that exports named phase limits (`winterFrom`, `winterTo`, quartile index, centres) and have each module import them. First pass keeps every current number, so behaviour does not change. Harmonizing the numbers is then a separate, owner-reviewed step | SEA-5 | Golden test that all derived flags equal the old literals across 1,120 phases |
| R5 | **Superseded by the approved geographic ownership:** conditions belong to zones (Fold hillside, valley, upland), not views; the Tapestry has no habitat of its own | SEA-3a, SEA-3b | See LANDMARKS.md zones; 10G.E.1 |
| R6 | Seasonal artwork in section 5. **Deferred** until the textured acrylic direction is approved; inventory in 10F6_SEASONAL_ART.md | SEA-2 | Owner approval; matched frames; `landmark.test.mjs` unchanged |
| R7 | Validation waits for deferred layers (**approved**, 10G.G) | SEA-6 | Frames in a known-snow fixture show snow; a no-snow fixture shows none |

Also recommended, no code: ask `landmark_review.py` captures to redraw for about 6 s before saving so the reference frames include snow and puddles (SEA-6). `tools/capture.py` shows the pattern.

**Not recommended:** a second season clock, per-view seasons, changing the year length or the seed offset, or replacing the Coast plate crossfade with a new system. R1–R4 reuse existing data.

## 7. Evidence index

| File | Content |
|---|---|
| [summer-d10-all-views.jpg](reference/10G.0/season/summer-d10-all-views.jpg) | All eight views at one calendar instant, phase 0.47. Coast already brown |
| [winter-d19-all-views.jpg](reference/10G.0/season/winter-d19-all-views.jpg) | Phase 0.79, snow patches begin; Coast bare, others green |
| [midwinter-d21-all-views.jpg](reference/10G.0/season/midwinter-d21-all-views.jpg) | Phase 0.86, `oak.bare` 0.98. Snow on Coast, Homestead, Kingdom, Tournament, none on Tapestry, Overview, East |
| [dissolve-d21-tapestry-coast_east-kingdom.jpg](reference/10G.0/season/dissolve-d21-tapestry-coast_east-kingdom.jpg) | Mid-dissolve at the same instant |

Fixture: seed 45, world age in milliseconds 868,500,000 (d10), 1,646,100,000 (d19), 1,818,900,000 (d21), chosen by `tools` so the hour of day is about 13 and it is not raining. 1920 × 1080, borders off, packaged build of this branch in Chromium, each view redrawn for 6 s so traces finish.

## 8. Not verified

No television run. Pop-in time of snow and puddles on arrival was not measured. Wildlife and human activity were compared by their thresholds and by the code, not by counting animals or people in rendered frames. Spring and summer of the year were checked numerically and at d3 and d10 only. Water-level and frost agreement between East and Kingdom after R1 is a prediction, not tested.

## 9. R4 scope: which differences are intentional (proposed classification)

R4 centralizes the shared definitions and must not flatten legitimate behaviour. Proposed split, to be confirmed in the 10G.B review:

| Constant | Where | Classification | Action |
|---|---|---|---|
| Foliage pulses (bud, flower, leaf, fruit, gold, bare) and meadow pulses (bloom, seedheads, foliage, winter) | `environment.mjs:95-99`, `meadow.mjs:26-30` | Canonical definition | Move to `seasons.mjs` |
| Warmest and coldest phase (0.375, 0.875) | `memory.mjs:47-51`, `night.mjs`, `grandstand.mjs:32` (0.35) | Canonical centres; grandstand is a near-duplicate | Import the centres; review 0.35 |
| Season index quarter, used for task seasons and labels | `population.mjs:408,422`, `household.mjs:19` | Shared definition. The task tables (which household task runs in which season) are intentional | Share `seasonIndex(phase)`; keep tables |
| Winter flag for wildlife | `panorama-life.mjs:62` (`>.78` or `<.04`) | Definition drifted; species multipliers are intentional | Use shared `winterWeight`; keep multipliers |
| Winter flag for birds and animals | `kingdom-life.mjs:108` (`>.78`, no wrap) | Unintended: missing wrap-around | Use shared definition |
| Market and fair closing (`.75`) | `population.mjs:243-244` | Policy | Named constant derived from the quarter |
| Flight season end (`.86`), swallow window (`.2–.7`), doe visit windows (`.2/.47/.42/.81`), meteor and aurora windows | `kingdom-life.mjs:44`, `panorama-life.mjs:376`, `art/doe/visit.mjs:52`, `night.mjs:45-57` | Species or sky specific. Intentional | Keep values; name them and express them relative to the shared centres |
| Coast plate keys | `woodland.mjs:3` | Replaced by R2 | Retired after owner acceptance |

Preserved by design: habitat differences (R5 microsites), species activity windows, and the household task tables.

## 10. Follow-up decisions (owner, 2026-12-20)

Zone precipitation is shared, local differences are limited to the approved terms, zone boundaries blend smoothly, and the Grove is in the upland zone ([LANDMARKS.md](LANDMARKS.md#environmental-zones-proposal-r5)). Structural weathering follows actual calendar weather, which resolves G3 of the main audit in favor of the true calendar. Civilization decline may respond to accumulated environmental pressure, never to a single weather event. Offline protections are unchanged. Details and the approval boundary are in [DECISIONS.md](DECISIONS.md#10g0--zone-and-civilization-decisions-owner-2026-12-20).
