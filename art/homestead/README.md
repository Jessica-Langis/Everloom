# Homestead artwork (10F.5B)

Owner-approved paintings and sheets are kept untouched in `source/` with SHA-256 in `source/sources.json`. Nothing in `source/` is read at runtime; everything else is reproducible from it.

| Step | Script | Output |
| --- | --- | --- |
| Register the cottage onto each existing plate | `plates.py <paintings> <out>` | `<view>.webp` (RGBA cut-out), residuals in `plates.json` |
| Structural wear layers | `wear.py <sheets> <plates-out> <out>` | `wear-<view>.webp`, cell table |
| Household, crew and prop atlas | `sprites.py <extracted> <out>` | `household.webp`, `household-cells.mjs` |
| Pack into the repository | `pack.py <plates> <wear> <household>` | `layers.mjs`, webp files |

## Method
The plates are not replaced. Trees, canopy crowns, the verge occluder, ground reclamation, water masks, fox/gate stamps and the mill are surveyed to the old plates, so each new painting's cottage cluster is registered with one uniform scale and translation (least squares on landmarks) and cut out in the old plate's pixel coordinates. Baked smoke is excluded by the silhouette and baked window glow is neutralized (`unlit()`), so the dynamic hearth, smoke and night systems keep working. Rollback: set `homesteadArt.active=false` in `engine/homestead-art.mjs`; the old plates, aged patches and history faces return.

## Registration residuals (px in plate coordinates)
Homestead 5.1–21.0 (chimney 21), Coast 3.5–11.4, Tapestry 2.3–6.6, Panorama 4.3–13.3.

## Accepted, partial and rejected
- Accepted: the three prosperous paintings (as cut-outs), door/window states from Sheet-1 (keyed from the parchment, labels cropped), worker, household, tool and prop sprites (matte haze removed).
- Rejected: full-plate replacement (breaks every surveyed system); the gate sprites in Sheet-1 (they carry their own posts, doubling the plate's; gate decline is moss, tone and rot on the plate's gate); roofer kneeling-on-roof frames (baked roof section); the six full-cottage state sprites and old damaged paintings (pitch and geometry do not match); the laundry sprite (segmentation merged the line into one 1030 px cell).
- Partial: mason frames bake wall courses; some household cells bake hens, dog, bench, soil or flowers; props come from a low-resolution sheet (soft when enlarged).
