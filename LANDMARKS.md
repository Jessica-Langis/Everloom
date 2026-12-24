# One continuous world · 10F.5C

The [Whole Tapestry](reference/10F.5C/landmarks/M.jpg) fixes geography. This survey of a4ea8be covers 49 landmarks and 146 projected centres, including the two overlapping master views. [Follow the roads and water](reference/10F.5C/landmarks/network.png) or compare the [castle](reference/10F.5C/landmarks/keep.jpg), [village](reference/10F.5C/landmarks/village.jpg) and [crossings](reference/10F.5C/landmarks/crossings.jpg). Amber points require interpretation. The diagram shows corridors, not surveyed road alignments.

## Plate index

| Map | Destination | Production source |
|---|---|---|
| [M · Whole Tapestry](reference/10F.5C/landmarks/M.jpg) | `overview` | `art/Painterly Coastal Castle Valley.png` |
| [W · Western Realm](reference/10F.5C/landmarks/W.jpg) | `tapestry` | `art/Painterly Coastal Castle Valley.png` |
| [E · Eastern Realm](reference/10F.5C/landmarks/E.jpg) | `east` | `art/Painterly Coastal Castle Valley.png` |
| [K · Kingdom](reference/10F.5C/landmarks/K.jpg) | `kingdom` | `art/medieval/Golden Valley Kingdom Panorama.png` |
| [T · Tournament Grounds](reference/10F.5C/landmarks/T.jpg) | `tournament` | `art/medieval/Sunlit Medieval Tournament Valley.png` |
| [C · Untamed Coast](reference/10F.5C/landmarks/C.jpg) | `coast` | `gallery/fold.png` |
| [H · Forgotten Homestead](reference/10F.5C/landmarks/H.jpg) | `homestead` | `study/art/yard.png` |
| [G · Ancient Grove](reference/10F.5C/landmarks/G.jpg) | `grove` | `art/grove/hollow.png` |
| [P · Ancient Spring](reference/10F.5C/landmarks/P.jpg) | `ancientSpring` | `art/depths/ancientSpring.webp` |
| [S · Sunken Sanctuary](reference/10F.5C/landmarks/S.jpg) | `sunkenSanctuary` | `art/depths/sunkenSanctuary.webp` |

## Reading the survey

Each view lists centre x,y and visible width × height as fractions of the original plate measured from top left. These are approximate envelopes around the visible feature or representative segment, never clipping masks. W and E use the original 800-unit slices at offsets 0 and 550 of the 1350-wide panorama. M excludes decorative sky and ground extensions. For displayed Whole Tapestry multiply y by 800/1350 and add 0.42 × (1 − 800/1350). K uses the uncropped painting. Its 800 × 450 logical coordinates become ((x − 64), (y − 18)) × 800/672 on screen. H shows the source beneath the retained replacement. P and S precede live water magnification. The maps and their legends are development material only.

M, W and E look down across the same slope. K looks upstream from the pool, T from the roadside across the rail with the cliff on the right. C faces seaward over the slope, H faces the cottage front with sea to left, G looks from the roots across the pool, P across and below the waterline and S up the channel toward open water. Directions are screen-relative. Far, mid and near are projected bands by centre height (below 38%, 38–64%, above 64% from the top). Raised roofs can project into a farther band than their footings. Relative size is the footprint, not a distance estimate. An omitted view lacks a reliable visible registration. Where no cover is named the marked section is exposed. Numbers in notes refer to neighbouring rows.

The first 21 keys are authoritative [structural IDs](engine/structures.mjs). Remaining slugs are permanent documentation labels only. Region names for structural rows follow [ownership](engine/settlements.mjs). A remnant uses the same ID and location as its former building. Never allocate separate historical records per view. Any new building or upgrade requires an entry, projected extents, neighbours, occlusion, masks and phase-specific work, light and remnant contacts here before implementation.

C = confirmed consistent, O = consistent with perspective or occlusion, D = minor graphical discrepancy, A = confirmed architectural inconsistency requiring artwork, G = confirmed geographic inconsistency, U = uncertain. Confidence in identity is high for C, D and G, moderate for O, low for U. A identifies a high-confidence silhouette conflict, with individual tower pairings provisional. A single-view C establishes local placement only.

