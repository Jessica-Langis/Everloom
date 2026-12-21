# Everloom - pond approach revision (replaces the Session 1b pond approach brief)

The first generated pond approach candidate deviated from the original composition. The shipped plate stays in production; nothing is replaced until a candidate passes the gate below AND the owner approves it AND an integration pass registers it.

## What went wrong in the brief (probable contributing cause, not proven: the candidate image was not available when this was written)
The Session 1b pond approach brief described the Ancient Grove instead of this plate: it asked for a golden pool, a "central curtain at about 72 percent", a lower-right reed and ferns, and the Grove's palette. The master is a different, richer scene (oak at upper left, a three-step waterfall with a pink flowering tree at upper right, two lily groups, submerged boulders, a painted fish school, lupins, daisies and grass). Asking a generator for a new palette and a different fall invites recomposition. The revised prompt is a restyle-in-place job with an explicit object inventory and an edge-map lock.

## Files
- `01_pond_approach_current_1672x941.png` the master (the exact shipped pixels).
- `02_landmark_grid_overlay.jpg` 10 percent grid plus 21 numbered landmark boxes (`landmarks_approx.json`; boxes read by eye, approximate, the master is authoritative).
- `03_composition_lock_edges_1672x941.png` edge map of the master for edge-guided or low-strength image-to-image generation.
- `overlay_pond_water_marks.jpg`, `mask_water_marks_1672x941.png`, `geometry.json` where the engine draws water marks.
- `04_approved_grove_reference_1671x941.png`, `05_benchmark/` brush scale and edge handling only.
- `candidate_check.py` the composition gate (see below).

## Method that keeps composition
Repaint with the master as the init image at low strength plus the edge map as structure guidance; do not text-to-image. Reject and regenerate anything that moves an object.

## Gate (run before sending a candidate back)
```bash
python3 candidate_check.py pondApproach CANDIDATE.png --shipped 01_pond_approach_current_1672x941.png --report report.json --overlay deviation.jpg
```
Passes only if the size is exact, low-frequency layout correlation >= 0.90, at least 70 percent of tiles still share structure with the master, and at least 85 percent of those are within 4 px (60 percent within 2 px). Red tiles in `deviation.jpg` show where the composition moved. The thresholds are engineering proposals.  Inside the repository the `--shipped` option can be omitted.

## Open question for the owner
The master carries a painted fish school (landmark 9). The engine can also draw dace over this plate. The revised prompt keeps the painted school exactly as is; say if you want it removed from the plate instead.

## Ancient Spring
Unchanged and out of scope here: the Spring mock is an artistic candidate, not an approved geometry-compatible production asset. The same gate works for it (`candidate_check.py ancientSpring CANDIDATE.png`), but the Spring's surface cascade position is an open geometry decision recorded in 10G9_PRODUCTION_PACKAGES.md.
