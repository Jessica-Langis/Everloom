# Everloom · sprite preparation

[First pass](reference/10G.3C/homestead/START.md) · [Household board](reference/10G.3C/previews/round-one.jpg) · [Queue with every image and prompt](reference/10G.3C/QUEUE.md) · [Manifest](reference/10G.3C/manifest.json)

Based on a4ea8be, independent of the 3B repaint. The owner approved merging the preparation package alongside the landscape release. Sprite generation and runtime sprite replacement remain separate. The source and guide exports are for review. Start with the three paired actions in START. Do not order all 250 outputs before judging those pairs in motion.

## Census and boundaries

[Files](reference/10G.3C/inventory/files.json) records paths, dimensions, modes, SHA-256 and load names for 116 images under art, engine, gallery and study. [Cells](reference/10G.3C/inventory/cells.json) holds 431 atlas-qualified groups with 1,358 stored rectangles across 70 files. There are **48 multi-cell sprite or effect sheets**, four multi-region plates (panorama, coast, fold and aged) and 18 single-image elements. Another 25 registered images are retained as complete backgrounds, repairs, frames, seasonal plates or destination cutouts. The other 21 files are outside the runtime registry.

|Stored artwork|Cells|
|---|---:|
|Poses and animation strips, including 7 separately keyed mason states|997|
|Water panels|95|
|Condition and restoration overlays|187|
|Standalone or rigged parts and props|70|
|Vessel and legacy damage masks|9|

These are storage counts. Some poses are held still, blended, repeated or unused. The 95 water panels also animate. No count of generated intermediate frames is implied. The [267 subject families](reference/10G.3C/inventory/subjects.json) are a planning classification. They group related costumes, coats, activities and structural states. They do not establish the exact number of distinct individuals in the paintings. The game has no universal identity key for artwork. Keep every distinct pose and state within its family.

The census excludes generated brush geometry, compositing buffers, individual scenery paths and procedural anatomy as separate sprite sheets. For example, oak movement samples the yard, the grass painter grows blades from roots, and the doe painter adds legs. Complex rigs use their painter as the final authority. Null pivots or “see rig” mean that no single contact was supplied in the export. Some usage entries are system-level, and playback order, angle, beat and contact for these entries still require the linked painter or a visual check. This package is not a fully resolved per-frame rig specification.

## Source quality and reuse

[Sources](reference/10G.3C/inventory/sources.json) includes external ledger entries, all eight Homestead masters and all seven field ZIP members. [Household selection](reference/10G.3C/inventory/household-source.json) uses source xyxy boxes. Running sprites.py against staged source sheets reproduced the 55 groups and 156 cells exactly in household-cells.mjs, including pivot and k. The export uses the pre-WebP RGBA atlas. [Field selection](reference/10G.3C/inventory/field-source.json) gives tile, ZIP member, source xyxy and axis fraction. The 96 field poses were taken after existing segmentation and before reduction to 144 × 112. Field guide contact uses the native fraction. Runtime center and paw line remain 72,108. Match scale back to the runtime tile using prepare.py.

47 distinct external filenames or search patterns are referenced by the census. These include the village, migration, construction and ruin sheets, the Living Canvas and bird boards, deer, frog, owl, fox, dragonfly and marine originals. Some derivatives have only a packed path and no independently verified master. Unknown dimensions remain null. Local Backup and World exceeded the 32 MiB transfer limit, so their contents could not be checked. The repository's four 10A candidate WebPs and 1,170 surveyed rows in art/evolution/cells.tsv are separate from the runtime census. Keep their existing selection, rejection and source ledgers. A selected cell already in a people atlas should only be commissioned there.

[Roles](reference/10G.3C/inventory/roles.json) preserves roster, eligibility, route, stay, equipment and activity details. 24 human groups link to more than one roster ID through direct variant or stay matches. This is a lower bound. stoneWalk serves twelve, walk eight and stroll seven. kinFather and kinPorter recur in departures and rediscovery. haulWagon serves exodus, return and caravan. One deer body supports fawn and stag adaptations. Reuse route reflections and repeated poses. Adult and kit pivots share tile 29. Both fox walking endpoints use 30. reefFish reuses eight cells at 132 and 164 ms. The curtain uses eight poses for twelve phase samples. The spring dace derives twelve phases from one fish. Keep its procedural relationship. [Duplicate checks](reference/10G.3C/inventory/duplicates.json) found zero exact or horizontal mirror matches after alpha trimming and premultiplication. Lossy near-matches and painted identity similarity were not inferred.

