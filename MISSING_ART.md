# Missing artwork register (10F.1)

Priority: H blocks Golden Age acceptance, M improves it, L later. "Considered" is what exists and was rejected.

| # | Scene / component | Considered | Why insufficient | Required artwork | Perspective, light, scale | Pri | Blocks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Homestead base plate (all Homestead and Coast views of the cottage) | Current plate (baked ivy, roof holes); owner reference `art/candidates/homestead/established-plate.webp` | Current plate shows ruin even when the Fold is established. Reference does not register with the current plate (doubled roof and chimney) | Either an established-state repaint of the **current** plate, same camera, same anchors, or an owner-approved replacement plate with re-surveyed anchors | Same camera as the approved plate; 1743 x 902 or larger; day lighting that night grading can darken | H | Yes for the Homestead |
| 2 | Homestead close-up inhabitants (gardener, household) | `people.webp` cells | A 64-unit sprite at door height (about 60 logical px) is upscaled about 2.3x and reads soft beside the 4K painting | A 3x resolution adult sheet: walk, hoe, water, carry | Door height about 73 logical px, warm afternoon light | M | No |
| 3 | Tournament mounted knights at close zoom | `rider` cells in `people.webp` | Proportion is correct (1.35 x adult) but rendered only during events and not reviewed live | Optional higher-resolution rider sheet | Tournament ground plane `tournamentAdult(y)` | L | No |
| 4 | Coast cottage window and chimney in Coast and Panorama | Existing plate | The windows are about 3 px or hidden; smoke only | Nothing required; light is procedural | n/a | L | No |
| 5 | Blacksmith with unbaked forge; stable and livestock handlers | 10E leftovers | The only smith art has a baked forge | Smith and handler sheets with separate props | Kingdom lane scale (adult 7-10 units) | M | No (10F.2) |
| 6 | Coast and Panorama maritime workers (fishers, quay hands) | None | No sheets, and the plates carry no landing | A fisher and quay-worker set and a surveyed landing | Coast native 1672 x 941, adults about 6-8 logical px | M | No (10F.2) |
| 7 | Spectator standing poses | `watch`, `clap`, `cheer` | Spectators sit; standing variants for the lists rail are missing | Standing watch/cheer cycle at gallery scale | Tournament plane, 9-11 units | L | No |
| 8 | Kingdom wall patrols at larger scale | `guards.webp` | Wall figures are about 5-6.5 units; legible but small at TV distance | Optional larger wall-top set | Kingdom wall plane | L | No |

Rejected sources: Six Stages of a Medieval Cottage (soft 3D render, different pitch, chimney and porch) and the Homestead reference plate above (does not register).

## Added by 10F.2 (not duplicating 10F.1 items)

Legend: **M** missing artwork, **I** incompatible artwork, **U** functionality unimplemented for lack of either.

