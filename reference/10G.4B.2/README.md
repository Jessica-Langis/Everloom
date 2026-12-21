# 10G.4B.2 Supplemental material inventory

No image-generation capability exists in this environment and no new owner artwork has arrived since 10G.4B, so **nothing was prepared and nothing was generated**. This stage records what the library covers and what has to be supplied. New owner sheets go through `reference/10G.4B/prepare.py --import-zips DIR`, then `prepare.py`, `catalog.py`, `check.py` (no new tooling needed). Decisions are in `reference/10G.4B/decisions.json` (implementation decisions; owner approval stays pending). Stroke-scale measurements are in `reference/10G.4B.1/stroke_scale.json`.

Status key: **covered** (usable now), **partial** (usable with limits), **missing** (supply artwork).

| Priority item | Status | Library coverage and limit |
|---|---|---|
| Oak canopy clusters | missing | Only maple/ivy/generic broadleaf sprites; no oak leaf. Grove and Homestead canopies are oak |
| Hanging branches | missing | none |
| Woodland leaf litter | missing | `veg.maple-leaf-litter` rejected (cut by sheet edge); orange maple does not fit the Grove palette anyway |
| Dark humus | partial | `ter.mud-dark-smooth` is a dark red-brown surface texture (quilted tile); no green-black forest soil |
| Curved bark, branching joints | missing | bark sheets are straight vertical columns; `tre.bark-knot` helps only at knots |
| Exposed roots | partial | `tre.bark-oak-moss-edge`, `tre.moss-on-bark-patch` can dress existing root surfaces. No root sprite |
| Dark green forest reflections | missing | all water is blue/gold; palette gap 88 to 196 to the Grove pool |
| Dappled sunlight | missing | no light-shaft or dapple material |
| Meadow and agricultural textures | partial | `ter.dirt-plain-a/b`, `ter.path-*`, `ter.road-*` cover soil and tracks; no crop rows, stubble, furrows or hay |
| Mountain and cliff surfaces | partial | `mas.rock-face-moss`, `mas.rock-slate-violet-a`, `mas.rock-strata-violet-b`, `mas.boulder-*`; no large cliff or snow-capped peak |
| Underwater materials | missing | none (no kelp, sand ripple, caustic or reef material; the app already has its own underwater art) |
| Seasonal snow, frost, ice | missing | none |
| Weathered fabric and banners | missing | none |
| Structural deterioration and rubble | partial | `arc.plaster-damaged-*` (3 usable), `arc.roof-shingle-moss`, `arc.wood-weathered-grey`; no rubble pile, collapsed wall, broken beam |
| Brick, stone, mortar, thatch, slate | covered | 36 masonry and 15 architecture items (7 quarantined) |
| Clouds | covered | 67 atmosphere items (18 quarantined): fair-weather cumulus, large cumulus, wisps. Storm and overcast banks and sunrise/sunset-lit clouds are only partly covered: the sheets are pastel blue/cream, with a few warm items |
| Ocean, surf, foam, river, cascade, pool | covered | 54 water items. Distinct environments need colour adaptation (not done) |

## Review notes (catalog pages actually viewed)
Viewed: vegetation 1, water 1, terrain 1, atmosphere 1, trees, masonry, architecture, tiles 1, review. Not viewed individually: vegetation 2, water 2, atmosphere 2. Defects seen: terrain and the dirt sheet are saturated orange-red (wrong for woodland), `ter.sand-smooth` has a ragged paper edge (already flagged).

## Reject and repair decisions
204 implementation-approved, 12 repair-deferred (small cuts at neighbouring items, correctable by hand re-cut), 36 rejected (26 cut by the sheet edge, others cut through paint or too small). None of the 48 was repaired: missing paint cannot be recovered and a hand re-cut would be new artwork, which I did not fabricate.
