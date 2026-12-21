# Registration investigation: `art/acrylic/register.sh`

Scratch-only investigation. Nothing under `art/` was written. Evidence: `reports/*.json`, `register_plate.py`, `../register_repro.py`.

## Finding

**The committed `art/acrylic/*.webp` files were not produced by `register.sh`.** Each of the five is **byte-identical** to the raw generation PNG re-encoded with Pillow 13 (`quality=94, method=4`), for panorama, kingdom, tournament, hollow and ancientSpring (`reports/*.raw.json`, `output_byte_identical_to_committed: true`). The mask composite never touched them: the "protected" polygons in the committed WebPs differ from the original painting as much as the raw generation does.

| plate | committed vs original inside protected core (mean abs, 0 to 255) | same region if the script's protection is applied |
|---|---|---|
| panorama | 18.8 | 7.0 |
| kingdom | 41.0 | 11.7 |
| tournament | 24.0 | 7.0 |
| hollow (Grove) | 18.7 | 8.3 |
| ancientSpring | 28.8 | 8.5 |

(The 7 to 12 residual is WebP encode noise plus feather leakage, about 3 to 5 levels each.) Visual check: the panorama keep in the committed WebP has a different tower arrangement from `Painterly Coastal Castle Valley.png` (`10G3E_WHOLE_TAPESTRY_ACRYLIC.md` says the keep is retained and that "the raw generation moved masonry"). The document and the shipped pixels disagree.

## Hypotheses tested

| cause | result |
|---|---|
| ImageMagick version (6.9.12-98 here) | Not the cause. The 3-image `-composite` behaves as documented (white = new paint). The rerun output protects the polygons exactly. Mean abs difference from committed is 6.5 to 24.3, equal to the polygon area, not noise. |
| Wrong input assets | Not the cause. Original and raw dimensions match (script asserts it). Grove original hash matches `art/grove/approved.sha256`. |
| Coordinate transform | Not the cause. Raw and original are same-size native-plate coordinates and no resampling occurs. Edge-map phase correlation of raw vs original shows no global offset. |
| Script revision | Not supported. `register.sh` has the same structure in b9147f9, 23dfab0 and ff9b57d. The hollow/ancientSpring entries were added in the same commit (ff9b57d) that added the WebPs. |
| Manual processing outside the pipeline | **Most likely.** Byte identity with a Pillow encode shows the WebPs came from a separate tool or step (Pillow `quality=94, method=4`), not from `convert ... -quality 94` (my IM6 encode of the same PNG differs by 4.5 to 5.0 levels). Who ran it, or whether the polygons were ever applied, cannot be determined from the repository. |
| Protected polygon handling | The polygons themselves parse and render correctly (`register_plate.py` shares one parser). They simply were not applied to the shipped files. |

Conclusion on which artifact is right: neither is "correct" by default. The committed WebPs are what the owner has seen and approved visually (benchmark = Kingdom screenshot). `register.sh` encodes an *older* intent (retain original keep/village/pool/etc.). They cannot both be true. **Owner decision needed (see below).**

## Geometry actually preserved by the shipped WebPs

Edge-map phase correlation per 128 px tile, raw generation vs original (`landmark_edge_shift_tiles`): share of tiles within 2 px of the original / worst tile shift.

| plate | within 2 px | max shift | note |
|---|---|---|---|
| panorama | 94% | 16.8 px | broad registration good; local masonry changed |
| tournament | 90% | 12.5 px | |
| hollow (Grove) | 77% | 14.6 px | |
| ancientSpring | 75% | 25.6 px | source had an extra column at the right trim (round 3 note) |
| kingdom | 40% | 30.4 px | outer rails and several tiles move; confidence is low (median phase peak below 0.1), because the paint is largely new |

Low phase-correlation peaks everywhere mean "repainted", not "misregistered". The metric flags candidates for review, it is not a pass/fail oracle.

## Deterministic procedure (proposed, not applied)