| No. and identity | Key and region | Class | Projection and scale | Shape, neighbours, contacts and conflicts |
|---|---|---|---|---|
| 01 · High keep | `keep.tower` · Keep | A | M 0.779,0.219 · 0.016×0.141 far<br>E 0.627,0.219 · 0.027×0.141 far<br>K 0.832,0.156 · 0.045×0.121 far<br>T 0.800,0.103 · 0.032×0.101 far | Highest shaft above 2–4. Blue cone becomes a flat square crown. Flags, windows, masonry and camera. |
| 02 · West turret | `keep.turret` · Keep | A | M 0.766,0.246 · 0.012×0.099 far<br>E 0.605,0.246 · 0.020×0.099 far<br>K 0.738,0.222 · 0.036×0.116 far<br>T 0.762,0.151 · 0.039×0.183 far | Forward flanker beside 1. Roof vanishes in K, returns in T. Banner, lit slits and stone. |
| 03 · Curtain wall | `keep.curtain` · Keep | O | M 0.795,0.288 · 0.042×0.051 far<br>E 0.654,0.288 · 0.071×0.051 far<br>K 0.841,0.252 · 0.154×0.084 far<br>T 0.720,0.249 · 0.166×0.094 far | Across crest between 1 and 4. Trees hide base. Wall wear and debris. |
| 04 · Gate | `keep.gate` · Keep | U | M 0.784,0.282 · 0.009×0.030 far<br>E 0.636,0.282 · 0.015×0.030 far<br>K 0.709,0.276 · 0.026×0.078 far<br>T 0.879,0.251 · 0.033×0.053 far | Possible bays near 3 in M and K. Only T has a clear frontal arch. Door wear there, K approach crew below. |
| 05 · Terraces | `keep.garden` · Keep | O | K 0.624,0.329 · 0.099×0.059 far<br>T 0.693,0.380 · 0.232×0.110 mid | Planted ledges below 3. Hidden by cliff at distance. Masonry and patrol path. |
| 06 · Gallery | `lists.gallery` · Keep | O | M 0.868,0.459 · 0.049×0.036 mid<br>E 0.777,0.459 · 0.083×0.036 mid<br>K 0.547,0.471 · 0.045×0.041 mid<br>T 0.506,0.578 · 0.217×0.130 mid | Benches behind 7. K association approximate among tents. Spectators, canopy and scaffold. |
| 07 · Lists rail | `lists.rail` · Keep | C | M 0.853,0.498 · 0.094×0.048 mid<br>E 0.752,0.498 · 0.159×0.048 mid<br>K 0.529,0.517 · 0.314×0.036 mid<br>T 0.566,0.667 · 0.391×0.084 near | Horizontal enclosure below 6. Races, rails and banners. |
| 08 · Lists approach | `lists.approach` · Keep | O | M 0.820,0.543 · 0.088×0.036 mid<br>E 0.696,0.543 · 0.149×0.036 mid<br>K 0.668,0.526 · 0.103×0.052 mid<br>T 0.691,0.811 · 0.187×0.190 near | Track from crossing toward 7. Fences screen middle. Traffic and wagon. |
| 09 · Near fence | `lists.fence` · Keep | O | T 0.218,0.800 · 0.321×0.149 near | Timber diagonal beside 8. Foreground only. Timber orders. |
| 10 · Upper hearth | `village.one` · Village | O | M 0.648,0.417 · 0.030×0.096 mid<br>E 0.406,0.417 · 0.051×0.096 mid<br>K 0.102,0.453 · 0.037×0.089 mid<br>T 0.241,0.430 · 0.044×0.064 mid | Roof beside 11. Overlapping gables hide facade. Plume 1, shutters, crew. |
| 11 · Second hearth | `village.two` · Village | U | M 0.620,0.444 · 0.032×0.066 mid<br>E 0.359,0.444 · 0.054×0.066 mid<br>K 0.128,0.444 · 0.032×0.071 mid<br>T 0.151,0.436 · 0.034×0.068 mid | Second flue near 10. K stacks close together, T screened by flags. Plume 2 and tiles. Physical pairing inherited. |
| 12 · Lower bank farm | `village.bank` · Village | D | M 0.653,0.549 · 0.045×0.075 mid<br>E 0.414,0.549 · 0.076×0.075 mid | Gable cluster below 10 by 14. Tile and stone faces on left, plume 3 at right outbuilding. Single compound. |
| 13 · River watermill | `valley.mill` · Village | A | K 0.892,0.496 · 0.147×0.290 mid<br>T 0.196,0.471 · 0.062×0.101 mid | Wheel by 14 in K, by 15 in T. Half timber changes to pale stone. Wheel, windows, flue, crew and rubble. No proven M twin. |
| 14 · Lower crossing | `valley.crossing` · Village | A | M 0.764,0.567 · 0.065×0.057 mid<br>E 0.602,0.567 · 0.110×0.057 mid<br>K 0.654,0.604 · 0.249×0.126 mid | Downstream arch below 7. K shows three arches and banner. Parapet, arch, road and mason. |
| 15 · Upper crossing | `village.crossing` · Village | U | M 0.708,0.465 · 0.050×0.045 mid<br>E 0.507,0.465 · 0.084×0.045 mid<br>T 0.352,0.485 · 0.130×0.052 mid | Crossing near 10. T multi-span bridge behind 7 may be 14 instead. Retain existing binding for parapet and arch. |
| 16 · Ridge windmill | `valley.windmill` · Village | C | M 0.970,0.282 · 0.031×0.105 far<br>E 0.949,0.282 · 0.052×0.105 far | Four sails above 24. Distinct from 13. Shaft, masonry, remnants and sails. |
| 17 · Fold cottage | `fold.cottage` · Fold | O | M 0.320,0.672 · 0.051×0.093 near<br>W 0.540,0.672 · 0.086×0.093 near<br>C 0.644,0.606 · 0.266×0.226 mid<br>H 0.575,0.368 · 0.421×0.443 far | Chimney over slope near 18. Grass conceals door outside H. Roof, smoke, windows, household and zoom. |
| 18 · Walled garden | `fold.garden` · Fold | O | H 0.285,0.549 · 0.155×0.133 mid | Stone return and gate beside 17. Screened elsewhere. Gate work and wall. |
| 19 · Fold lane | `fold.lane` · Fold | O | M 0.210,0.633 · 0.092×0.135 mid<br>W 0.354,0.633 · 0.155×0.135 mid<br>C 0.278,0.603 · 0.075×0.185 mid<br>H 0.166,0.448 · 0.066×0.084 mid | Curves from 21 behind trees toward 17. Last segment inferred. Road wear and deliveries. |
| 20 · Shore watermill | `fold.mill` · Shore | O | M 0.178,0.510 · 0.031×0.081 mid<br>W 0.300,0.510 · 0.052×0.081 mid<br>C 0.260,0.441 · 0.074×0.098 mid | Wheel behind 21. Roof pitch changes slightly. Wheel, tiles, windows, mill hand and rubble. |
| 21 · Fold bridge | `fold.crossing` · Shore | C | M 0.170,0.549 · 0.040×0.054 mid<br>W 0.287,0.549 · 0.068×0.054 mid<br>C 0.201,0.498 · 0.120×0.060 mid | Single arch in front of 20. Parapet and arch wear. |
| 22 · Village spire | `spire` · Village | U | K 0.197,0.407 · 0.027×0.066 mid | Short pointed roof behind 10, lowered by owner decision 2026-12-23. Evening light. No named church or structural ID. Missing clear M or T match. |
| 23 · Field tents | `pavilions` · Keep | O | M 0.855,0.411 · 0.102×0.078 mid<br>E 0.755,0.411 · 0.172×0.078 mid<br>K 0.564,0.462 · 0.262×0.069 mid<br>T 0.666,0.574 · 0.367×0.119 mid | Peaked canopies behind 7. Flags and tent lighting. Individual order obscured. Also near red tent in T. |
| 24 · Ridge farm | `ridge-farm` · Village | O | M 0.927,0.318 · 0.027×0.054 far<br>E 0.877,0.318 · 0.046×0.054 far | Paired gables left of 16. Outside near frame. Static. |
| 25 · Outer towers | `east-flank` · Keep | A | M 0.802,0.276 · 0.025×0.072 far<br>E 0.666,0.276 · 0.042×0.072 far<br>K 0.917,0.215 · 0.033×0.116 far<br>T 0.908,0.174 · 0.063×0.114 far | End of 3 above 7. Red cones become battlements. Branches at right. Flags. |
| 26 · Keep escarpment | `cliff` · Keep | C | M 0.771,0.336 · 0.114×0.087 far<br>E 0.614,0.336 · 0.192×0.087 far<br>K 0.730,0.364 · 0.298×0.105 far<br>T 0.549,0.450 · 0.171×0.169 mid | Rock shelf under 3 above 7. Terraces partly hide face. Mist. |
| 27 · Village fork | `village-road` · Village | O | M 0.678,0.504 · 0.058×0.069 mid<br>E 0.457,0.504 · 0.098×0.069 mid<br>K 0.246,0.505 · 0.118×0.034 mid<br>T 0.257,0.466 · 0.065×0.028 mid | Pale track at 10 toward crossing. Far turn hidden by roofs. Village movement. |
| 28 · Valley channel | `river` · Valley | O | M 0.729,0.519 · 0.084×0.174 mid<br>E 0.543,0.519 · 0.142×0.174 mid<br>K 0.450,0.716 · 0.534×0.146 near<br>T 0.282,0.530 · 0.175×0.062 mid | Flows from upper reach under crossings to 29. Banks overlap in reverse sight lines. Current and reflections. |
| 29 · Lower pool | `pool` · Valley | O | M 0.797,0.711 · 0.139×0.150 near<br>E 0.657,0.711 · 0.235×0.150 near<br>K 0.649,0.791 · 0.353×0.169 near | Broad reach below 14. Downstream outlet hidden by foreground. Ripples and heron. |
| 30 · Mountain falls | `upper-falls` · Valley | U | M 0.697,0.432 · 0.024×0.042 mid<br>E 0.489,0.432 · 0.041×0.042 mid<br>K 0.402,0.318 · 0.045×0.096 far | Cascade above village. M low shelf versus distant twin drop in K. Could be separate reaches. Mist and flow. |
| 31 · Cliff cascade | `mill-falls` · Valley | U | K 0.847,0.357 · 0.031×0.078 far | Short fall behind 13 below 3. Willow conceals tail. No demonstrated source in M. Water threads. |
| 32 · Snow ridge | `ridge` · Valley | O | M 0.771,0.117 · 0.246×0.093 far<br>E 0.614,0.117 · 0.415×0.093 far<br>K 0.495,0.185 · 0.264×0.087 far<br>T 0.503,0.236 · 0.235×0.114 far | Angular skyline behind 1. Cloud overlap. No peak-level match implied. |
| 33 · Standing stones | `stones` · Upland | C | M 0.506,0.321 · 0.023×0.036 far<br>W 0.854,0.321 · 0.039×0.036 far<br>E 0.166,0.321 · 0.039×0.036 far<br>C 0.935,0.226 · 0.047×0.032 far | **Retired 2026-12-23 (owner):** the uprights read as gravestones and were painted out of every plate. The survey point remains as the open ridge clearing beside 34; no code used it. |
| 34 · Wooded ridge | `grove` · Upland | O | M 0.432,0.246 · 0.187×0.231 far<br>W 0.729,0.246 · 0.316×0.231 far<br>E 0.042,0.246 · 0.316×0.231 far<br>C 0.717,0.128 · 0.264×0.215 far<br>G 0.500,0.421 · 0.938×0.711 mid | Trees above 35. Entry zone only. Zoom, canopy, wind and wildlife. |
| 35 · Fold stream | `brook` · Upland | O | M 0.350,0.417 · 0.167×0.195 mid<br>W 0.591,0.417 · 0.282×0.195 mid<br>C 0.688,0.292 · 0.156×0.172 far | Steps down toward 20 behind slopes. Falls and river threads. No proven direct link to spring. |
| 36 · Crooked lane oak | `oak` · Fold | O | M 0.261,0.642 · 0.069×0.180 near<br>W 0.440,0.642 · 0.116×0.180 near<br>C 0.425,0.494 · 0.209×0.430 mid | Spreading crown between 19 and 17. Wind and leaf cover. Yard tree identity uncertain. |
| 37 · Sea cliffs | `cliffs` · Ocean | C | M 0.145,0.294 · 0.100×0.081 far<br>W 0.245,0.294 · 0.169×0.081 far<br>C 0.213,0.213 · 0.158×0.091 far<br>H 0.302,0.345 · 0.093×0.050 far | Stepped headlands beyond 38. H glimpse through gate side. Surf and spray. |
| 38 · Open sea | `sea` · Ocean | G | M 0.045,0.345 · 0.064×0.093 far<br>W 0.076,0.345 · 0.108×0.093 far<br>C 0.061,0.236 · 0.090×0.052 far<br>H 0.226,0.366 · 0.027×0.034 far<br>S 0.470,0.347 · 0.457×0.402 far | Open water seaward of 37. Ships and marine dive. Old approach selected 39. S water column only. |
| 39 · Tidal flats | `estuary` · Shore | C | M 0.073,0.498 · 0.142×0.141 mid<br>W 0.123,0.498 · 0.240×0.141 mid<br>C 0.093,0.457 · 0.123×0.164 mid | Reeds and exposed sand below 21. Mixing point partly screened. Shallows, birds and water. |
| 40 · Headland road | `coast-road` · Shore | O | M 0.154,0.426 · 0.032×0.123 mid<br>W 0.260,0.426 · 0.054×0.123 mid<br>C 0.241,0.345 · 0.052×0.108 far | Track past 20 toward 37. Bends behind promontory. Static. |
| 41 · Hollow oak | `grove-oak` · Grove | O | G 0.205,0.388 · 0.361×0.695 mid | Fork and exposed roots above 42. Owl and canopy. No unique wider trunk. |
| 42 · Woodland pool | `grove-pool` · Grove | O | G 0.683,0.654 · 0.429×0.233 near<br>P 0.554,0.379 · 0.648×0.133 far | Reflective basin below 43. Reeds screen bank. Spring dive and pond life. |
| 43 · Inlet falls | `rill` · Grove | O | G 0.594,0.530 · 0.098×0.092 mid<br>P 0.559,0.277 · 0.214×0.091 far | Low stream into 42. Rocks screen lip. Flow and foam. |
| 44 · Root tunnel | `root-arch` · Spring | C | P 0.765,0.622 · 0.230×0.325 mid | Roots below 42. Fish lanes and masks. No marine connection. |
| 45 · Reef arcade | `reef` · Sanctuary | C | S 0.721,0.405 · 0.338×0.306 mid | Broken submerged arches beyond 46. Kelp occlusion, caustics and fish. Separate from structural remnants. |
| 46 · Reef channel | `reef-bed` · Sanctuary | C | S 0.513,0.718 · 0.341×0.361 near | Sandy depression between reef walls below 45. Rays and schools. |
| 47 · Yard puddle | `yard-pond` · Fold | C | H 0.925,0.921 · 0.135×0.100 near | Near edge of 17. Water and animal visits. No established outlet. |
| 48 · West wall towers | `west-flank` · Keep | A | M 0.741,0.267 · 0.043×0.081 far<br>E 0.563,0.267 · 0.073×0.081 far<br>K 0.682,0.258 · 0.070×0.085 far<br>T 0.665,0.226 · 0.070×0.124 far | Outworks west of 2. Multiple pointed roofs, arcade in K, round tower in T. Patrol and flags. |
| 49 · Lower road fork | `junction` · Village | O | M 0.713,0.585 · 0.062×0.057 mid<br>E 0.516,0.585 · 0.105×0.057 mid<br>K 0.525,0.562 · 0.055×0.055 mid | Road branching toward 12 and 14. Trees hide west landing. No second ford inferred. Cart approach. |

