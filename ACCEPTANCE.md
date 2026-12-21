# Acceptance and quality assurance

Hard release gates: operational reliability and artistic beauty; cohesive experience; no wholesale redraw dependency. The targets below are proposed engineering acceptance criteria, to be baselined on the actual PC. They are not measured results.

| Gate | Proposed measurable check |
|---|---|
| Frame pacing | At 1080p internal resolution target 60 fps; p95 frame interval <=33.3 ms in representative 10-minute active scene and transitions; no repeated >100 ms stalls. Profile normal and rare-event stress cases. |
| Endurance | 8-hour normal session plus 24-hour soak before release; no uncaught fatal errors, visible corruption, stuck transition or unbounded memory/cache growth. Compare post-warmup resource trend. |
| Transitions | No blank frame, missing assets, conspicuous resolution pop or visible loader; geography and event state remain consistent. |
| Persistence | Close/reopen, reload, browser crash simulation, corrupt save fallback, schema migration, export/import, independent profiles and simultaneous-tab safety. No reset on compatible asset changes. |
| Offline | After verified cache installation, launch/reload offline and navigate all release views; save and progress; interrupted update leaves previous compatible build usable. |
| Time | Test minutes, days and months of absence, negative clock shift and background throttling. Bounded catch-up, coherent durable consequences. |
| Art | Owner approves stationary master, regional and nested views at intended display distance, daytime/night/weather examples and representative transitions. No production placeholders. |
| Wildlife | Correct proportions, species-specific motion, grounding, occlusion and texture stability; no sliding, popping or synchronized clones. Review video and stills. |
| Evolution | Homestead progression and recovery states preserve geography and beauty; changes survive reload; unrelated artwork unchanged. |
| Modularity | Replace an asset with same identity, add a test nested view and content package without core rewrite or save loss; rollback succeeds. |
| Director | Autonomous viewing, meaningful revisits, event-aware choice, quiet dwell and manual override; no world mutation. Every developed view accessible. |
| Deployment | CI green, correct Pages base path, verified cache scope and version compatibility, owner tests actual published URL. |

## Automated checks
Unit: seeded randomness, clocks, geographic graph, state transitions, event rules, score/cooldown, migrations. Integration: renderer asset contracts, view readiness, persistence transactions, cross-scale entity/group continuity, update compatibility, simulation budget. Browser: startup, navigation, fullscreen gesture handling, manual/autonomous mode, offline reload, cache update, visibility and context recovery. Visual: fixed seed/time/viewport screenshots against owner-approved baselines; masks or tolerances for expected natural variation; no automatic acceptance of changed baseline. Record browser/GPU, resolution, commit, content version and measured metrics.

## Approval policy
Artistic quality is partly subjective and cannot be guaranteed by numerical scores. Owner approval is required at geography, representative art/motion and final release gates. Do not claim a test passed if not run. Report blockers, defects, assumptions, changed files and test evidence. If a requirement fails, isolate cause before modifying assets. Preserve approved versions. Operational fallback does not waive final art/motion quality gate.

## Vision 2.0 additions (proposed checks, not yet run)

| Gate | Proposed check |
|---|---|
| One civilization | Every district reports the same era in every view at all times, across seeds and absences; units keep distinct condition (10G.1) |
| Save continuity | Fixtures of every existing save shape migrate deterministically, idempotently and without data loss; rollback tested; cold load equals converged state with no first-paint jump (10G.1) |
| World speed | One speed governs daylight, seasons, weather, civilization, aging and restoration; physical animation cadence unchanged at 1×, 4× and 30× (10G.2) |
| Pacing | Central lifecycle about one month of active runtime at default speed, with variation across seeds (10G.2) |
| Offline | Major transitions do not complete while closed; nothing discarded after 10 years (10G.1/10G.2) |
| Director | Major developments get top priority; arrival before the event where practical; manual override intact (10G.3) |
| Public UI | Only the approved control set is public; borders off; no captions, chronicle or dashboards; developer previews leave saves unchanged (10G.5) |
| Known failures | `continuity.test.mjs` and `core.test.mjs` failures (see audit §2) resolved or documented before 10G closes |

10G.2 status: speed, calendar, offline pause, migration and pacing criteria are covered by `clock.test.mjs` and the targeted suites above; owner approval pending. Visual acceptance of the longer day is the owner's.

