# 10G.4A production plan (proposal, awaiting owner approval)

Nothing here is approved. No replacement art may be generated or integrated until the owner approves this plan, the criteria below and the answers in section 7.

## 1 Artistic acceptance criteria

Benchmarks: updated panorama and Layer 2 Homestead (confirm identity, Q1 and Q2). Layer 3 Homestead is not a benchmark.

- Traditional, richly textured acrylic landscape painting with clearly visible directional brushstrokes that follow form: bark runs along the trunk and root, foliage in short overlapping dabs, water in horizontal sweeps, sky in curved cloud-edge strokes.
- Layered pigment and selective impasto: thick paint only on lit edges, bark ridges, stone tops, highlights and flower heads; thin glazes in shadow and distance.
- Organic colour variation: warm and cool shifts inside every mass; no flat digital gradients, no smooth fills.
- Surface-specific brushwork: bark, moss, foliage, weathered stone, water and sky each have their own stroke shape and scale. No universal texture overlay.
- Expressive dappled sunlight, rich warm highlights, cool woodland shadows; atmospheric depth by temperature and reduced detail, not blur.
- No digital smoothing, artificial sharpening or photorealism.
- Preserve geography, identity, perspective and the secluded woodland mood. No new buildings, landmarks, people or fantasy structures. No humans in the Grove, Ancient Spring or ocean.
- Measurable gates, checked by script where possible: exact native dimensions and mode; protected-region equality with the original (mask polygons); every annotated landmark, slot, path, anchor, crown site and cut-out box still on the same painted feature (overlay review on the annotated maps); alpha and size of every derived layer unchanged; original and prior active files retained with hashes.

## 2 Strategy

1. **One master per plate.** Generate against the clean scene, the guide map and the Layer 2 benchmark. Stage candidates outside production paths. One owner approval per master.
2. **Derive the registered plate with the existing recipe, after reconciling it.** `art/acrylic/register.sh` is meant to composite the new painting over the original through a mask and keep everything the mask protects. It does not reproduce the committed plates here (`inventory/register_repro.json`), so the first task of the Grove wave is to determine why and make the recipe deterministic. Then retune only the mask polygons the new master actually disturbs.
3. **Do not regenerate animated layers.** Water, canopy crowns, leaves, wheels, ships, clouds, cloth and Grove specimens attach to the plate through code masks. After approval, check the painted features still lie under them. The Grove, Spring and Sanctuary slot and lane polygons are the contract.
4. **Seasons.** Only the Coast has seasonal plates. Derive spring, autumn and winter from the approved base by repainting only the four woodland mask regions. Every other view is procedural and needs none.
5. **Continuity.** Lock anchors, dive entries, cut-out boxes and survey points from the manifests. Treat Grove with Spring (shared `pool.png`, `pondApproach`) and Coast with Sanctuary (two approach plates) as coordinated pairs.
6. **Rollback.** Never overwrite. Originals stay at their canonical paths (hash in `art/grove/approved.sha256` for the Grove). Each plate is one key in `engine/artwork.mjs`, so reverting is a one-line change plus a rebuild. Repackaging regenerates the service worker digest.

## 3 Recommended generation sequence

