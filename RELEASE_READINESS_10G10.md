# Release readiness report — consolidated release candidate (10G.10)

Branch `claude/confident-tesla-o1jnpb`. **Status: ready for owner visual acceptance; not published.** Owner acceptance is not recorded. The exact release commit is the tip of this branch (`git rev-parse origin/claude/confident-tesla-o1jnpb`; it is the commit that adds this file). Bundle digest (`index.html` = `sw.js` digest): `03d0d6107c7ba05b6b09c79a975e691d22a6f38b1d8f5249ea3dbb1293cb1c0c` (40,945,761 bytes). Recoverable checkpoints (local tags only, remote refused): `checkpoint/main-99ea38b` (previously published source), `checkpoint/overhaul-886f029`. Both commits remain on origin.

## What is in it
Main (`99ea38b`) fast-forwards to this branch (0 behind). On top of the acrylic overhaul (10G.4A–10G.9) it integrates `10g0` (which carries all 10F.5C landmark corrections and the 10G.0 seasonal/zone decisions), `10g1a`, `10g1b` and `10g2b`. Not integrated: `checkpoint-policy` (deferred), spectator and waterwheel (superseded). Acrylic plates are byte-unchanged by the consolidation, and current acrylic geometry won every conflict: the 10F.5C corrections were first checked against the acrylic plates (e.g. the mill chimney marker at the corrected position lands on a chimney in the acrylic Tournament plate; the old position lands on a spire).

Conflict handling: `DECISIONS.md` keeps every historical section; `index.html` and `sw.js` were rebuilt together from the merged source (never merged textually) and the digest verified; the 4A registry was regenerated and its annotations updated to the corrected anchors; allowlist stage `10G.10` plus owner-records added.

## Visual comparisons (`reference/10G.10/landmark_pairs/`, `pairs_1..4.jpg`, `pair_diffs.json`)
All 26 pairs re-rendered on current acrylic art, "before" = acrylic build without 10F.5C, "after" = consolidated. 22 static frames differ by under 0.3 mean levels (lights, smoke and markers only); three transition frames differ strongly as intended: East→Kingdom (25.0) and Kingdom→Tournament (31.3), where the keep now stays registered instead of ghosting, and the coast dive entry (41.9), which now starts in open sea in front of the cliffs. Grove renders for all nine conditions are in `reference/10G.9/renders/` (unchanged by the consolidation).

## Validation
| Area | Result |
|---|---|
| Engine regression, Node 24.24.0, 54 files | 314 passing, 11 failing, 2 timeouts. The 11 failures are exactly the baseline set (owl 2, bird visit 1, doe family 1, fox visit 4, clock 1, memory 1, persistence 1). **No introduced regressions.** |
| Third failure | `persistence` startup-cost test: timing-sensitive, pre-existing (fails at `23c25e5`) |
| Timeouts | `intelligence` and `settlements` hit the 150 s cap at baseline and now; **not counted as passes**. Longer-cap (900 s) reruns are in `reference/10G.10/validation.json` if they finished (see its notes) |
| Artwork/registry suites | 10G.3C, 4A (177), 4B (39), 4B.1, 6 (27), 7 (97), 8 (68), 9 (48), 10 (33) |
| Landmarks | `landmark.test.mjs` 7/7; `landmark_review.py` 52 frames, startup, navigation (including underwater dive) and Restore Prosperity passed |
| Saves and history | `save_compat.mjs`: 5 saves written by the previous engine (age 0–730 days) load; +60 days of simulation is deep-equal to the old engine for civilization history, structures and the whole world; `browser_test.py` legacy migration, future-save protection, export and backup recovery passed |
| Offline / worker | `browser_test.py` offline reload, 12-day absence, mismatched-update rejection; `endurance_test.py` offline recovery; `standalone_test.py`; sw.js digest = SHA-256 of `index.html`; fresh build byte-identical |
| Seasons, weather, wildlife | node suites for environment, atmosphere, evolution, frog, dragonfly, pool pass; owl/fox/doe/bird failures are the pre-existing set; `environment_browser_test.py` passed; Grove nine-condition renders show no people |

## Known defects and remaining risks (none introduced here)
- Pre-existing failures above, and browser `navigation_test.py` ("Missing layer") and `oak_test.py` (spill/drift assertion) fail identically on `origin/main`'s own build.
- Not verifiable here: the live GitHub Pages deployment (host not reachable); Node 24 spec-compliant run of the Python suites on a TV; the `engine` full-suite under heavy load can flake.
- Open art items listed by 10F.5C remain (keep roof profiles, village spire, Valley bridge span count, mill identity). Grove winter cannot be fully bare (static canopy).
- Open owner decisions: Spring cascade geometry, pond fish school, checkpoint policy, 10F.5C owner review.
- Publication, tags and branch cleanup are pending: `reference/10G.10/CODEX_HANDOFF.md`.