| # | Type | Scene / era | Required | Considered | Why not | Perspective, scale, poses | Pri | Blocks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | M | Kingdom, Coast: unrest defences (barricades, extra watch fires, boarded shutters) | Barricade, sandbag and boarded-door overlays | `shutters` cells in the history atlas | Only shutter faces on two houses; no barricade art | Kingdom lane plane, adult 7-10 units; alpha overlays | M | No |
| 10 | M | Raid and fall: localized damage on gates and walls | Scorch, breach and broken-door faces for `keep.gate`, `keep.curtain` in Kingdom and Panorama | `gateBreach`, `breach` cells | Only Tournament has a registered gate opening; Kingdom/Panorama gate arches have no surveyed face | Native 1672 x 941 and master 724-high plates | M | No |
| 11 | M | Abandonment: debris (fallen shutters, rubble heaps, broken carts) beyond the Homestead | Debris sprites per plate | Unrest cart, Reclamation stones | Registered only at the sites listed in `historySites` | Per-plate ground contact | L | No |
| 12 | M | Fall: exodus wagons in the Kingdom and Coast views | Wagon and pack cells at Kingdom scale | `haulWagon`, `packBay` (Panorama scale) | They are about 4-6 px tall at Kingdom lane scale and have no survey for the Kingdom road | Kingdom road plane, adult 7-10 units | M | No |
| 13 | M | Return: families arriving with household goods and livestock | Walking family with child and handcart on the lane | `kinFamily`, `haulCart` (Panorama scale) | No Kingdom or Coast scale sheet | As above | M | No |
| 14 | M | Daily life: planting, pruning, feeding poultry and livestock; shepherd with sheep at Kingdom scale | Gardener and feeder cycles; flock at Kingdom scale | `garden`, `water`, `flock` | `garden` exists, others do not; `flock` is Panorama only | Kingdom 6-8 units | M | No |
| 15 | M | Trades: blacksmith, mason at work, stable hand, fisher, quay hand | Worker sheets without baked props | `hammer`, `mason` rows in `works.webp` | Smith art has the forge baked in; no stable or fishing sheets | Kingdom lane and coast plane | M | No |
| 16 | U | Night watch and watch fires | Guard at post with lit brazier, night grade | Existing guard cells | The population layer deliberately returns nobody between 19.5 and 6 h (contract in `population.test.mjs`); changing it is a design decision, not artwork | Kingdom wall plane | M | No |
| 17 | U | Farm -> grain wagon -> mill -> village as one visible chain | Flour sack carts with unload pose at the mill door | `millCarry` (coast), `harvest-carrier` (panorama) | Both legs exist separately in different views; no shared vehicle or unload animation | Mill door plane | L | No |
| 18 | U | Livestock moved between pastures | Flock route between two surveyed pastures | `pasture` route (Panorama) | Only one grazing area is surveyed | Panorama plate | L | No |
| 19 | M | Generational architecture (a second prosperity differing from the first) | Alternate roof, banner and garden faces | `inherited` states only | Atlas has no second-generation art; Phase 11E | Per building face | L | No |

## Added by 10F.3 (era differentiation)

| # | Type | Scene / era | Required | Considered | Why not | Pri | Blocks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | M | All views, abandonment and rediscovery: banners and pennants | Furled, tattered or absent cloth faces on keep and tournament fabric | Moving cloth tiles baked from the plate | The flag is painted into the plate and the cloth overlay animates it; there is no plate without it, so it flies in every era | M | No |
| 21 | M | Fall: breach, scorch and broken-door faces for Kingdom and Panorama gates | See item 10 | `breach`, `brokenPane`, `roofGap` (drawn once a part is damaged) | Faces exist only where surveyed, so a fall reads mostly through weathering, lights and people | M | No |
| 22 | M | Return and renaissance: a visibly different second generation | Alternate roofs, banners, gardens | `inherited`, `restored` overlays | Only overlays on existing faces exist (11E) | L | No |

## Added by 10F.3B (environmental immersion and cinematography)

| # | Type | Scene | Required | Considered | Why not | Pri | Blocks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 23 | M | Whole Tapestry clouds | A second, independent cloud layer plate (or separated cloud sprites) | The single painted strip, tiled | Banks are cut from the same strip at different speeds; true parallax with distinct formations needs separate artwork | L | No |
| 24 | M | Large foreground trees, overhanging branches, shrubs near water, exposed coastal foliage | Isolated foliage layers with masks per crown, branch and shrub | Existing crown atlas (`canopy.mjs`) | Only the surveyed crowns are separable; branches and shrubs are painted into the plate, so they cannot move without distortion | M | No |
| 25 | M | Sunken Sanctuary seaweed and wildlife | Per-plant occlusion masks and isolated seaweed layers for the painted kelp in the bed | Animated kelp sprites in `plants` | Sprites already draw after the fish (so the turtle passes behind them), but the kelp painted into the bed plate cannot occlude | M | No |
| 26 | M | Night watch | Lantern-carrying guard and a guard variant lit by a brazier | Existing guard cells, graded by the night pass | None compatible; the existing guards are darkened to silhouettes | L | No |
| 27 | M | Ancient Spring and Sanctuary entry | A dedicated waterline-crossing strip for the dive (rim, bubbles, meniscus) in addition to the existing passage | `surfacePassage` | Existing passage reused unchanged; no new art needed unless the owner wants a different crossing | L | No |

## 10F.5B status of the Homestead artwork requirements