## Homestead dependency map

The 21 Homestead roster entries include 13 household routines, gate-walk, two party members and five construction roles. The gate uses stroll. The visitors use kinFather and kinPorter. The roofer and garden mason pair stoneWalk with hsLadderUp and hsMason. The carpenter shares hhHammerBench. Carriers use timberWalk and sackWalk. Preserve the ladder, scaffold, tile and timber stacks, sawhorse, wheelbarrow, stone mound, barrels and gate in works.mjs. The broader exodus and return transports use the causeway. Their presence in the regional story does not place a wagon in the yard.

Keep the field rabbit, fox and hare lines, older paw and ear crops, chickadee, doe family, gray visitor, butterfly, flowers, verge, canopy, grass, water, smoke and environmental memory registered. Check the 30 wear cells against the active cottage, including threshold and restoration blends. Shared history includes permanent remnants. The three inactive perspective wear sets are retained with their surveyed placement. The 3B pilot changes only the two scenery inputs in its separate branch.

## Production estimate

|Round|Theme|Cells|Reference batches|Proposed outputs|
|---|---|---:|---:|---:|
|1|Household and domestic animals|106|21|18|
|2|Land wildlife|146|22|21|
|3|Birds and aquatic life|223|39|37|
|4|Village, farm and children|123|22|22|
|5|Crafts, merchants, court and mill|39|8|8|
|6|Horses and livestock|119|18|12|
|7|Guards and attendants|36|9|9|
|8|Tournament and flags|67|12|5|
|9|Transport and vessels|18|11|4|
|10|Migration parties|18|4|4|
|11|Plants, light and water|159|38|23|
|12|Works, damage, repair and remnants|304|122|87|
|Total|All rounds|1358|326|250|

Each sheet has at most nine positions. Separate families, perspectives, tools and damage masks remain separate. Use one output per ready sheet. The 50 retained batches and 26 reference-only batches have zero planned outputs. Review opaque mattes, keyed backgrounds, fractional flag crops, vessel reflections and embedded scenery before promoting the latter. Skip unrelated backgrounds. Revisions and failed attempts are outside the estimate. A small packed sprite may contain too little information for a convincing close-up. Seek its original before approving an identity change.

## Return workflow

1. Attach the clean sheet, prompt and approved Style C references. Keep guides separate. For split strips include the preceding approved sheet as identity guidance. Keep frame numbering and empty cells. Compare head, equipment, coat, scale and highlight continuity first.
2. Record the returned file alongside the batch ID and obtain approval. Preserve the original. Use homestead/segment.py for bands and explicit cuts, field/prepare.py for separated wildlife, and evolution/prepare.py for component surveys. Existing paths are under art. Work on staged copies. New backgrounds and joined figures require a reviewed mask. Never threshold through translucent fur or remove an attached animal.
3. Compare against the guide and cells.json. Rectangles are xywh, pivots local. k is the people scale except for the documented hare offset. Match the full sequence with a common uniform scale and explicit per-pose translations. Keep original cell dimensions and transparent padding. Do not auto-ground airborne poses, crop overflow or stretch to fit. Save ambiguous overrides for review.
4. Preview on light and dark, then ghost adjacent poses and inspect the wrap. Compare alpha bounds, count, wheel and foot contacts and attachment drift. For humans follow animation.mjs and population.mjs. Travel integrates local body height and stride. Stays use activity rate and loop or ping-pong. Sheet order is storage order. Read field-animals.mjs for selection lists and wildlife-clip.mjs for timed clips.
5. Repack approved crops with the matching household, people, history, wear or species packer. art/evolution/integrate_10d1.py and its consumers share the people packing convention. Reuse the existing WebP parameters. Verify atlas boxes and file-size deltas. Run focused Node tests from engine, build into scratch and compare identical seeded browser visits including occlusion, abandonment, return, rain and night. No new ingestion framework or runtime library is needed. No 3A branch was visible during preparation.

Run python reference/10G.3C/check.py from the root with Pillow. It verified every inventoried file digest, runtime crop bounds, sheet dimensions, occupied positions, empty trailing positions, margins and single batch assignment. The focused animation, hearth and Homestead run passed 26 tests. No replacement loops have been tested. Review the first returned sheets before integration.

Use manifest.json as the sole tracker. Supported states are Inventoried, Reference prepared, Ready for generation, Generated, Awaiting owner approval, Approved, Needs refinement, Prepared for integration, Integrated, Validated, Retained and Blocked. Preserve original, replacement, approved and systems fields. The queue is a review snapshot.