## Network and evidence

The Fold lane passes the bridge and oak, with the last bend screened by the rise. The visible brook steps down toward the spinning mill, arch and tidal flats. The headland road continues above the estuary. The Grove registration selects woodland, not a surveyed trunk. Follow the pool to the freshwater Spring. Only the open sea leads to Sanctuary. The ruined arcade has no inhabited structural identity.

On the master the upstream road crosses from the village near the foot of the keep toward the lists. A second road links the lower houses across the broad reach. Water descends from the wooded valley past the crossings into the lower pool. The mill is beside flowing water in both near views. The bank change and number of arches are not resolved by perspective alone. Neither an unseen third bridge nor a channel joining the Fold is established. No claim that the mountain and cliff falls are the same cascade.

The master shows a tall central cone with smaller pointed flanks and outer red caps. Kingdom shows a dominant square crown and short cylindrical bastions. Tournament shows both a square rear group and a prominent conical front turret. Counting tips cannot identify hidden rear towers. The gate is only unequivocal in T. The village spire stands behind domestic roofs, across the water from the keep. No cross, named church, bell, civic record or structural key proves its function. A rear roof can hide the base, but the conspicuous height lacks a clear match in either distant cluster. Retain it pending an elevation study.

## Runtime contact ledger

* [Structures](engine/structures.mjs) stores point hints. [History faces and ground sites](engine/historical-art.mjs) supply exact projected component corners, shears, scaffold contacts and debris. [Crew routes](engine/works.mjs) use logical coordinates. IDs 3, 6, 9, 13, 16 and 20 have explicit remnant ground marks. Other losses must retain their keyed component state even without ground art.
* [Valley motion](engine/valley-motion.mjs) holds native chimney and wheel centres, cloth, reflections and logical windows. Hearth keys 1 and 2 represent 10 and 11. Key 3 is 12 on M and 13 on K/T. The sails pivot at M (2106,193). [Hearth](engine/hearth.mjs) registers 17 and 20. The Fold wheel centres are M (393,381) and C (460,435). [Cottage art](engine/homestead-art.mjs) owns in-place tile masks and H wear.
* [Destinations](engine/destinations.mjs) and [navigation](engine/navigation.mjs) own camera registration. [Grove water](engine/underwater.mjs), [Spring](engine/spring-survey.mjs) and [Sanctuary](engine/sanctuary.mjs) own waterlines, lanes and plant masks. No atlas coordinates are loaded by the app.

