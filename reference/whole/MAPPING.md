# Whole Tapestry material map

Survey coordinates follow the 2172 × 724 panorama and the 10G.4A landmark register. The lower 290 pixels extend the same survey at the existing 1350-unit field of view.

| Region | Material and placement |
|---|---|
| Sky | Existing Western Sky colour and 10G.4D cloud atlas, wider formations above the skyline |
| Far slopes and summits | Violet slate on the eastern ridge, ochre grass on receding farms |
| Coast, streams and mill | Striated rock on cliff and bank faces, local reeds, existing moving water and ship masks |
| Grove and woodland edges | Oak pigment from the reference grid, registered bark, scaled crown detail |
| Fold, mill, keep, village and bridges | Existing geometry with fieldstone, weathered wood, ashlar, roof and slate patches below live history faces |
| Tournament, lanes and fields | Canvas highlights from the existing tents, wood and soil along fences and roads, cropped grass along furrows |
| Foreground | Production grass plus the grid's meadow and soil, library moss boulders, low vegetation, fern and flowers in groups, live wind and shared seasonal memory |

## Provenance and exclusions

The pre-change build is commit 22661fd. The approved source plate remains at `art/acrylic/panorama.webp`. The shared artistic benchmarks were the production Grove, Homestead, Kingdom and tournament artwork. The 10G.4A correspondence map, 10G.4B material register, 10G.5 gap audit, 10G.6 reconciliation and 10G.13 failed trial informed the selections. No generation or new art service was used.

- The cloud and texture archives matched all ten registered source sheets byte for byte. The five oak archive sheets also matched existing files. The two Session 1B candidates match the earlier files. Their layouts differ from the registered pond and spring. None was substituted for the original terrain.
- The upload transfer limit was 32 MiB. The two larger Session 1 and 1b packages were inspected from their identically named repository archives in 10G.7 and 10G.8. Their 26 and 21 images respectively matched repository assets. The two uploaded archives could not be independently hash-verified. Session 1C included style references, close-up corrections, guides and mock-ups. Grid and outline overlays would introduce markings and mismatched geography.
- The nature reference archive supplied two new source grids, preserved here. Crops use label-free interiors of the oak, roofing, grass and meadow, and soil and riverbank cells. The annotated landscape plan was excluded. No new sprite library was cut. The source sheets in the existing library remain authoritative for already prepared materials.
- From 10G.4B the recipe reads weathered wood, ashlar, fieldstone, moss boulder, violet slate, dirt, oak bark, small fern, two grass clumps, moss and shrub. It rejects quarantined entries. From 10G.6 it reduces three oak clusters and the iris reed clump to survey scale. Hazy floor and bark cutouts, foreground waterfall replacements and close-up tree silhouettes were excluded. The existing 12-cell 10G.4D clouds use the original wind, weather, light and time sampling.
- At the closest zoom both original halves keep their source plate. The wider view blends toward a precomposed 2172 × 1014 WebP and three half-scale masks packed vertically. Only changes to the quantised leaf, soil or snow/frost values repaint one cached canvas. Seasonal memory, ice, snow, rain and surface traces still come from shared systems. The ground pass runs before history, actors, grass, flowers, wind, water and light. No settlement state or transient weather is in the plate.
- The smallest fences, individual shingles and distant conifers remain grouped at survey scale. Seasonal washes cannot strip every painted leaf or flower. Water reflections retain the original palette and geometry so their moving masks stay registered. The upper sky still uses the Western Sky colours under the moving impasto formations.

## Reproduction

Run from the root with Python 3.12, Pillow 13.0.0, NumPy 2.3.5, SciPy 1.17.0, FFmpeg, Node 24, Playwright and Chromium. These are offline tooling only.

```sh
git show 22661fd:index.html > /tmp/whole-before.html
python reference/whole/prepare.py
python engine/build.py .
node --test engine/{whole,panorama-life,grass,sea-motion,water,whitewater,lighting,landmark,homestead-art,historical-art,cloudshadow,population,structures,productive,scale,visible-history,nightwatch,reef,calibration,migration,field-animals}.test.mjs
python reference/whole/review.py /tmp/whole-before.html index.html /tmp/whole-review --video
python reference/whole/compare.py /tmp/whole-review
python reference/whole/motion.py /tmp/whole-review
```

Revert the integration commit and rebuild to roll back. No world migration is needed.

## Validation

- All 115 targeted Node checks passed. The navigation browser check passed all twelve directed pairs, exact arrivals and interruption continuity. Browser fixtures used localhost for the large single-file package, with their assertions unchanged.
- At seed 42 and world second 777600, the paired packaged captures for Western Realm, East, Grove, Homestead, Coast, Kingdom and Tournament matched byte for byte at the same light. The zoom probe also compared both 800-unit endpoints to direct renders. The review includes matched regional crops, zoom samples, four seasons, rain, dusk and night.
- The separate legacy `engine/tapestry_test.py` cloth-isolation test halted at `off,0,2604,2604,0` on both 22661fd and this package. It compares the old textile layer with raw Coast art. The remaining assertions in that script were not reached.
- Under concurrent load on the two-core Cloud runtime, median synchronous render plus pixel readback for 48 measured 1080p samples was 157.5 ms before and 154.0 ms after. The 46th ordered sample was 309.3 ms before and 288.6 ms after. These are diagnostic timings with 8 warm-up frames, unsuitable for inferring target-device frame rate. The new cache is one 2172 × 1014 canvas, about 8.4 MiB RGBA, allocated on the first wide visit. The new bundle is 43,952,804 bytes, up from 41,415,431. Its SHA-256 matches the service worker digest.
- The movement recording samples six seconds at 20 fps. The deer passage uses a separate visit at second 777694. The motion check counts pixels with a luminance range above 16 in each inspection window. It detects visible change in a region, without attributing every changed pixel to a specific actor.
