# 10G.12 — Consolidated artwork generation queue

**Status: K1, K2 and C1 packages prepared; nothing generated, no production file changed, nothing merged or deployed.** The lighting override and the Kingdom whitewater fix (commits `0bcb560`, `37080cd`) are independent of this queue and can be released alone. Package folders are rebuilt by `python3 reference/10G.12/k_packages.py`; `python3 reference/10G.12/check.py` verifies the zips (55 checks pass). Unpacked folders are git-ignored; the zips are committed.

## New packages (in `reference/10G.12/`)
| Package | Plate (exact output) | What is repainted | Mask |
|---|---|---|---|
| `Everloom_K1_Kingdom_Refinement.zip` | `art/acrylic/kingdom.webp`, 1672×941 RGB | Castle and cliff masonry, bridge stone, village roofs and walls, mill timber and stone, foreground rocks, vegetation and wildflowers, riverbanks and exposed earth (six per-category masks plus `mask_refine_ALL`) | Landmarks, lit windows, mill wheel, keep anchor, animated water and actor slots subtracted, with a 4 px keep-out |
| `Everloom_K2_Tapestry_Refinement.zip` | `art/acrylic/panorama.webp`, 2172×724 RGB | Foreground grass and wildflowers, woodland canopies, rocks and terrain, fields, architecture, river and coast banks, reeds and rocks (water pigment unchanged); **plus a second cloud pass** (`PROMPT_clouds.txt`, `mask_clouds_sky`) | Same method; panorama registry converted from its 1350×450 units (×1.609) |
| `Everloom_C1_Cloud_Requests.zip` | Homestead `yard` 1672×941 (standalone); Coast `fold` sky mask and prompt (addendum to Session 2) | Sky only | `mask_clouds_sky` from the engine's own sky paths |

Each holds the original plate (verified identical to the shipped file), masks, protected geometry (`geometry.json`, overlay), the approved Homestead and Grove benchmarks, the exact size and a ready prompt. Existing packages are not duplicated: Session 2 to 6 zips in `reference/10G.9/` and the pond/Spring corrections in `reference/10G.11/` are unchanged.

## C1 cloud inventory (`c1_sky_audit.json`, sky-region texture measure; higher means more knife-laid texture)
| Plate | Knife-band | Verdict | Where handled |
|---|---|---|---|
| Kingdom | 8.2 | Heavy impasto cumulus: **meets standard** | No repaint (sky mask shipped for reference only) |
| Tournament | 6.6 | Heavy impasto cumulus: **meets standard** | None |
| Panorama | 8.3 | Small, finely stroked cumulus beside the heavy Kingdom sky: **moderately inconsistent** | K2 second pass |
| Coast (`fold`) | 6.2 | Soft, low-contrast, canvas-weave look: **inconsistent** | Addendum to Session 2 |
| Homestead (`yard`) | 3.7 | Hazy, nearly airbrushed: **clear outlier** (but the Homestead summer plate is an approved benchmark) | Standalone request, **needs owner confirmation to touch an approved benchmark** |
| Grove, Spring, Sanctuary | – | No sky | – |
The metric is a rough stroke-scale measure, not an art judgement; the contact sheet was also read by eye. Animated clouds already use the shared impasto atlas with the sunrise/sunset tint. Night, storm and fog clouds remain engine layers (not baked).

## Dependencies and recommended order
1. **Pond Approach v4** and **Ancient Spring frameless** (10G.11): waiting on you; no dependency on anything below.
2. **K1 Kingdom.** First, because the castle, bridge and mill are the shared reference for Tournament and the panorama. Integration also re-cuts the `villageAir`, `waderBank` and `meadowRepair` patches and re-checks the whitewater test.
3. **Session 4 Tournament** (bridge and castle must match the new K1 plate).
4. **K2 Tapestry**, including the panorama cloud pass (castle and village must match K1; the Fold cottage must match Coast and Homestead).
5. **Session 2 Coast plus the C1 coast sky addendum** (the Fold cottage and woodland must match K2).
6. **C1 Homestead sky** (only if you accept touching the benchmark), **then Session 5 Homestead seasons**, so the seasonal masks are cut from the final summer master.
7. **Session 3 Sunken Sanctuary.** Independent. Review it in daylight first (Lighting menu). Preserve the kelp slots: the large edge kelp is baked and static today.
8. **Session 6 Animated water atlas.** Last: it is judged against the finished plates, and the Kingdom foam (K1) must be re-registered if foam moves.
Parallel generation is safe where there is no arrow: (2, 7), (4, 7) and (5, 7). Integration is serial in the order above because each checks correspondence with the one before.

## Water validation (not covered before)
- **Panorama.** The engine derives each water mask from the painted blue and white pigment. Measured with the engine's own rule on the current plate versus the pre-acrylic plate: masked share of the sea 0.56 (was 0.50), estuary 0.18 (0.11), stream 0.11 (0.07), lake 0.20 (0.16); each of the seven falls carries at least as much water pigment (white plus blue) as before. An overlay (red = inside an outline but not water, green = animated) shows the masks follow the real channels; the red is reeds and banks, as intended. **No registration defect caused by the repaint.** Pre-existing and unchanged: the third stream fall (x 573, y 131-144) has almost no white or blue pigment under it in either plate, so it barely animates; recorded, not fixed (it needs a repaint of that fall, or a one-line mark move, and I would rather not guess).
- **Sunken Sanctuary** (Chromium, frame differences): surface ripples, light shafts, fish school, sea creatures, particles, centre kelp, anemones and seabed shimmer all move. The two large kelp strands at the left and right edges are part of the plate and do not move; the plate is the pre-acrylic original, so this is not a regression. Not defects of registration; listed for the Session 3 brief.
- A frame-difference test of the Overview/East views is not usable: the camera drifts, so every pixel changes.

## Not verified
Prompts are untested (no image generation here); category regions are hand-drawn and indicative (the protected and animated areas are exact). Full Node sweep not run in this pass.
