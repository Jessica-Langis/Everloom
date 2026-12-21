# 10G.4A audit: how the artwork is built and what could break

Method: one coordinated pass. `discover.mjs` imports the application modules and records the registry. `render.mjs` renders every registered view from a fresh package build made in a temporary directory with `engine/build.py` (the committed `index.html` was built before the 10G.3E acrylic plates and is intentionally untouched). Existing tooling reused: `engine/build.py`, `art/acrylic/register.sh`, the 10G.3C inventory, manifest and `check.py` (still passes: 1,358 records, 326 batches). Nothing outside `reference/10G.4A` and the root summary was changed.

## 1 Registered destinations (discovered from `engine/destinations.mjs`)

Ten views: tapestry, coast, homestead, grove, east, kingdom, tournament, overview, ancientSpring, sunkenSanctuary. "Western Realm", "Eastern Tapestry" and "Whole Tapestry" are the three panorama windows (tapestry, east, overview). "Untamed Coast" is a territory, not a view (`engine/ENVIRONMENT.md`). Parents: coast under tapestry, homestead and grove under coast, ancientSpring under grove, sunkenSanctuary under coast, kingdom under east, tournament under kingdom. Camera data is in each manifest.

| Views | Active plate | Native size | Original master |
|---|---|---|---|
| tapestry, east, overview | `art/acrylic/panorama.webp` | 2172 x 724 RGB | `art/Painterly Coastal Castle Valley.png` |
| kingdom | `art/acrylic/kingdom.webp` | 1672 x 941 RGB | `art/medieval/Golden Valley Kingdom Panorama.png` |
| tournament | `art/acrylic/tournament.webp` | 1672 x 941 RGB | `art/medieval/Sunlit Medieval Tournament Valley.png` |
| grove | `art/acrylic/hollow.webp` | 1671 x 941 RGB | `art/grove/hollow.png` |
| ancientSpring | `art/acrylic/ancientSpring.webp` | 1674 x 939 RGB | `art/depths/ancientSpring.webp` |
| sunkenSanctuary | `art/depths/sunkenSanctuary.webp` | 1674 x 939 RGB | `art/depths/originals/sunkenSanctuary.pre-6c.webp` |
| coast | `gallery/fold.png` | 1672 x 941 RGB | `gallery/fold.png` |
| homestead | `art/homestead/acrylic/yard.webp` | 1672 x 941 RGB | `study/art/yard.png` |

Every plate is a single flat painting. There are no separately painted foreground, middle-ground and background layers for the landscapes. Depth comes from the painting itself plus code-defined masks and small cut-outs registered to it. The cut-outs and repair patches that are separate files are listed per destination ("static-repair" and "state-driven" layers).

## 2 What is static, animated or state-driven

- **Static painted:** the eight plates, three Coast season plates, four cottage cut-outs, three Kingdom repair patches, the Homestead verge occluder, three approach plates, the borders (omitted from clean renders).
- **Animated from the plate (no separate art):** panorama water, ships, cloud banks, leaf crowns, mill wheels and cloth are sampled from the plate pixels inside hand-traced masks. Grove stream runs, pool glints, leaf silhouettes and the four rotating specimens are painted over the plate. Replacing a plate therefore re-skins these automatically if the painted features stay under the masks. This is the largest saving in the plan.
- **Animated from sprite files:** wildlife, fish, flowers, flags, horses, plants (see `inventory/sprite_queue.json`).
- **State-driven:** cottage wear cells, history overlays, smoke, window glow, people, Coast seasons (plates blended in four woodland masks). Seasons for every other view are procedural (crown atlas tint), so they need no seasonal art.

## 3 Geometry that replacement art must respect

- All code coordinates are native plate pixels, 800x450 scene units (x plate/800) or 450-high panorama units (x 724/450). Plates are not all the same size: 1671x941 (Grove), 1672x941, 1674x939, 1675x939, 2172x724. Match them exactly; do not resize or crop.
- **Water views are cropped.** Ancient Spring and Sunken Sanctuary draw the plate scaled 1.16 about its centre, so the outer 7% on each side (the sewn rail band) is never visible; the trim is drawn separately (`engine/underwater.mjs`). The Kingdom is cropped to `[64,18,672]`. These windows are outlined on the landmark maps.
- Panorama windows: tapestry offset 0, east offset 550, overview full 1350 (`shared/panorama/cameras.jpg`).
- Grove is drawn contain-fit on the 1920x1080 canvas with no parallax.
- Aligned zooms pivot on anchors: Fold chain [450,283] to [575,237] to [570,54]; Keep chain [502,110] to [687,83] to [617,76]; Grove ridge points tapestry [584,104], overview [346,139], coast [551,98]; dive entries Grove [580,306] and Coast [167,246] (`shared/transitions`).

## 4 Shared world state and the no-humans rule

One civilization (`realm` western, authority unit `village`) drives every view; units are fold (homestead), shore (coast), village (panorama, kingdom) and keep (tournament). Discovery confirms `humanDistrict()` returns nothing for grove, ancientSpring and sunkenSanctuary, so no settlement unit and no people exist there (`inventory/shared.json`). Replacement artwork changes none of this and must not add figures, buildings or landmarks to those three.

## 5 Continuity: existing defects and risks (documented, not corrected)