| Requirement | Status |
| --- | --- |
| Prosperous cottage, three perspectives (close, Coast, distant) | Integrated as registered cut-outs on the Homestead, Coast, Whole Tapestry and Western Realm plates. Surrounding landscape from the new paintings is **not** adopted (see limitation) |
| Deterioration overlays (roof tone, moss, openings, masonry, chimney, windows, door, gate) | Integrated; continuous per-component. Gate: weathering of the plate gate only. Foundation and timber have no layer |
| Reconstruction overlays | Partially integrated: fresh tile and fresh masonry patches driven by `c.work` progress; no scaffold on the wall itself |
| Roofer, carpenter, mason, carrier, ladder, scaffold, tile, timber, stone, wheelbarrow, bench | Integrated (roofer only the 2 ladder frames; kneeling roof frames rejected) |
| Household animations (walk, basket, firewood, sweep, plant, water, harvest, hens, children, elders) | Integrated, partial for baked hens/dog/bench; laundry incompatible (rejected) |
| Doors, windows | Integrated (weathered, damaged/cracked, broken) |
| Gates and walls from Sheet-1 | Incompatible with the plate (own posts); not integrated |
| Vegetation/ivy from Restoration Sheet-1 | Still missing; existing ivy and reclamation remain |
| Limitation | Full-plate replacement (trees, water, foreground from the new paintings) needs a re-survey of canopy, verge, ground, water masks and stamps. Owner decision required |

## 10F.5B.1 · Native architecture

The coast and master now borrow roof courses from their own painting. Retain the 10F.5B yard and source archive. No full replacement cottage is needed.

P1 requires a registered Kingdom study using the [master and close views](reference/10F.5B.1/). Project both river crossings, branch roads, left-bank houses, lists, ridge windmill and right-bank wheel onto a common plan. Mark sight lines and occlusion for the village spire. Reconcile the height, roof type and spacing of the red turrets with the square keep and rounds in Kingdom and Tournament before painting. Do not erase a tower on visibility alone or alter the approved eastern plate.

P2 needs feathered stone and scaffold masks following the coastal arch, parapet and window reveals, plus fine tile retouch on the small Western roof. P3 can add separate aging of the distant chimney and visible masonry without revealing the concealed garden.

## 10F.5C · Registered art requests pending approval

Use [numbered plates](LANDMARKS.md) at original resolution. Rectangles below give left, top, width and height in source pixels before viewport cropping. Supply transparent overlays at exactly the stated size with matching registered clean background masks for displaced silhouettes. Work within each perspective. Retain separate occluders, light apertures, banner pins and damaged variants. The 2172 × 724 master and its eastern crop are locked.

| Priority and comparison | Required study and registration |
|---|---|
| P1 · [Keep](reference/10F.5C/landmarks/keep.jpg) 01–05, 25, 48 | M (1530,52,300,180) fixes the high central cone, stepped pointed flanks and curtain on the skyline. Produce K (1020,0,600,360) and T (1000,0,600,360). In the upstream view keep the dominant shaft centred at K x1390, western bastion x1226 and right wall above the cliff. At rail height separate T rear square mass x1343 from the forward roof x1280. Keep the visible T arch x1469 y234. Survey hidden gate routes before drawing any K opening. Protect the treeline, both falls, outer frame and flag silhouettes. Match roof planes, not a count of exposed tips. |
| P1 · [Steeple and houses](reference/10F.5C/landmarks/village.jpg) 10–12, 22 | Compare M (1290,190,300,180) and T (176,300,400,240) with K (92,222,500,300). Establish the use of the pointed shaft at K x330 and the sight line behind the first roof row. Submit a K study retaining the domestic ridge, riverbank, canopy and live flues. If a lower profile is approved, isolate K (294,288,80,135) behind the gables, with a matching wooded background and remapped window. No invented church on M. |
| P1 · [Crossings and mill](reference/10F.5C/landmarks/crossings.jpg) 13–16, 27–31 | M (1360,246,400,240) shows two single openings. Supply K (780,260,800,480) looking toward the lists and T (205,256,600,360) looking across the field. Trace the same two landings, road forks and mill reach on a common plan first. The K mill extends past the comparison crop. Include a separate K (1352,288,320,384) bank layer. Preserve the working wheel plane, T hub (360,471), foreground branches and water masks. Confirm which crossing is seen behind the rail before changing any ID. Keep ridge sails independent. |
| P2 · [Fold](reference/10F.5C/landmarks/C.jpg) | Retain prior 10F.5B.1 requests for native tile and temporary work masks. No new landscaping. |
| P3 · [Eastern valley](reference/10F.5C/landmarks/E.jpg) | Establish tent sequence and cascade sight lines from the above crops before any additional painting. No dedicated underwater animation work here. |