## Priorities before correction

| Severity | Evidence | Required disposition |
|---|---|---|
| P0 | 38 — dive targets native C (349,514), the river below 21 | Aim offshore, preserve freshwater entry |
| P1 | 1–4, 25, 48 — roof shapes change and the high tower drifts during the dissolve | Register the high group now. Redraw only after approval |
| P1 | 13–15, 22 — mill bank, spans and unmatched spire | Preserve IDs and spire pending the [art study](MISSING_ART.md) |
| P1 | 1–3, 10–13, 16 — M castle windows read village occupancy. Fires and machinery survive individual loss | Bind to their existing owners and buildings |
| P2 | 12 — roof and vent mark different ends of the farm. 14 — wear sits too far toward the pier | Keep farm grouped. Survey arch contacts against the stone |
| P3 | 23, 30, 31 — tent order and falls lack individual matches | Await better surveys |

## Environmental zones (proposal, R5)

Owner decision (accepted with the seasonal audit): environmental conditions belong to geographic locations, not to viewing destinations. This section extends this registry; it is not a second one. Zones are an attribute of the existing Region column and of the projected centres already listed per view. `engine/landmark.test.mjs` already parses these tables, so zone membership can be checked the same way. Status: **design only, nothing implemented.** Today the runtime selects a habitat by destination (`memoryFor`, `viewWaters`, `environment.sites` in `memory.mjs`, `environment.mjs`, `kingdom.mjs`), which is the cause of SEA-3 in the [seasonal audit](10G0_SEASONAL_CONSISTENCY.md).

