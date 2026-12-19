> **Current coverage** is in [9F](#9f--registered-materials-and-sites) and the [cell manifest](history/manifest.tsv). The 9A–9E sections record requirements and gaps at those revisions.

# Architectural artwork inventory · 9A

Each row requests separate registered overlays for every listed part at every listed perspective. Coordinates are approximate landmark centres, not mask boundaries. Panorama uses the 2172 × 724 source shared by Western Realm, Eastern Realm and Overview. Coast and Homestead use 800 × 450 logical units. Kingdom and Tournament use 1672 × 941 source pixels. Match existing silhouettes, perspective, light, scale and occlusion. Confirm cross-view correspondences before painting, especially distant gates, bridges and houses.

| World ID | Parts and materials | View and anchor (x,y) |
| --- | --- | --- |
| fold.cottage | roof tile · chimney stone · masonry stone · timber oak · windows oak · door oak · foundation stone | panorama 700,497 · coast 513,275 · homestead 419,166 |
| fold.garden | wall stone · gate oak | homestead 690,221 |
| fold.lane | surface gravel · verge earth | panorama 457,474 · coast 235,298 · homestead 170,351 |
| fold.mill | roof tile · masonry stone · timber oak · wheel oak | panorama 387,367 · coast 212,202 |
| fold.crossing | arch stone · parapet stone · foundation stone · deck gravel | panorama 357,402 · coast 160,223 |
| valley.mill | roof tile · chimney stone · masonry stone · timber oak · windows oak · door oak · foundation stone · shutters pine · wheel oak | kingdom 1490,466 · tournament 338,450 |
| valley.windmill | masonry stone · sails linen · shaft oak | panorama 2104,207 |
| valley.crossing | arch stone · parapet stone · foundation stone · deck gravel | panorama 1657,415 · kingdom 1128,549 |
| village.crossing | arch stone · parapet stone · foundation stone · deck gravel | panorama 1538,332 · tournament 581,454 |
| keep.tower | masonry stone · foundation stone · battlements stone · windows oak · banner linen | panorama 1695,156 · kingdom 1389,133 · tournament 1343,112 |
| keep.turret | roof tile · masonry stone · windows oak | panorama 1664,176 · kingdom 1226,190 · tournament 1280,135 |
| keep.curtain | masonry stone · foundation stone · battlements stone | panorama 1726,202 · kingdom 1432,230 · tournament 1190,232 |
| keep.gate | arch stone · doors oak | panorama 1703,202 · kingdom 1187,230 · tournament 1469,234 |
| keep.garden | terrace stone · beds earth | kingdom 1026,305 · tournament 1140,410 |
| lists.gallery | posts oak · benches pine · canopy linen · trim linen | panorama 1861,328 · kingdom 1127,432 · tournament 852,533 |
| lists.rail | posts oak · rails pine | panorama 1854,355 · kingdom 957,493 · tournament 919,620 |
| lists.approach | surface gravel · verge earth | panorama 1776,400 · kingdom 1155,484 · tournament 1162,769 |
| lists.fence | posts oak · rails pine | tournament 441,722 |
| village.one | roof tile · chimney stone · masonry stone · timber oak · windows oak · door oak · foundation stone · shutters pine | panorama 1416,280 · kingdom 194,388 · tournament 417,389 |
| village.two | roof tile · chimney stone · masonry stone · timber oak · windows oak · door oak · foundation stone · shutters pine | panorama 1355,297 · kingdom 213,395 · tournament 233,384 |
| village.bank | roof tile · chimney stone · masonry stone · timber oak · windows oak · door oak · foundation stone · shutters pine | panorama 1496,402 |

## Required variations by material

Supply weathered, neglected, damaged and repaired states, plus ruin only where the structural limit allows it. Keep the base plate untouched. Repaired variants should retain traces of earlier work.

* Tile needs bleached courses, moss, lifted or missing clusters and fresh replacement tiles.
* Stone needs damp staining, lichen, softened joints, missing coping or displaced blocks and repointed patches.
* Oak and pine need sun-grey grain, swollen edges, missing boards, rehung joinery and matched replacement lengths. Wheels require registered rotating spokes and static bearings.
* Linen needs faded dyes, frayed or missing panels and restitched sections aligned to moving cloth.
* Gravel and earth need ruts, encroaching verges, washed edges and resurfaced or tended patches.

The cottage already has registered ivy and roof loss in the master, Coast and Homestead. Close work reuses tile, roof-colour, moss, wall, step and lane masks. The original paintings contain baked-in wear. Fully intact restoration needs clean plates. Other assets above remain outstanding and state-only. No workers or new paintings supplied.

## Assignment 9C · Missing decline artwork

The behaviors below exist as state or thinning only. Nothing was painted, filtered or cracked to imitate them, and the 20 landmarks above still have no aging artwork. They must not be presented as visually complete. Each row needs separate, transparent, perspective-registered plates matching existing silhouettes, light and scale.

| Need | Used by | Notes |
| --- | --- | --- |
| Guards and watch patrols, foot and mounted, walking and standing | unrest, raid | `life.unrest` and `life.closed` are ready. No clean guard sheet exists in the people ledger. |
| Families gathering belongings and departing: bundles, handcarts, children and elders on the road, with packing and walking poses | unrest, raid, fall | The ledger lists displaced families and refugee carts as registry descriptions only, because the historical references have opaque backgrounds. Residents currently fade at their own thresholds. |
| Closed and barred gate states for keep.gate, plus a shuttered village lane | raid, fall | `life.closed` is true during a raid. No art. |
| Abandoned equipment: dropped tools, overturned cart, unattended market stall, unhitched wagon | raid, fall | Prop plates per district with the existing ground contact shadow. |
| Fallow field overlays for the valley fields in panorama and Kingdom, and overgrown garden and lane plates for settlements other than the Fold | fall, abandonment | The Fold's garden and lane already follow its structure condition. Other settlements' structures deteriorate in state only. |
| Wheel spin-down and a stilled-water frame for each mill | fall | The wheel holds a resting angle when the mill is idle. It stops in one step, not gradually. |
| Raid damage variants: scorched or breached timber, gate, tile and banner for the keep and village landmarks | raid | Localized to registered components. Damage is stored in 9A components and limits. |
| Traveler variants with packs on the abandoned approach roads, walking and pausing | rediscovery | Existing visitor, rider and walking sheets are reused. |
| Wildlife that reclaims abandoned lanes and yards | abandonment | `life.reclaim` is exposed but no wildlife consumer reads it yet. |

## Assignment 9D · Missing reconstruction artwork

State and behavior exist for these items. Nothing was painted or filtered. Landmark aging art is still unsupplied for the 20 other landmarks and for every rebuilt state, so rebuilt buildings keep their original plates and show no visual difference.

| Need | Used by | Notes |
| --- | --- | --- |
| Mason, carpenter, blacksmith and laborer working poses with surveyed routes at each rebuilt landmark: lifting, setting stone, sawing, hammering, carrying | restoration | The ledger holds a masonry sheet reserved for repair (0), a carpenter needing haze removal (9) and a smith with a baked checkerboard (17). Clean transparent versions and routes are needed. Only the Kingdom carpenter and field farmer routes exist today. |
| Scaffolding, ladders, stacked timber and stone, and a worksite shadow, per landmark | restoration | Props registered to each anchor. |
| Repaired variants that keep traces of earlier work: patched tile, repointed stone, rehung and replacement timber, restitched linen, resurfaced gravel | restoration, renaissance | Listed per material in the first table of this file. They are required for every landmark. |
| Rebuilt and replacement components after a rebuild (generation increases): roofs, doors, wheels | restoration | Needed where a component falls below 0.3. |
| Permanent ruin states for the 15% of civic and productive buildings that are never rebuilt | restoration | Ruin plates should show gutted roofs and fallen masonry, kept distinct from damage states. |
| Cleared and replanted garden, lane and field plates for the other settlements, plus tilled and sown field overlays | return, renaissance | The Fold already follows its component condition. The valley fields have none. |
| Settlement-specific wildlife retreat poses and tracks near restored areas | return | Visibility is thinned by hash. No new animals. |

## Assignment 9E · Visual-state interface for 9F

`visualState(component,building,generation)` in `engine/structures.mjs` yields the stable states below. No artwork was added or filtered; every state currently shows the original plate.

| State | Meaning | Art needed |
| --- | --- | --- |
| original | untouched since construction | present (approved plates) |
| weathered | condition below 0.8 (stages weathered and neglected) | light-wear plate or filter per material |
| damaged | condition 0.2 to 0.4 | broken roof, gaps, fallen shutters |
| ruined | below 0.2, or a permanent remnant | gutted, collapsed, overgrown |
| rebuilding | a repair or rebuild is in progress | scaffolding, timber stacks, workers |
| restored | repaired at least once | patched tile, repointed stone, replacement timber |
| inherited | built by an earlier generation | aged, weathered-but-lived-in variant of the original |

Provenance (`original`, `maintained`, `repaired`, `rebuilt`, `abandoned`, `remnant`) is also exposed for variants that keep traces of earlier work. Permanent remnants need a distinct ruin plate for each of the 15% of civic and productive buildings that can be lost; the registry records which in `ruins`. Nothing here replaces the 9C and 9D lists.

## 9F · Registered materials and sites

All rows remain **partial**. P covers the shared Western, Eastern and Overview
painting, subject to visibility. C is Coast, H Homestead, K Kingdom and T
Tournament. A face is a local material sample within the original silhouette.
The [manifest](history/manifest.tsv) lists exact combinations of state, part
and perspective. See [placements](../engine/historical-art.mjs) for bounds
and shear. A blank combination retains its previous appearance.

| Registry | Currently visible | Still needed |
| --- | --- | --- |
| fold.cottage | P C H chimney and repaired, rebuilding or inherited roof courses alongside legacy loss and ivy. H lintel and door | Clean intact plate, foundation, windows and full wall sequence |
| fold.garden, fold.lane | H wall patch, P C track, C verge, existing H reclamation | Gate, full road and garden states |
| village.one, village.two, village.bank | Roof courses across registered views. Flues on the first two. Selected door, shutters, timber and stone, P roof scaffold on one | Survey every opening, especially distant and hidden walls. Gutted roof silhouettes and replacement structures |
| keep.tower, keep.turret, keep.curtain | P K T masonry, selected battlements and permanent curtain debris | Turret roof, moving cloth variants, authentic breaches, windows and ruined skyline |
| keep.gate, keep.garden | T door inside arch during closure or high unrest (>0.6), damaged oak and arch wear. K T terrace and vegetation | P K gate identity and registered doors, planted beds. K anchor is an arcade |
| fold.mill, valley.mill | P C and K T roofs, masonry, moving rim, work props and stones after loss. Valley flue and selected openings | Broken spoke masks, shaft, full replacement wheel, foundation and collapsed shells |
| valley.windmill | P masonry and permanent debris | Isolated sail and shaft states. Existing rotation retained |
| fold.crossing, valley.crossing, village.crossing | P C, P K and P T arch and parapet faces. K mason and stone on parapet repair | Deck, foundation and water-free collapse variants |
| lists.gallery, lists.rail, lists.fence | T bench timber, P T stand trim, P K T course rail and T fence. T scaffold and timber. Unsafe gallery suppresses audience | K stands, collapsed benches, missing rails, torn cloth matching existing moving banners. Painted tent figures remain |
| lists.approach | T K path, P T growth, T observer, cart and work wagon | Full lane and surface states |

Fallow and shoot patches follow village life in P K. The Keep's growth uses
the Tournament district even in K. Permanent stone and shrubs are limited to
registered losses. The supplied pixel ruins, monuments, wells, graves and
whole structures have no matching painterly replacement sites. New well,
arch, foundation and former-path remnants need historical identity and
matched plates. No new settlement, clock, save key or permanent prop logic.

## 10A · Candidate coverage

[Sheet and group map for all 21 IDs](evolution/README.md#assignment-map). Existing 9F placement contracts remain unchanged.

## 10B · Architectural evolution ledger

Reuses the 9F renderer, placement rows and visual states. No new renderer, clock, save key or registry ID.
Ten cells from the 10A residential and keep sheets were appended below the 9F region of `history.webp`
(768 × 807 → 768 × 877, +57 KB; the 61 original cells and their rectangles are unchanged).
Rebuild with `python art/evolution/integrate_10b.py`. Rollback is the a331e5f atlas, cells and manifest.
Selection is by `material(kind,state)`, so every view of a landmark resolves the same cell for the same state.

| Landmark | Integrated in 10B | Views |
|---|---|---|
| village.one, village.two, village.bank | `roofGap` (damaged), `roofRafters` (ruined), `roofRepair` (restored trace) as inset overlays within the surveyed roof slope | P K T (bank P only) |
| village.one, village.two, fold.cottage, valley.mill | Chimney bodies `flueWeathered`, `flueNeglected`, `flueRestored`. Damaged keeps 9F `chimney` | P K T C H as surveyed |
| village.one, fold.cottage, valley.mill | `doorNeglected` door leaf (ivy-grown planks), new for the neglected stage | K P T H |
| fold.mill, valley.mill | Same roof overlays as houses | P C, K T |
| keep.tower, keep.turret, keep.curtain | Ashlar faces `keepWeathered`, `keepRestored`, `keepInherited` in place of the cottage rubble faces that 9F used for those states. Damaged, ruined and neglected keep the 9F breach, foliage and lichen faces | P K T |

Unchanged by design: flags and banners, the keep skyline, mill and windmill rotation, rim wear, spectators and tournament behaviour.

### Rejected artwork

- Whole door sprites (s16.000–006, s00.072–079): arched stone frames ghost against the painted openings. The Fold door showed a second arch inside the doorway. Only the door leaf was kept.
- Framed window and shutter cells (s00.040–055, s16.013–022, s01.063–071, s02.052–060): a restored window with a stone sill sat in a half-timbered storey and changed material identity. Keep openings are arrow slits, not framed lancets.
- Chimney sprites with pots and flared footings (s16.034–043), including the ruined stump: partial stumps would leave the painted chimney standing above them. No collapse mask.
- Tower, castle and mill whole-building and ruin cells (s02.000–008, s01.000–008): silhouette and skyline changes need clean background plates.
- Curtain and battlement strips (s02.016–033): merlon spacing differs from the painted skyline.
- Windmill sails (s01.027–034) and shafts (s01.036–044): the painted sail head is a 60 px rotating mask. Replacing it would change landmark identity and the rotation draw. No isolated wheel and backing cells exist for broken spokes.
- Crossings: abutments (s03.010–014) carry painted water and grass. Arch rings (s16.035–041) would double the painted arch edge. No deck mask or foundation survey.
- Tournament: bench, rail and fence cells (s04.006–013, s04.046–053, s03.022–027, s14.110–112) are thin square-cut timber. The painted fence and stands are thick painterly logs and tiered planks, so overlays read as a second structure.

### Missing perspectives and gaps

- Windows, shutters and doors: no compatible cells. Existing 9F panes and doors remain.
- Panorama (P) keep, crossings and houses are too small for detail beyond roof and masonry faces.
- Coast and Homestead: roofs of the cottage are owned by the legacy loss and ivy masks, so no 10B roof overlay was added there.
- Collapse: no complete structural collapse. Needs accurate replacement masks and background reconstruction for every view.
- Still open from 9F: turret roof, keep gate in P and K, broken spokes, shaft, foundations, decks, K stands, missing rails, torn cloth.

### Limits

Owner visual review is open for all 10B faces. The author reviewed a small set of Chromium crops (roofs, chimneys, keep faces in damaged and restored states), then replaced the door sprite with a leaf face after seeing ghosting. The leaf face and the final packaged frames were not visually inspected. Roof gap overlays soften the dark 9F holes rather than replacing them.
Packaged check (`python engine/architecture_review.py REFERENCE_HTML OUTPUT`): protected Grove, Spring and Sanctuary frames identical in ten states. Median 26.35 ms per frame across six views in cloud Chromium, against 29.29 for the 9F package in the same run (noise level). No TV profiling.

## 10C · Natural reclamation ledger

Reuses the 9F/10B renderer (`paintHistory`, `historySites`, `material`), `life.reclaim`, village `generation`/`progress`, `life.farming`, building `remnant` and the existing seasonal factor. No new simulation, save field, registry ID or dependency.
Six cells from 10A sheets 03, 05 and 06 were appended below the 10B region of `history.webp` (768 × 877 → 768 × 1016, +77 KB; the 71 earlier cells and their rectangles are unchanged). Rebuild with `python art/evolution/integrate_10c.py`. Rollback is the a9054c5 atlas, cells and manifest.

| Cell | Rule | Where | Behaviour |
|---|---|---|---|
| `fallowOvergrown` (s05.000) | `overgrown`: (reclaim − .5)/.4, summer-weighted | Existing Kingdom field footprint, P and K | Starts only past half reclamation, layered on 9F `fallow`. Recedes as habitation returns |
| `tilled` (s05.008) | `tilled`: farming × restoration progress, generation > 1 | Same field | Cleared soil precedes 9D `shoots`. Absent in generation 1 |
| `plough` (s05.024) | `leftBehind` (fall, raid, abandonment, rediscovery) | Kingdom field, inside the surveyed footprint | Leaves when the village returns |
| `foundationLow` (s06.019) | `remnant`, valley.mill | Kingdom, under the 9F `fallen` debris | Permanent once the registry records the loss. Never faded by growth |
| `ivyMound` (s05.039) | `remnantGrowth`: reclaim × 1.5, only with a remnant | Beside the same debris | Grows over time, never covers the stone |
| `laneOvergrown` (s03.015) | `material('road','neglected'|'ruined')` | fold.lane P, Coast | Restored and rebuilding keep 9F paving and gravel |

Existing 9F `fallow`, `bush`, `sapling`, `verge`, `turf`, `rubble`, `fallen` are unchanged, so earlier reclamation still reads.

### Rejected or deferred artwork

- Neglected and restored gardens (s05 beds and plots, s03 gardenWall, s02 garden): no surveyed garden bed in any view. Only the Fold garden wall exists, in Homestead, and its painted plane has no overlay room. Not placed.
- Wells (s06): no approved well site, per the 10A table.
- Mill, tower, cottage and ruin whole-structure cells (sheets 01, 02, 05 ruin, 06 shells): silhouette changes need clean plates, as in 10B.
- Cobble and paving lane variants, garden walls, stairs, urns, fountain, barrels, sacks: no surveyed site. Paving and gravel remain the 9F cells.
- Other fallow, cultivation (green crop rows, wheat), bed and implement cells (barrow, rake, spade, plough 2): no extra footprint. Wheat and crop rows would duplicate 9D `shoots`.
- Foundations and remnants at Fold mill, windmill, curtain and Lists: footprints are 15–49 px, too small to carry a 70 px source cell. Not added.
- Tournament, Coast and Homestead fields: no surveyed field footprint exists there.

### Limits

Panorama sites are 19–22 px high; at that size the new cells read as texture and value change, not detail. Kingdom footprints for the plough, foundation and ivy mound are placed from the existing field and debris rectangles, not a new survey. One representative review (prosperity, abandonment, restoration, six views): prosperity frames identical to 10B, protected Grove, Spring and Sanctuary frames identical in ten states, changed pixels only in abandonment and restoration states. The crop reviewed did not isolate the field and debris sites, so the owner should check them. Median 22.29 ms per frame in cloud Chromium (not comparable to the 26.35 ms of 10B, different machine load). No TV profiling.
