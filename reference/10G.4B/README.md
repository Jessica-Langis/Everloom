# 10G.4B Reusable Acrylic Material Library

Preparation only. Nothing here is applied to any scene. No production artwork, engine, study or gallery file changed. No artwork was generated: every library pixel is a pixel of an owner sheet (crop, alpha mask, edge defringe on opaque boards, quilted seam wrap for tiles). Approval status of every material is `pending`.

**Open first:** [visual catalog](catalog/index.html) (images: [index of pages](catalog/)) · [registry.json](registry.json) · [Grove correspondence map](grove/README.md) · [Layer 2 painted cottage reference](cottage/README.md)

## What is here

| Path | Content |
|---|---|
| `source/` | The ten owner sheets, unchanged (sha256 in `inventory/sources.json`; verified against the supplied zips) |
| `library/<family>/<id>.webp` | 252 extracted assets, lossless RGBA at native size. `*.tile.webp` seamless variants (38 textures), `*.blend.webp` feathered blend alphas (78 textures and patches) |
| `registry.json` | One record per material (id, family, type, source sheet and rectangle, size, transparency, dominant colours, stroke orientation, scale, repeatability, surfaces, destinations, seasons, animation compatibility, status, concerns, approval) |
| `catalog/` | Owner catalog: per-family pages on light and dark backgrounds, tile before/after, patch blend demo, review queue |
| `grove/` | Ancient Grove correspondence map |
| `cottage/` | Painted Layer 2 cottage reference |
| `prepare.py`, `segment.py`, `seg.py`, `materials.py`, `catalog.py`, `grove.py`, `cottage.py`, `check.py` | Pipeline. Numpy and Pillow only. Rebuild: `python3 reference/10G.4B/prepare.py`, then `catalog.py`, `grove.py`; verify with `check.py` |

252 materials: atmosphere 67, water 54, vegetation 42, masonry 36, trees 19, terrain 19, architecture 15. By type: motion candidate 121, object sprite 53, irregular patch 40, surface texture 38. **48 are flagged `needs-review`** ([review page](catalog/review.jpg)); 204 are prepared.

## How extraction was done

- Sprite sheets (6, native RGBA): items are the opaque bodies (alpha above 200) with detached droplets and fragments attached; the alpha of each item is the sheet alpha inside its own region. Alpha 1 to 8 haze (about 1 million faint pixels across the sheets) is set to 0; all other alpha is untouched.
- Texture boards (4, opaque, cream paper): the paper is everything reachable from the border through paper-coloured pixels (so cream paint inside a swatch is kept). Touching swatches are separated by erosion seeds. Where pale paint is near the paper colour (birch bark, white plaster, smooth sand) a tighter local tolerance was used. Edges: 1 px erosion, 1 px soft ramp, colour fill from the interior (no paper-coloured fringe); original texture is untouched.
- Tiles: minimum-error quilting wrap (existing pixels moved, nothing stretched), only for textures with an opaque core of at least 140x100. Blend alphas feather the outline inward (6 to 16 px) so patches can be placed without re-cutting. Rotations and flips are recorded as derivable variants, not stored.
- Every derivative sits next to the untouched original extraction (`variants.original`).

## Findings the owner should know

1. **Interior alpha is not fully opaque on the sprite sheets.** Botanical and ocean/river sheets top out at alpha 253 (interior median 249 to 251, about 2% see-through); cloud and water sheets reach 255 only in places. Visually negligible. Kept as supplied; the registry records `interior_alpha_median` and `alpha_max`.
2. **Texture boards carry a faint baked drop shadow on the lower edges** (visible on the light backgrounds in the catalog). Paper is removed and edges are defringed; the soft shadow is part of the supplied pixels and was not painted out. Review `mas.*`, `arc.*`, `tre.*`, `ter.*` edges before baking.
3. **Items cut by the sheet edge or by neighbours** (48 flagged, see review page): fern and moss sprites on the top and bottom rows, clouds on the sheet borders, 10 items whose outline touches a neighbour (cut along a nearest-seed boundary), 8 very small wisps, 3 water items with grey edge pixels, plaster and roof tile with jagged specks on one edge.
4. **Strong texture repetition on motif-bearing textures** (birch knots, lichen, moss, ivy): `repeat_caution` set in the registry; use offsets and mixed variants.
5. **Style fit:** botanical sprites carry a bright yellow-green rim light that the current plates do not; water and cloud sheets are blue/gold while the Grove and Coast water is darker. Palette gaps are quantified in the Grove map. Not adjusted (no saturation or global tone changes were applied).
6. **Recommended scale is a heuristic.** Sheet brushwork is coarser than the 1671 px plates; the 0.5 to 1.0 range is unverified and should be set by a stroke-scale test in 10G.4C.
7. **Two near-duplicate cloud sheets** (oil and palette-knife): all items kept; the catalog shows both so the owner can choose one style.
8. **Animation:** no sheet contains an animation sequence. Clouds, waves, currents, ripples and plants are single frames (`motion_candidate` or sprite). Nothing was wired to an animation system.

## Missing materials that genuinely limit a convincing Grove refinement

1. **Oak leaf clusters and oak leaf litter, acorns** (the Grove canopy and floor are oak; the library has maple, ivy and generic broadleaf).
2. **Dappled sunlight and light-shaft strokes** on moss, water and trunks (the Grove's defining effect; no sheet contains light).
3. **Dark green forest-reflection water** for the pool (sheet reflections are blue/gold sky water).
4. **Dark humus / forest-floor soil** (the dirt sheet is orange-red).
5. **Curved bark that follows the arch limb** (sheet bark is straight vertical columns).
6. Not blocking: **standing stones** (none are in the current painting); reeds and cattails; **winter and spring seasonal materials** (snow, frost, blossom) for other destinations.

## Validation (`python3 reference/10G.4B/check.py`: 38 checks pass)

Source sheets unchanged (sha256 and equality with the supplied zip members); 252 unique ids; every record has all required fields; every variant file exists and matches the registry size; alpha is genuine (transparent pixels present, maximum alpha at least 245) for every asset; no painted pixels on any crop border except items flagged as touching the sheet edge; tiles keep impasto detail (gradient energy at least 0.9 of the core, mean tone within 6 levels); every item with a measured concern is `needs-review`; no unflagged halo; Grove candidate ids resolve; no production file changed. Also run: `reference/10G.4A/check.py`, `reference/10G.3C/check.py`. Not machine-checkable and done by eye: catalog pages for trees, masonry, architecture, tiles and review; the other families were generated by the same code and not all reviewed individually.

## Recommended next steps (for owner decision, 10G.4C)

1. Owner reviews the catalog and the 48 flagged items, and approves, rejects or requests re-extraction per family.
2. Request the missing sheets above (oak leaves and litter, dappled light, dark forest water, humus, curved bark).
3. Measure the stroke scale of the Kingdom benchmark and of each plate, then fix `recommended_scale`.
4. Pilot one small Grove region offline (mossy roots, the best-matching region) and run `register_plate.py hollow --check` on the result; no runtime changes.
5. Decide whether cloud sprites should replace the sampled tiles in `kingdom.mjs driftBanks` (would need an engine change, out of scope here).
6. Confirm the Layer 2 painted cottage reference before any cottage continuity work.
