# 10F.6 · Seasonal artwork inventory (artistic development track)

Status: **inventory and specification only. No production artwork is requested, started or approved.** Per the owner, production waits until the textured acrylic and selective impasto direction is approved. Nothing here changes an approved plate, a geographic ID or the simulation. Evidence for the need: [seasonal investigation](10G0_SEASONAL_CONSISTENCY.md) (SEA-2) and its [frames](reference/10G.0/season/).

## 1. What exists

| Asset | Size | Role |
|---|---|---|
| `gallery/fold.png` (Coast summer plate) | 1672 × 941 | Master of the Coast |
| `engine/spring.webp`, `autumn.webp`, `winter.webp` | 1672 × 941 | Full-frame seasonal states of the Coast plate, composited **only inside four regions** of a blurred mask (`woodland.mjs`: three tree-mass regions and the lower foreground ground band) over the untouched summer plate, so rock, sea, buildings and water never change |
| Crown atlases (`canopy.mjs`) | 24+ sprites per view | Retint small crown sprites by `oak.bud/gold/bare` for Tapestry, Coast, Homestead and Grove. Trees in the plates stay baked |
| Procedural snow, frost, puddles, litter, trails (`traces.mjs`, `canopy.mjs`) | runtime | Driven by environmental memory. Already draws in eight views |
| Whole Tapestry, Kingdom, Tournament, Homestead and Grove plates | 2172 × 724 master, 1672 × 941 others | Single summer state |

The Coast approach is the proven precedent: **a masked seasonal state over a locked plate.** It preserves geography and architecture without repainting.

## 2. Layer separation

Seasonal change should be authored as separable, registered layers at native plate resolution, each carrying its own alpha, and driven by the shared state already exposed by the scene (`oak.bud/gold/bare`, meadow `winter`, `snowCover`, `frost`):

| Layer | What it contains | Driven by | Reusable across views |
|---|---|---|---|
| L0 Permanent | Rock, cliffs, water bodies, sky, buildings, bridges, castle, mill, fences, tents, paths | never seasonal | Locked plates and masks, as in 10F.5C |
| L1 Deciduous | Oak, willow, orchard and ridge crowns: leaf mass states (bud, summer, gold, bare with twig structure) | foliage state | One identity and state per tree mass, registered by landmark, so Tapestry, Coast and Homestead show the same Fold masses in the same state and Tapestry, East, Kingdom and Tournament the same valley masses. Pixels are shared only where the angle allows; otherwise a perspective-specific layer is authored |
| L2 Evergreen | Conifers and cypress. Mostly unchanged, with snow-load and frost-tint variants | snow cover, frost | Valley slopes, upland |
| L3 Ground cover | Grass tone and sheen, meadow flowers, ferns, reeds, litter and leaf-fall carpet | meadow phase, litter | Tileable swatches plus localized masks per plate |
| L4 Agricultural | Fields (green, ripe, stubble, fallow), orchard blossom and fruit, garden beds | meadow phase, settlement activity (later 10G.C/E) | Valley fields (E, K, T, M), Homestead garden |
| L5 Snow and frost | Snow lying on ground, roofs and boughs; frost rim; melt edges | snow cover, frost, melt | Largely procedural today. Painted needs: a snow-edge pigment set and roof and bough snow in the final texture style |
| L6 Transitional foliage | Mixed tone crowns between states, fall of leaves, first buds | blend between L1 states | Fine-grained: author the two end states and mid-state variation maps instead of all intermediates |