| Order | Group | Asset | Class | Integration complexity |
|---|---|---|---|---|
| 1 | P-HOLLOW | Ancient Grove plate | Repaint required | Medium |
| 2 | A-GROVE-FLORA | Grove botany atlas and ground specimens | Requires owner review | Low |
| 3 | A-GROVE-WILD | Grove wildlife poses and strips | Minor artistic refinement | Medium |
| 4 | P-SPRING | Ancient Spring plate | Requires owner review | High |
| 4 | T-POND | Pond approach plate | Requires owner review | Medium |
| 5 | X-SPRING-FLORA | Spring plants, lilies, fish | Minor artistic refinement | Low |
| 6 | P-FOLD | Coast base plate (Fold) | Requires owner review | High |
| 7 | P-SEASONS | Coast seasonal plates | Requires owner review | High |
| 8 | C-HOMESTEAD | Layer 3 cottage cut-out and wear | Requires owner review | High |
| 8 | P-YARD | Homestead yard plate | Requires owner review | High |
| 8 | R-VERGE | Homestead verge occluder | Requires additional technical investigation | Medium |
| 9 | P-TOUR | Tournament plate | Requires owner review | Medium |
| 10 | P-SANCT | Sunken Sanctuary plate and approaches | Requires additional technical investigation | High |
| 10 | X-SANCT-LIFE | Sanctuary plants and animals | Requires owner review | Medium |
| 11 | A-MEADOW | Meadow and flowers | Minor artistic refinement | Low |
| 11 | A-SKY | Western sky plate | Requires owner review | Low |
| 11 | A-WATER | Water atlas | Requires owner review | Medium |
| 12 | A-WEAR | Structural wear and era overlays | Requires additional technical investigation | High |
| 13 | A-FIELD | Field and park wildlife | Requires owner review | Medium |
| 13 | A-PEOPLE | Population atlases | Requires owner review | High |
| 14 | A-HORSES | Horses and standards | Requires owner review | Medium |

Order 0 items are preserved or reused and are not in the sequence.

**Why the Grove first.** It is the owner-named priority, a leaf plate with one child, no humans, no civilization or seasonal-plate coupling, and the only destination whose original is hash-locked with a ready composite recipe. No audited dependency requires another order. Its three side effects must ride with it: the wildlife sheets were generated against the old pigment (C2), the botany atlas is older paint (C3), and Ancient Spring shares its pool sheet.

**Independence.**
- Independent: Grove (wave 1), Tournament Grounds, Sunken Sanctuary (all three plates together), Coast with Homestead (one coordinated set, after Q5).
- Coordinated: Grove with Ancient Spring and `pondApproach`; Coast base plate with its season plates and the Layer 2 cottage; Homestead plate with cottage, wear atlas and verge; Coast with the Sanctuary approach plates only if the ocean is in scope.
- Preserved (no work): panorama family (shared by three views) and Kingdom. Touching either affects every view that shares it, so treat any change as a separate decision.

**Integration in controlled batches.** One destination per batch, each with its own build, hash check, focused tests and seeded visual comparison (day, plus sunset and rain once). Never mix a plate with its sprites in the same batch.

## 4 Shared sprite production queue

The sprite pipeline already exists: `reference/10G.3C/manifest.json` (326 batches, 250 proposed outputs, 12 rounds, Style C). This plan reuses it unchanged. Destination columns are derived from each batch's `systems` text and are heuristic; unresolved batches (mostly round 12 history overlays) are counted in the JSON.

| Round | Theme | Batches | Outputs | Frames | Outputs by destination |
|---|---|---:|---:|---:|---|
| 1 | Household and domestic animals | 21 | 18 | 106 | homestead 18 |
| 2 | Land wildlife | 22 | 21 | 146 | homestead 15, grove 15, tapestry 1, east 1, overview 1 |
| 3 | Birds and aquatic life | 39 | 37 | 223 | ancientSpring 19, sunkenSanctuary 19, overview 9, tapestry 9, east 9, kingdom 3, grove 1, homestead 1 |
| 4 | Village, farm and children | 22 | 22 | 123 | kingdom 16, tournament 5, overview 4, tapestry 4, east 4, homestead 1, coast 1 |
| 5 | Crafts, merchants, court and mill | 8 | 8 | 39 | kingdom 7, coast 1, overview 1, tapestry 1, east 1 |
| 6 | Horses and livestock | 18 | 12 | 119 | overview 9, tapestry 9, east 9, kingdom 4 |
| 7 | Guards and attendants | 9 | 9 | 36 | kingdom 6, tournament 4 |
| 8 | Tournament and flags | 12 | 5 | 67 | tournament 4, kingdom 1 |
| 9 | Transport and vessels | 11 | 4 | 18 | tapestry 1, kingdom 1, overview 1, east 1 |
| 10 | Migration parties | 4 | 4 | 18 | homestead 2 |
| 11 | Plants, light and water | 38 | 23 | 159 | grove 6, kingdom 6, ancientSpring 5, all water views 0 |
| 12 | Works, damage, repair and remnants | 122 | 87 | 304 | homestead 21, kingdom 9, coast 0, overview 0, tapestry 0, east 0 |