| Zone | Registry regions | Seen in (existing plates) | Replaces today |
|---|---|---|---|
| `fold` · Western Fold hillside and shore | Fold, Shore | M (west), W, C, H | habitats `tapestry`, `coast`, `homestead` |
| `valley` · Eastern valley, castle slope and river | Keep, Village, Valley | M (east), E, K, T | habitat `valley` and `sites[0]` for East and Overview |
| `upland` · wooded ridge, stones and the Ancient Grove | Upland, **Grove** | M, W, E edge, C edge, G | habitat `grove` |
| Water bodies | Ocean, Spring, Sanctuary | S, P and every sea and river surface | `viewWaters` (kept, already geographic) |
| `highlands` · unseen snowfields | none (feeds the valley river) | none | habitat `highlands` (unchanged) |

**What a zone owns (identical in every view that shows it, at one instant):** season and phase, **precipitation amount (the shared zone value; destination-specific `wet` multipliers are retired)**, cloud and wind regime, base temperature, regional water level of the river that crosses it. Precipitation *type* and snow and frost *accumulation* are then resolved locally from the zone value plus the local terms below.

**What a landmark or microsite may modify (approved local variation, stored on the registry row):** elevation (temperature lapse), exposure (wind, drying), canopy interception and shade (Grove, Homestead yard), drainage and hollows (the Homestead puddle, `yard-pond`), shelter, and proximity to water (tidal flats, pool shore, spray). Local temperature may decide rain versus snow near freezing, so a higher or colder site can receive snow while a lower one in the same zone receives rain at that instant. The zone's precipitation amount never differs between sites; only how it lands, melts, drains or is intercepted.