10G.3-10G.5 status (implementation complete, awaiting owner review): Director/event behavior covered by `events.test.mjs`; Homestead hearth by `hearth.test.mjs` plus a three-image visual check; public interface verified in Chromium and by `browser_test.py`. Owner visual review is required for hearth placement in Coast and Panorama and for the simplified controls. Gate not marked complete.

10F.1 status: implementation complete, awaiting owner review of `reference/10F.1`. Golden Age acceptance is blocked for the Homestead by MISSING_ART #1.

10F.2 status: implemented and tested; visual acceptance needs owner review of reference/10F.2 and live observation. Deferred items listed in MISSING_ART.md 9-19 are not marked complete.

10F.3 status: implemented and tested; visual acceptance pending owner review. Banners, breach faces and second-generation architecture are not done (MISSING_ART 20-22).

10F.3B status: implemented and tested; visual acceptance pending owner review of motion (clouds, spray, undersurface) and the night watch. Not complete: foreground foliage, seaweed occlusion by baked kelp, lantern guards, recorded motion clips.

## 10F.4 performance and reliability (engineering complete; owner acceptance pending)
Cloud-shadow fill bounded (measured 2–7 ms/frame software gain, pixel-identical); persistence tests added (`persistence.test.mjs`); service-worker `data-revision` race fixed in `browser_test.py` (waits for activation; one further unexplained failure in 7 runs remains undiagnosed); Tapestry weather fixture updated for lit, borderless scene; historical endurance (5 simulated years × 3 seeds) clean. Test categories and commands, results and limits: `PERFORMANCE.md`. Not done/deferred: wall-clock browser memory session, multi-day stability, TV hardware measurement. Next: 10F.5 (MISSING_ART.md preserved).

## 10F.5A • Human scale and perspective

VIS-001 and VIS-002 corrected pending owner visual acceptance. Compare [paired captures](reference/10F.5A/README.md) at normal TV viewing distance and inspect a live charge, horse and herald, gallery headroom, castle promenade, bridge feet, tools and migration. Check that the path behind the Homestead gate still recedes, the mill hand grows toward the foreground and the causeway remains distant. The automated checks establish geometry, cadence and behavior only.

## 10F.5A.1 • Restore Prosperity

In Settings beside Save a copy, open Restore Prosperity. Check Cancel, Escape and keyboard confirmation. After confirmation, check the same view, speed and sound, normal weather and time, occupied homes and maintained infrastructure across the realm. Lamps, festivals and guards remain subject to their usual schedules. No forced celebration. Permanent remnants remain. Save and reopen. The ordinary simulation can decline again.

Automated coverage includes all nine eras, continuity, repairs, stale deadlines, repeated intervention, later decline and isolated Chromium failure injection, rollback, recovery and reload. The existing startup timing budget was missed on both baseline and branch. See HANDOFF. Owner TV review remains open. The Homestead painting still includes damage.

## 10F.5B • The Living Homestead (owner acceptance required)
Check, on the television, the [reference set](reference/10F.5B/): prosperous, weathered, damaged, abandoned, active reconstruction, restored, occupied at night, Restore Prosperity before and after, and Homestead, Coast, Tapestry and Western Realm under matching conditions. Confirm the cottage keeps its place and identity across zoom transitions, deterioration reads gradual, crews and props leave when work completes, and no one appears in abandonment or rediscovery. Not visually verified: all seasons and weather over the cut-out edge, panorama chimney smoke alignment, Tapestry hearth (none), foreground occlusion of canopy crowns over the new roof in every season. Not marked complete.

## 10F.5B.1 · Owner review pending

Use the [19 reference pairs and surf clip](reference/10F.5B.1/). Check the Western and coastal hillside at television distance, then follow the chimney toward the close yard. Confirm the gate and steps emerge only where visible. At evening check both windows, the mill and the absence of lights in the foreground grass. Compare damaged, vacant, working and restored states for open roof holes, wheel use and work marks. Permanent remnants must stay cold. Watch the lower surf strip for continuous run-up and withdrawal. Review the Kingdom spire against the master with the wider skyline discrepancy still open. Engineering checks do not close this gate.

## 10F.5C · Owner review pending