Reordering for this plan (no change to batches): Grove and Spring subsets of rounds 2, 3 and 11 follow the Grove master. Rounds 4 to 10 serve the Kingdom, Tournament and panorama, whose plates are preserved, so they do not wait for any landscape wave and can proceed once Style C is approved. Rounds 1 and 12 (Homestead household and wear) wait for the Coast and Homestead set. One returned sheet can serve several destinations: `pool.png` (Grove and Spring shore), the panorama wildlife and people sheets (three views), `water.png` (every water view), `caustic.webp` (Spring and Sanctuary), the horse sheets (Tournament, Kingdom, panorama).

Existing conventions to keep (10G.3C): cell rectangles, pivots, foot contacts, `k` scales, frame counts and counts of empty cells, atlas packers per family, uniform scale per sequence.

## 5 Seasonal and environmental production queue

| Item | Source | Needed? | Notes |
|---|---|---|---|
| Coast spring, autumn, winter plates (3 x 1672x941) | derive from approved base | Only if the base plate is repainted (Q4) | Four mask regions only |
| Other seasons | procedural crown atlas | No art | Canopy sites in the manifests must stay on foliage |
| Wear atlases (4) and `history.webp` | registered to old plates | After plates, if the cottage or sites change | Check all 30 cells per view |
| `water.png` atlas | restyle once | After plates | 14 retained cells, no new outputs in 10G.3C |
| `westernSky.webp`, meadow sheets, plume, lights | shared | Optional restyle | Six views share the sky |
| Weather, hydrology, night | procedural | No art | |

## 6 What stays and what is replaced

- **Unchanged:** all code and masks, the panorama and Kingdom plates and their repairs, Layer 2 cottage family, borders, smoke and glow sprites, hash-locked originals, every approach and trim plate unless its pair changes.
- **Genuinely replaced (proposal):** the Grove plate. Conditional on owner answers: Ancient Spring (with `pondApproach`), Coast base and seasons, Homestead plate with cottage, wear and verge, Tournament plate, the three Sanctuary plates.
- **Restyled to match, poses frozen:** Grove wildlife, botany, Spring plants and fish.

## 7 Risks, blockers and owner decisions

Blockers: no approvals exist for any master. Q1 to Q3 gate the sequence; the recipe discrepancy gates integration. Risks: the registration recipe does not reproduce current plates (section 2 step 2); registration drift under moving masks (mitigated by the contract above); plates have different native sizes, so a generator that returns a standard size needs exact resizing and verification; ancillary generated sheets need Style C approval first (10G.3C); the committed `index.html` is older than main's art, so a repackage is a separate release step; style discontinuity along the Coast to Sanctuary descent until the ocean is decided.

- **Q1** Which plate is the "updated kingdom panorama" benchmark: art/acrylic/panorama.webp (Whole Tapestry family), art/acrylic/kingdom.webp, or both? This audit preserves both.
- **Q2** Is "Layer 2 Homestead" the Coast view (level 2) cottage art (hsCoast)? Layer numbers are inferred from destinations.mjs level values 1, 2, 3.
- **Q3** Is the Sunken Sanctuary and its approach plates in the acrylic programme?
- **Q4** Should the Coast base plate and its three seasonal plates be repainted, or is the Layer 2 cottage the only Coast artwork to match?
- **Q5** Which Homestead cottage design is canonical across the four perspectives (continuity C1)?
- **Q6** May the Grove botany atlas and wildlife sheets be restyled in the same batch as the Grove plate?
- **Q7** Tournament Grounds and Ancient Spring: preserve or repaint after the Grove verdict?