Rendering guarantees to keep: layer weights come from the simulation, never the other way round; one weight set per zone ([LANDMARKS.md](LANDMARKS.md#environmental-zones-proposal-r5)); blending uses a single state for both endpoints of a dissolve so a half-green, half-bare ghost (SEA-2) cannot occur.

## 3. Destination by destination

| Destination | Source plate | Needed layers | Opportunity to reuse | Protect |
|---|---|---|---|---|
| Whole Tapestry (M) | 2172 × 724 master (east crop locked) | L1 for Fold oak masses and wooded ridge; L3 hill grass and reed flats; L4 valley fields at small scale; L6 | Share the Fold masses with Coast (landmark registered). Valley masses shared with East | Master composition and the eastern crop |
| Western Realm (W) | master slice | as M | same | as M |
| Untamed Coast (C) | summer plate and full seasonal plates | Existing coverage. Remaining: re-cut the mask regions into L1, L3 and L6 so tree and ground states can be shared and driven independently; evergreens (few); L5 roof and bough snow | Seed the registered Fold layers for Tapestry and Homestead | Rock, sea, mill, bridge, cottage |
| Forgotten Homestead (H) | yard plate | L1 for the canopy crowns; L3 yard grass, fern, litter; L4 garden beds and lavender; L5 snow on roof (live roof state exists) and on the gate and wall | Crowns shared with Coast and Tapestry Fold masses | Cottage, gate, steps, household, growth and wear layers |
| Ancient Grove (G) | hollow plate | L1 canopy states (mostly oak), L3 fern and litter, L6 | Share crown style with the Fold set | Roots, pool, fixed wildlife windows |
| East (E) and Overview | master east crop | L1 valley deciduous; L2 conifers; L3 meadow tone; L4 fields and orchard; L6 | Shared with K and T by landmark | Castle, village, spire, tents, bridges, mill, windmill, locked crop |
| Kingdom (K) | 1672 × 941 | L1 willow, orchard, roadside trees, overhanging boughs; L3 meadow and bank grass; L4 fields beyond lists, orchard blossom; L5 snow on roofs, wall and ground in the style; L2 cypress states | Share identity and state (not necessarily pixels) with E and T | Keep, curtain, village roofs, spire, crossings, mill and its wheel |
| Tournament (T) | 1672 × 941 | L1 foreground oak and boughs, orchard, wisteria on the wall (flowering season); L3 lists grass and bank; L4 field and fair ground; L2; L5 | Share with E and K | Tents, grandstand, banners, rail, arch, mill |
| Ancient Spring, Sunken Sanctuary | underwater | none for seasons | Keep the existing surface light and water-level inputs | No seasonal repaint; no humans |

## 4. Authoring specification

Applies once the acrylic direction is approved. It is deliberately independent of the paint treatment.

- Deliver each layer as a transparent RGBA overlay at the plate's native size, with a matching registered clean-background mask where a silhouette is displaced (the convention in [MISSING_ART.md](MISSING_ART.md)).
- Name layers by landmark ID, layer code and state, for example `fold.oaks.L1.gold`. **Identity and seasonal state belong to the tree mass, not the picture:** the same mass keeps one ID, species, size class and state weights in every view that shows it. **Perspective-specific artwork is permitted** (and expected) where the viewing angle differs. Do not force one two-dimensional asset into an incompatible view; author a separate layer per perspective, registered to the same mass ID and driven by the same state.
- Provide end states plus a variation map rather than every intermediate state; the renderer cross-weights states from the shared foliage values.
- Keep source and provenance with each layer (the repository rule), plus reproducible optimized output.
- Validate with matched frames across the year (phases 0.1, 0.25, 0.45, 0.65, 0.8, 0.9) at identical instants for every view that shows the same zone, after R7 so snow and puddles are included.

## 5. Dependencies and order

1. Owner approval of the textured acrylic and selective impasto direction (blocks all production).
2. 10G.G (R7 validation helper) and 10G.A (R2 plate blend driven by foliage state) so that new art has the correct weights to drive it.
3. 10G.E.1 zones so that shared masses use one set of conditions.
4. First candidate set, if approved: Fold oak masses (L1, L6) and the valley deciduous masses, then ground cover and agricultural states, then L5.
5. The owner reviews a **representative technique sample** before any production batch, as AGENTS.md requires.

## 6. Not decided

Style of the seasonal states under the new treatment; whether leaf-fall is painted or procedural; whether evergreens receive snow-load variants; resolution of the Tapestry layers beyond 2172 × 724; whether the Coast four-region mask carries over to the new style. Each is an owner decision for the representative sample.