## 10G.0 · Seasonal artwork (deferred)

Autumn, winter, spring and transitional states for Tapestry, East, Kingdom, Tournament, Homestead and Grove are specified in [10F6_SEASONAL_ART.md](10F6_SEASONAL_ART.md) as separable registered layers (permanent, deciduous, evergreen, ground cover, agricultural, snow and frost, transitional). No production before the textured acrylic direction and a representative sample are approved.

## 10H · Sanctuary dolphin (supplied and integrated 2026-12-24)

A twelve-pose swim cycle is in `art/depths/dolphin.webp` (built by
`reference/artwork-library/dolphin.py`). Still wanted: transition frames for banking, climbing and
diving in the same registration; the supplied single poses have none.

## Artwork library (2026-12-24)

See `reference/artwork-library/MATRIX.md`. Quarantined: the pixel-style mill, ruin, house, repair,
defence and banner sheets, the wagons, the flat botanical sheet and the dappled-light panels. Damage,
defence, banner and reconstruction overlays therefore remain missing: supply them in acrylic impasto,
transparent, one object per cell, drawn for a named building.

## 10H.3 (2026-12-24)

Replacement impasto sheets arrived and their ground props are integrated. Still wanted, if wanted at
all: damaged and repaired versions of the approved buildings, painted to match each view, and frame
cycles for mill workers.

Refinement pass: no replacement was required. Wanted for quality: a six-to-eight-pose creel walk with
clearly alternating legs; smithy, stable and goods drawn at the Kingdom's distant three-quarter angle
(the current side-on art is repainted, not redrawn).

### Outstanding requirements after the refinement (recorded 2026-12-24)

All art: transparent background, classical acrylic impasto, lit from the upper left, one consistent
foot pivot and scale across a sequence. Never repaint the approved plates.

| Need | Requirement |
|---|---|
| Creel carrier walk | 6 to 8 frames, side view, legs clearly alternating, basket and identity matching the current carrier; loops cleanly |
| Kingdom smithy and stable | Forge, anvil, smith, horses and stable hands in the village's distant three-quarter view, covering the poses now used |
| Forge at night | No new art required if drawn as light; a lit-mouth variant of the three-quarter forge would help |
| Landmark deterioration and reconstruction | Damaged and repair-in-progress states of each approved landmark, painted per view to register over the plate |

Foreground occlusion and placement reservations are engineering work (see HANDOFF.md).

## Added by 10H.4

| # | Type | Required | Why |
| --- | --- | --- | --- |
| 10H4-1 | M | Dolphin transition frames on true transparency, at production size | Supplied frames have water baked in |
| 10H4-2 | M | Stable activity cycles drawn over one consistent horse | Supplied poses change the horse between frames |
| 10H4-3 | M | Mill loading, stacking and cart cycles with separate carts, several frames each | Supplied sheet has one pose per action |
| 10H4-4 | M | Clean backgrounds (or separate cloth layers) for the banners that can only fade | Inpainting behind them left visible smears |
| 10H4-5 | M | Homestead cottage deterioration painted to register with the current plate | Current overlays read as subtle |

## 10H.5 · Current outstanding artwork

This section supersedes the earlier lists where they differ. Reference crops, registration masks and
prompts are in [reference/10H5](reference/10H5/README.md).

| Need | Folder | Why existing material cannot do it |
|---|---|---|
| Repaint behind the arch banner (`kingdom.banner5`) | `kingdom-arch-banner` | The voussoirs would not rebuild cleanly; it still only fades |
| Repaints behind four very small panorama cloths | `panorama-small-cloths` | Not attempted this round; they only fade |
| Mill loading, unloading and cart cycles | `mill-activity` | Only a carry cycle exists |
| Stable grooming and leading cycles (optional) | `stable-activity` | The current poses read consistently; more motion needs one horse drawn across frames |
| Dolphin turn and bank frames | `dolphin-turning` | The rise and dive glides are integrated; no supplied pose turns |
| Cottage paint-overs, prosperous and abandoned (optional) | `homestead-states` | Wear is built from plate materials; sagging timbers would need new painting |

Resolved since the older lists: banner backgrounds for all but the five cloths above (items 20 and
10H4-4), the Homestead wear layers (10H4-5, pending owner judgement of the look), and the dolphin
rise and dive frames (part of 10H4-1).