| ID | Severity | Finding | Evidence | Owner decision |
|---|---|---|---|---|
| C1 | high | The Homestead cottage is four separate paintings that do not share one architecture. Chimney count, roof colour and pitch, window count and door placement differ between the Layer 3 yard cottage (acrylic) and the Layer 2 coast cottage; the tapestry and panorama cottages differ from both (second small chimney, different door). | Visual comparison of art/homestead/acrylic/cottage.webp, coast.webp, tapestry.webp, panorama.webp (shared/cottages.jpg). Registration residuals are recorded in art/homestead/README.md (Homestead 5.1-21.0 px, Coast 3.5-11.4, Tapestry 2.3-6.6, Panorama 4.3-13.3). | Which cottage design is canonical; likely Layer 2. |
| C2 | high | Grove wildlife sheets (pool, visitors, turn) were generated against the original hollow.png pigment. After a Grove repaint they will mismatch the plate and the Spring shore windows that reuse pool.png. | art/grove/README.md; engine/spring-survey.mjs shore windows. | Accept restyle of those sheets in the same batch. |
| C3 | medium | Grove botany specimens (4 cells of botany.png) are older paint than the acrylic plate; 10G.3E already notes fungi read stronger than the older layers. | reference/10G.3E notes; art/grove/layers.mjs. | Include botany refinement in the Grove batch? |
| C4 | medium | Three styles coexist along the Grove-to-Spring and Coast-to-Sanctuary descents: Grove and Spring are acrylic; the Sanctuary and both Sanctuary approach plates are not. Moving down the Coast leaves acrylic style at the surface and original style below. The two approach plates (shorelineApproach, surfApproach) read photographic and cinematic beside every painted plate (shared/transitions/sanctuary-descent.jpg). | engine/artwork.mjs registry; reference/10G.3E; visual comparison. | Is the ocean in scope? |
| C11 | medium | Sunken Sanctuary landmark placement differs between surfApproach (ruined arches and steps left of centre) and the sunkenSanctuary plate (main arch on the right). The descent aims into an arch while dissolving between them, so the arch identity relies on the dissolve, not on registration. | shared/transitions/sanctuary-descent.jpg; engine/underwater.mjs surfacePassage translate -93*u. | Accept, or register the approach plate to the Sanctuary plate. |
| C5 | medium | Coast seasons are three full plates of the old Fold blended inside four woodland masks. A repainted base plate will not match the season plates unless they are re-derived. | engine/woodland.mjs. | Whether the base plate is repainted. |
| C6 | medium | Moving leaf crowns and the panorama canopy atlas sample the plate at fixed survey coordinates. Repainted foliage must stay under those sites (Grove 21, Homestead 20, Coast 19, panorama 11). | engine/canopy.mjs crownSites; engine/valley-motion.mjs. | None; a design constraint. |
| C7 | medium | The tapestry cottage cut-out is registered to study/art/coast.png (woven cloth plate), not to the panorama plate. The panorama uses a separate hsPanorama cut-out. Two cut-outs depict the same Fold cottage from the same camera family. | art/homestead/layers.mjs plate fields. | None unless C1 is resolved. |
| C8 | low | 10G.3E records open visual checks: brighter meadow against older distant roofs (panorama), broad willow marks meeting the old bridge (kingdom), underwater stroke scale against moving fish (spring). | 10G3E_WHOLE_TAPESTRY_ACRYLIC.md. | Owner visual review. |
| C9 | low | Standing stones are visible on the panorama ridge near the Grove survey point but are not registered in code and do not appear in the Grove plate. They are a panorama-only painted feature. | Visual, shared/panorama annotated landmarks. | None. |
| C10 | low | Pre-existing: BACKLOG VIS-001 (Tournament human-to-horse scale) and VIS-002 are listed as corrected pending owner acceptance; MISSING_ART.md still lists the Homestead base plate and maritime workers. Not artwork defects of this audit and not touched. | BACKLOG.md, MISSING_ART.md. | Owner acceptance. |

## 6 Reusable tooling: what was verified

- `reference/10G.3C/check.py` passes on main (1,358 records, 326 batches). The Style C sprite queue is reusable as is.
- **`art/acrylic/register.sh` does not reproduce the committed composites** under the ImageMagick available here (6.9.12). Re-running it in a scratch copy changes 4% (Grove) to 35% (Kingdom) of pixels by more than 60 levels. The committed WebP files sit within compression noise (3 to 5 levels) of the raw generations, including inside the polygons the script protects, so the original is not preserved there. Cause not determined: tool version, script revision or a manual step. Evidence: `inventory/register_repro.json`, `register_repro.py`. This must be reconciled before it is used as the integration recipe; until then treat the committed WebP files as the only authoritative registered plates and the originals as rollback.
- Not exercised (out of scope for a preparation audit): `art/homestead/*.py`, `art/depths/prepare.py`, `art/journeys/prepare.py`, `art/people/prepare.py`, `art/field/prepare.py`.

`art/acrylic/register.sh` is designed to composite a new painting over an original with a black-and-white mask, asserting identical dimensions. `art/homestead/acrylic/prepare.sh`, `art/depths/prepare.py`, `art/journeys/prepare.py`, `art/medieval/prepare.sh`, `art/people/prepare.py`, `art/field/prepare.py` and `reference/10G.3C` (manifest, `check.py`) cover the other families. The only extension in this assignment is `reference/10G.4A` (discovery, render, annotation and check). No new framework or dependency was added; Pillow, Node and Playwright were already used by 10G.3C and the review scripts.
