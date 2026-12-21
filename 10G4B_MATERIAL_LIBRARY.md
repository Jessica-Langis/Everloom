# 10G.4B Reusable Acrylic Material Library: summary for owner review

Preparation only. No production artwork, engine, gallery or study file changed; nothing generated, restored or deployed. Every material is `owner_approval: pending`. Work stops here for your approval before 10G.4C.

## Open these

| What | Path |
|---|---|
| Visual catalog (start here) | [reference/10G.4B/catalog/index.html](reference/10G.4B/catalog/index.html) |
| Registry (252 materials) | [reference/10G.4B/registry.json](reference/10G.4B/registry.json) |
| Ancient Grove correspondence map | [grove/README.md](reference/10G.4B/grove/README.md), [regions on plate](reference/10G.4B/grove/regions_on_plate.jpg), [candidates](reference/10G.4B/grove/candidates.jpg), [data](reference/10G.4B/grove/correspondence.json) |
| Missing-material inventory | [reference/10G.4B/README.md](reference/10G.4B/README.md#missing-materials-that-genuinely-limit-a-convincing-grove-refinement) |
| Flagged items (48) | [reference/10G.4B/catalog/review.jpg](reference/10G.4B/catalog/review.jpg) |
| Layer 2 painted cottage reference | [reference/10G.4B/cottage/README.md](reference/10G.4B/cottage/README.md) |
| Registration docs (updated per your ruling) | [reference/10G.4A/registration/README.md](reference/10G.4A/registration/README.md) |

## What was built

252 materials extracted at native resolution from your ten sheets (sources copied unchanged): atmosphere 67, water 54, vegetation 42, masonry 36, trees 19, terrain 19, architecture 15. Types: 121 motion candidates, 53 object sprites, 40 irregular patches, 38 surface textures (each with a quilted tile and feathered blend alpha where useful, original kept alongside). 204 prepared, 48 flagged for your review.

Existing tooling was extended, not replaced: `register_plate.py` gained a `--check` mode that tests geometry and landmark identity against the shipped plate (never pixels). Verified on scratch cases: same plate and a colour/blur restyle pass, a plate shifted 18x12 px goes to review, a wrong size fails.

## Findings

- Sprite sheets cap at alpha 253 and carry faint haze (alpha 1 to 8, removed). Paper boards have baked soft drop shadows on lower edges (not painted out). Details in the library README.
- Grove: best matches are moss, bark and bank stones. Palette gaps are large for pool water (88 to 196) and sky (about 370 to 400): sheet water is blue/gold, the Grove is dark green.
- Missing for the Grove: oak leaf clusters and litter, dappled light, dark green forest reflections, dark humus, curved limb bark. The painting has no standing stones.
- `recommended_scale` is a heuristic, not validated against plate stroke scale.
- The Layer 2 cottage has one chimney, two roof holes, one visible front window, no visible door. It does not match any of cut-outs A to D. Not resolved.

## Decisions needed from you

1. Confirm the Layer 2 painted cottage as the canonical reference (or name another).
2. Accept, reject or re-extract the 48 flagged items.
3. Which missing sheets to request (oak leaves/litter, dappled light, dark forest water, humus, curved bark).
4. Whether lily pads (not in the painting) may be considered.
5. Approve the pilot for 10G.4C: one small Grove region, offline, checked with `register_plate.py --check`.

## Checks actually run

`reference/10G.4B/check.py` 38 passed; `reference/10G.4A/check.py` 177 passed; `reference/10G.3C/check.py` passed (1358 records, 326 batches). Not individually eyeballed: the vegetation, water, terrain and atmosphere catalog pages.

## Repo size

The commit adds about 72 MB (sources 36 MB, library 27 MB, catalog 9 MB). Say if you want sources moved out of git.
