# 10H.1 · Outstanding refinements

This section supersedes the 10H status below where they differ. Nothing here is
owner acceptance; the owner reviews on the screensaver.

| Item | Status | Notes |
|---|---|---|
| Survey (Western, East), Coast (intermediate Homestead, four seasons), Whole Tapestry foreground | Done | `material.py`: approved library grass, oak, soil, water, rock and bark pieces; visible at full screen |
| Grove, Kingdom, Tournament plates | Unchanged | Judged already heavy impasto at full screen; repainting risked approved compositions |
| Close Homestead planting | Done | `verge.py`: three depths, taller corners, open lawn and puddle, four seasons |
| Small waterwheels (survey, Coast, Tournament) | Done | Shared timber face, paddle boards and wet shading |
| Steeple | Done | 10H height kept after visual review: a short cap above the village roofs; no other view or state art shows it |
| Tournament sky patch | Fixed | Hard clip edge on drifting clouds, present before 10H |
| Sanctuary frame edges | Fixed | 10H drew the bottom mirrored margin over the painting; top surface line now broken glints |
| Dolphin | Deferred | No suitable artwork; image generation cannot be relied on for a consistent swim cycle, so none was attempted |
| Deer | Unchanged | Existing routing and scale tests only; no visual gait or occlusion inspection this round |
| Water motion, seasons, night | Checked | Two-frame difference on six views; autumn, winter and night frames of Coast, Homestead, Western |
| Underwater frame time | Not improved | Headless software render: Spring about 24 ms, Sanctuary day about 33 to 38 ms, noise larger than any gain; a cached depth strip was tried and rejected |

Limits: reduced motion, PC and TV hardware were not checked by eye.

Tests: full Node suite, 384 run, 383 pass. The failure is the startup timing test, which also failed before this work. The Python browser scripts were not rerun.

# 10H · Visual refinement and continuity corrections

The annotated screenshots named in the assignment never arrived. Every defect
was located from the scenes themselves.

## Status by requirement

Complete means implemented and checked as far as the evidence below goes. It is
not owner acceptance.

| Item | Status | Outstanding |
|---|---|---|
| A1 trees | Partial | Brushwork added on survey, Whole and Coast plates; change is subtle at full screen |
| A2 meadow, hills, foreground | Partial | Same plates and limit |
| A3 water and coast | Partial | Same limit; water motion checked by pixel share only, no surf recording |
| A4 standing stones | Complete | |
| A5 deer scale and routing | Partial | 1.75x and east-shore route done; marked location unknown; no recording |
| B1 tower above village | Complete | Steeple lowered by owner decision |
| B2 waterwheel | Complete | Kingdom wheel; small wheels elsewhere unchanged |
| C1 intermediate Homestead | Partial | Impasto pass is subtle; roofs, mill and bridge not repainted |
| C2 foliage and sky patch | Partial | Patch fixed; new planting is sparse and gives less foreground occlusion |
| D1 pond light | Complete | |
| E1 Sanctuary atmosphere | Complete | Restrained; effects are faint in stills |
| E2 rare discoveries | Complete | |
| E3 dolphin and marine life | Partial | Dolphin suppressed, sheet specified; other swimmers not reworked |
| F1 material consistency | Partial | Grove, East and Tournament plates unchanged |
| F2 seasons and states | Partial | Selected seasonal and night frames; not every civilization state |
| F3 clock, lighting, reduced motion | Partial | Existing tests pass; reduced motion not rechecked by eye |
| G reuse and efficiency | Complete | Existing assets; one re-encoded wood tile |
| H1 before and after | Partial | Eight-scene sheet; no separate deer or seasonal pairs |
| H2 recordings | Partial | Waterwheel, Sanctuary, pond only |
| H3 tests | Complete | See Tests |
| H4 performance | Partial | Headless only; no extended observation or device check |
| I order and report | Complete | |
| Commit, merge, publish | Complete | `main`; code at 145f9a4 |

The before and after sheet and recordings were delivered in the session and are
not stored in the repository.

## B1 · the steeple

The only tall structure above the left-hand houses is the church-like spire,
present in the protected original painting and unmatched in other views. The
owner chose to lower it (2026-12-23): `steeple.py` halves the spire and sets the
tower 24 px lower behind the front roofs, and its night light moves with it.
The original remains at 8ce4dd3.

## Tests

- Node, final code: 384 run, 383 pass. The failure is the startup timing test
  (268), which also failed on the unchanged code.
- `engine/refinement.test.mjs`: 6 of 6.
- `engine/tapestry_test.py`: stops at the same `off,0,2604,2604,0` cloth check
  recorded in reference/whole/MAPPING.md before this work.
- `engine/sanctuary_test.py`: occlusion, lighting and arrival checks pass. Its
  canvas-count assertion is intermittent in production and in this build alike
  (see Resource check). The test is unchanged.
- Old audit `reference/10G.6/check.py` expects the previous summer verge bytes
  and no longer matches.

## Performance

Headless software rendering, median of 90 frames, production → this work (ms):
Homestead 34.1 → 34.6; Coast 38.9 → 38.2; Whole 36.0 → 36.3; Western 26.4 →
25.7; Kingdom 28.8 → 28.6; Ancient Spring 19.6 → 23.3; Sanctuary day 29.6 →
33.9; Sanctuary night 26.0 → 27.2. Page 41.92 → 41.99 MB; load unchanged. No
measurement on real TV or PC hardware.

## Resource check

The counter sometimes rises from 4 to 7 or 11 late in the run. Every extra
canvas comes from the one-off panorama water survey (`engine/panorama-water.mjs`,
unchanged), which builds in idle time and may finish inside the measured window.
In three alternating runs each, production failed once and this build once. With
a 45 s wait for the survey, both allocate nothing over 700 frames. No leak and
no per-frame allocation.

To reproduce, from the repository root with a `chromium` on PATH:

    python3 engine/sanctuary_test.py

## Remaining issues

- Close Homestead: the new foreground planting is much lower and sparser than
  before, so it frames the yard less. It can be made denser if wanted.
- Brushwork changes on the wide views are subtle at full-screen size.
- Small waterwheels other than the Kingdom wheel are unchanged.
- No deer or surf recordings; no check on real PC or TV hardware.
- Dolphin replacement sheet (MISSING_ART.md).

## Commits

39f7540 stones, sky patch, plate brushwork · bbf182d verge · 2cad841 waterwheel ·
3bc2c5b deer · e4dbcb5 underwater · 29c16cd sky layer, shafts, guards.
Rollback point: 8ce4dd3.