1. Record SHA-256 of the original, the raw generation and the mask spec. Reject if the original hash differs from the registered one (Grove: `art/grove/approved.sha256`).
2. Assert raw size equals original size. Crop or resample only in a recorded, separate step (as the Spring "extra column" case) and keep the cropped intermediate.
3. Build the mask from one explicit source (polygons in a data file, not a shell string). Rasterise with Pillow `ImageDraw`, feather with Gaussian sigma 8. Rendering is identical across machines (no IM6/IM7 dependence).
4. Choose per region, explicitly, one of: **repaint** (use the new generation; allowed only if the geometry gate passes), **retain** (original pixels, only for regions the owner approves to keep the old texture), or **repair** (regenerate that region). Do not retain old texture by default.
5. **Geometry gate** (`landmark_edge_shift_tiles`): for each landmark in the correspondence map (`annotated/<key>/landmarks.jpg`), check the new plate's edges align to the original within 2 px, and fail the plate otherwise. Add an owner-signed list for landmarks intentionally redrawn.
6. Encode once, Pillow `quality=94, method=4`, pinned Pillow version; write the output SHA-256 and a report next to it. Re-running must reproduce the same bytes (verified here: `--protect` output hashes identical across two runs for all five plates).
7. CI check: `register_plate.py KEY OUT` byte-matches the committed WebP. Today only the "raw" mode does; the `--protect` mode matches nothing committed.

## Owner decision (supersedes R1, R2 and the procedure above where they differ)

Owner direction after review of this report:

1. The currently shipped acrylic plates are the working artistic baseline. `register.sh` is **not** to be used to restore original protected pixels. Originals stay as historical references and rollback assets.
2. The discrepancy is recorded as confirmed: the intended procedure (retain original pixels inside protected polygons) was not what produced the shipped derivatives (byte-identical to the Pillow q94/m4 encode of the raw PNG).
3. Four protections are kept separate:

| Protection | Meaning | Checked by |
|---|---|---|
| Geometry | Composition and edges of landmarks stay in place (native plate px) | `register_plate.py KEY --check CAND` (composition correlation, per-tile edge shift) |
| Landmark identity | A landmark still reads as the same thing (keep, bridge, oak knot, pool, cottage form) | landmark list in the plate's geometry file plus owner visual approval; not automatable |
| Animation compatibility | Slots, attachments, masks, crowns, water outlines still fit the paint under them | slot and attachment lists (`grove-package/geometry.json` for the Grove); engine render review |
| Pixel preservation | Original pixels unchanged | **Not required** once an artistic repaint is authorized; use only where the owner names a region to keep |

Protected regions must not block approved palette-knife refinement: a candidate plate may change every pixel as long as the geometry check passes.

`register_plate.py --check` is the single utility for this (an extension of the existing script, not a new framework). It compares a candidate with the shipped plate, never restores original pixels and never writes under `art/`. Verified on scratch candidates: identical plate and a colour/texture restyle PASS; a plate shifted by 18 x 12 px gives REVIEW; a wrong-size plate FAILs. Thresholds (composition correlation 0.8, 70% of confident tiles within 3 px, landmarks within 4 px) are engineering defaults, not owner-approved numbers.

The original R1/R2 questions below are retained for history.

## Owner decisions (historical)

- **R1.** Keep the current shipped WebPs as the canonical look (matches the Kingdom benchmark) and retire the polygon list in `register.sh` as obsolete? Or apply the polygons so the original keep, village, bridge, pool margins and Spring trim are restored? Applying them changes shipped pixels (panorama keep, kingdom village and bridge, Grove oak hollow and pool margins) and would need visual re-approval.
- **R2.** For the Grove replacement, which regions (oak hollow, pool margins, cascade) are kept as original pixels versus repainted with a geometry gate? The generation package assumes **repaint with the gate**.

No shipped file was changed. `register.sh` was not edited.

> **10G.9 note.** `art/acrylic/register.sh hollow` no longer composites with `art/grove/hollow.png`: the Grove plate is the owner-approved repaint (10G.8) and is exported directly (Pillow q98 method 6, byte-identical to the committed `hollow.webp`, verified). The composite recipe described above applies to the superseded plate archived in `reference/10G.8/archive/`.