Compare the 26 pairs in [reference/10F.5C/frames](reference/10F.5C/frames/) (suffix `-before` is a4ea8be, `-after` is the corrected build). Engineering evidence: `engine/landmark.test.mjs` (7/7); packaged build digest matches `sw.js`; `engine/landmark_review.py` re-rendered all 52 frames in clean Chromium and they matched the committed frames (mean grayscale difference under 0.5), plus startup, 5/6 navigation and Restore Prosperity completed with no page errors. Check on the television: the keep stays put through East→Kingdom→Tournament, lights and smoke follow their own buildings (including Restore Prosperity and vacant/remnant states), and the Sanctuary dive starts in open sea. Still open and unfixable without art: keep roof profiles, village spire, Valley bridge span count and bank, mill identity. Not marked complete.

Full `node --test` suite under Node 22.23.5 (spec calls for Node 24): 352 of 363 passed. The same 10 owl, fox, rabbit, doe, pacing and memory tests fail identically on the pre-10F.5C base a4ea8be, so they are not caused by this work. One more failure in the first full run did not recur in the second and is unexplained. The cause is undiagnosed and needs a Node 24 rerun.

## 10G seasonal and geographic consistency · acceptance criteria (not yet implemented)

Defined now so each correction can be accepted on evidence. None is met yet. All frame checks use the R7 helper (deferred layers complete) and the fixtures in [reference/10G.0/season](reference/10G.0/season/).

- **R7 (10G.G):** a capture helper waits for snow, puddles, water edges and ecology traces. A known-snow fixture (seed 45, world age 1,818,900,000 ms) shows snow in Coast, Homestead, Kingdom and Tournament; a summer fixture (868,500,000 ms) shows none. `landmark_review.py` and the browser tests use it. Older frames are labelled as captured without deferred layers.
- **R4 (10G.B):** one `seasons.mjs` supplies shared season definitions. A golden test shows every derived flag equals the old literal across 1,120 phases before any harmonization. Species windows and household task tables are unchanged. Each harmonized threshold is listed and reviewed.
- **R3 (10G.A):** at one calendar instant, temperature and rain-versus-snow type are identical at 4×, 8×, 16× and 32×.
- **R1 (10G.A):** East and Kingdom show equal ground snow, frost and valley water at every sampled instant (the d21 fixture no longer shows 0.06 versus 0.59), and falling precipitation uses the valley.
- **R2 (10G.A):** the Coast plate weights equal `oak.bud`, `oak.gold` and `oak.bare` across the year; the autumn lead of 0.19 of a year disappears; matched frames at phases 0.25, 0.45, 0.65, 0.8 and 0.9; owner visual review before the old key table is removed.
- **R5 (10G.E.1):** conditions belong to zones. At one instant zone-level quantities (season, precipitation amount, cloud and wind regime, base temperature, regional water level) are identical across Whole Tapestry, Coast and Homestead for the Fold zone, and across Whole Tapestry, East, Kingdom and Tournament for the valley zone. Destination-specific `wet` multipliers no longer exist. Local differences are limited to elevation, exposure, canopy interception, drainage, shelter and water proximity, each documented on the landmark row. Precipitation type may differ between sites near freezing through local temperature only. The Grove (landmarks 41–43) is in the `upland` zone with 33 and 34. Zone boundaries blend by smooth weights: no quantity steps at a boundary, tested by sampling across each boundary (Fold–valley, Fold–upland, upland–valley) for continuity within a stated tolerance. The Whole Tapestry holds no global habitat. No second geographic registry exists.
- **Structural weathering (10G.A):** wear exposure comes from the weather at the actual calendar instant of each architecture hour, not a repeating representative year. A test shows the same history gives the same wear whether the app was continuously open or the same active intervals were separated by absences. Existing saves keep their accumulated wear and apply the new exposure only going forward. Offline structural deterioration is not changed.
- **Civilization pressure (10G.C):** environmental pressure accumulates over a bounded window and moves settlement strain through resilience, resources and maintenance. Tests: (a) no single weather event, however extreme, ends a prosperous well-maintained realm; (b) sustained pressure with low maintenance raises decline odds; (c) the same pressure with high resilience does not; (d) offline protections are unchanged (no civilization progress while closed, no major transition replayed on return).
- **Cross-cutting:** no save format change; `observe()` snapshot unchanged except for the intended fields; a dissolve between views of one zone starts and ends on the same conditions; full test suite results compared with the recorded 10F.5C baseline (352 of 363, ten failures identical on the older base).
- **Approval boundary:** changes to offline structural deterioration or to how major historical transitions are handled offline need separate owner approval and are outside every item above.
- **R6:** no acceptance claim. Seasonal artwork is inventory only ([10F6_SEASONAL_ART.md](10F6_SEASONAL_ART.md)).
