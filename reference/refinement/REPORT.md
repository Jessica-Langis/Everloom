# 10H · Visual refinement and continuity corrections

The annotated screenshots named in the assignment never arrived. Every defect
was located from the scenes themselves.

## Status by requirement

| Item | Status | Notes |
|---|---|---|
| A1–A3 trees, meadow, hills, water brushwork | Done on the survey, Whole Tapestry and Coast plates | `knife.py`; moving-pixel share unchanged within 0.2 points |
| A4 three standing stones | Done | All seasonal plates and both perspectives; landmark row 33 retired |
| A5 deer scale and route | Done | Hillside herd 1.75×, stride matched; east-shore route moved off the river |
| B1 tower above the village | **Not changed — owner decision** | See below |
| B2 waterwheel | Done for the Kingdom wheel | Small survey, Fold and Tournament wheels unchanged |
| C1 intermediate Homestead | Done | |
| C2 close-up foliage and sky patch | Done | |
| D1 pond light | Done | Feathered shafts; painted bands eased in open water |
| E1 Sanctuary atmosphere | Done | Restrained; strongest at the surface, seabed and night corals |
| E2 rare sights | Done | Arch glimmer and sunlit school share one slot; turtle passes behind the ruins |
| E3 dolphin | Suppressed | Sheet cannot swim; replacement specified in MISSING_ART.md |
| F cross-destination check | Partial | All ten views at noon; selected night and seasonal frames |
| H1 comparisons, H2 recordings | Partial | Recordings: waterwheel, Sanctuary, pond |
| H3 tests, H4 performance | See below | |
| Deployment | Published from `main` | Root `index.html` and `sw.js` |

## B1 · the steeple

The only tall structure above the left-hand houses is the church-like spire. It
is in the protected original painting, not an overlay or a mis-registered patch.
LANDMARKS.md row 22 records that it has no match in the Whole Tapestry or
Tournament, and DECISIONS.md 10F.5C leaves keeping or lowering it to the owner.
Removing or moving it would change an approved composition.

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

- The steeple decision (B1).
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
