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