**Grove membership (confirmed by the owner).** Region Grove (landmarks 41 hollow oak, 42 woodland pool, 43 inlet falls) belongs to the `upland` zone with the wooded ridge (34) and the standing stones (33). The Grove keeps its dense canopy, shade, soak and drainage as microsite terms. The Ancient Spring continues the Grove pool as a water body fed by this zone.

**Zone boundaries are gradients, not edges.** A zone map assigns each point a weight per neighbouring zone; conditions are the weighted blend of the zones, and microsite terms apply on top. Weights change smoothly over a feather distance set per boundary (Fold to valley across the master, Fold to upland, upland to valley). No quantity may step at a boundary. The weights live with the zone map in this file and the trace survey masks, are the same in every view that shows the point, and are tested for continuity (no frame-to-frame or pixel-to-pixel jump above a stated tolerance across a boundary).

**Whole Tapestry and Overview.** They hold no habitat of their own. Each map region reads the zone of the landmarks it covers. The zone map for M is a set of regions keyed by zone ID, stored in this file with the survey masks the trace system already uses (`traceViews`, `survey` polygons in `traces.mjs`), so ground conditions can differ across the Tapestry only where zones differ.

**Rules.**
1. One condition per zone and instant. A view may not recompute precipitation, temperature or snow fall.
2. Variation is data on the registry row, not code in a painter.
3. Correspondence is by landmark: the Fold hillside in M, W, C and H, and the valley in M, E, K and T, resolve to the same zone through the existing M/W/E/C/H/K/T projections, so a dissolve between any pair starts and ends on the same conditions.
4. No new geographic IDs. A row without a zone is a documentation error to be fixed in this file.
5. Fixed-range checks: at one instant, zone-level quantities are equal across views; microsite differences stay inside the documented bounds.

Planned in **10G.E step E.1**, after 10G.A corrects the interim East mapping (R1). **Decided by the owner:** Coast, Homestead and Tapestry take the shared zone precipitation value instead of today's `wet` multipliers (1.0, 0.88, 0.48). Local differences come only through the terms above.

## 10H.4 runtime masks

`engine/landmarks.mjs` holds the per-view masks for stable structure IDs in the Kingdom, Tournament Grounds, panorama and Coast plates, and `engine/placement.mjs` the foliage occluders in front of them. One structure ID takes its condition from the same record in every view.
