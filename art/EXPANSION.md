# Living world • first wildlife checkpoint
See [the library guide](LIBRARY.md) for current paths. The checkpoint notes below describe the original intake.


The baseline combines the published art through 03532dc with the local environmental work at aa2b3e8. No change to the approved paintings, geography, save format or publishing process. The supplied handoff predates that work and is not present as a tracked file.

## Library and production status

Run `python3 art/inventory.py > art/inventory.tsv` after staging assets. The register covers tracked PNG, WebP, JPEG, GIF and ZIP files with dimensions, exact hashes and duplicate paths. SVG layouts remain design studies. A filename does not establish readiness. Keep large originals out of the embedded application.

| Inputs | Status and next verification |
|---|---|
| Grove hollow, botany, visitors, turn and pool | Protected. Grove painter already masks the cavity, root routes and pond visitors. The squirrel turn and single-pose pond animals remain preliminary. |
| Doe, grass, Grove water, coastal ocean | Four duplicate source pairs. Reuse the doe and water packs and the wind-driven grass bands. Keep articulated legs and check contacts before adapting gait. |
| Yard, aged, atlas, verge, hare, forage, meadow | Existing seasonal yard, foraging, rabbit and pollinators. Preserve foreground and grooming timing. |
| Coast master, Fold, seasonal WebPs | Existing tapestry, regional motion and seasons. Preserve weave and regional masks. |
| Grove A and B, water ZIP | Archive only. |
| Autumn Leaves and Seeds | First acorn isolated. Seven subsequent poses and other rows unshipped. |
| Oak Branch, Ferns and Understory, Ivy and Climbing Vegetation | Reference for the [succession study](../engine/ENVIRONMENT.md#persistent-environmental-evolution). The renderer samples the yard ivy and transparent Grove specimens. |
| Clouds, Seasonal Weather, Wilderness Atmosphere, Water & Reflections | Clouds, Seasonal Weather and Wilderness Atmosphere used as [lighting and mist references](../engine/ENVIRONMENT.md). Water & Reflections remains pending. |
| Red Squirrel, Eastern Gray Squirrel | Red used for motion reference. Existing transparent poses now have separate tail motion. Gray needs a separate territory decision. |
| Buck | Walking profile and antlers in Homestead review. The fawn adapts the doe artwork. See art/doe/README.md. |
| Chickadee | [Homestead gate and wall](bird/README.md) plus ridge, oak lining, incubation visits, feeding and first flight. Visual acceptance pending. |
| Great Blue Heron, Seabird | References only. Keep the existing blue tit distinct, preserve the regional heron and assess wing contours against sky at both broad scales. |
| American Bullfrog | [Grove bank, leap and swim](grove/README.md). Ten isolated poses in review. |
| Dragonfly | [Reed landing, hover and water touch](grove/README.md). Isolated body and wings in review. |
| Monarch | Reference only. Check flower contacts before replacing the pool pose. |
| Red Fox | [Dusk gate encounter](fox/README.md) and rabbit response in review. |
| Great Horned Owl | [Grove dusk visit](grove/README.md). Perch, scanning, pond response and flight in review. |
| Woodpecker | Deferred pending trunk anchors. |
| Wildlife forest cycles | Deferred pending range and capacity evidence. |

## Reproducible Grove study

Run `python3 art/grove/prepare.py` with ImageMagick 6. The eight acorns are counted visually. The first supplies one static prop with a hand-traced alpha boundary and a 56 × 50 canvas, centred at (27,25). It follows the painted muzzle and paws, without playing the drop sequence. The mask check rejects opaque margins. Rebuild with `python3 engine/build.py .`. The original sheet is never decoded at runtime.

Use `python3 engine/environment_review.py index.html /tmp/review/index.html` for a separate, save-free viewer. Gathering and Nesting seek to seed 1 at ages 1375717 and 260336.6 seconds. Click the same bookmark to replay. Times in the planner include the seed offset. Production never jumps to these visits.

The oak and hollow each have one resident. Seed and home determine identity, scale and tendencies. At departure the planner samples daylight, rainfall and seasonal resources. Hunger is a temporary estimate. A ground search may progress through muzzle contact, lifting and a variable upright feeding hold. Nest material stays with the bird through withdrawal. The director samples the same plan at arrival. Neither action persists as inventory. No learned history, reproduction or inter-scene migration yet.

## Next checkpoints

1. Review the squirrel bound, paw contacts and nut transfer at television scale. Check the nesting material against the cavity lip. Preserve old sprites until a replacement passes review.
2. Prepare oak and fern anchors, then extend existing ground litter with bounded deposition and decay. Validate cloud and water changes independently against still banks and structures.
3. Review buck turns and fawn spacing at television scale before expanding behavior. Extend habitat and identity decisions to other species only as geography permits.
4. Validate ecological renewal, memory and longer travel against offline recovery. Keep species counts bounded. Recheck pacing on the target PC, 8 h and 24 h endurance, television scale and owner acceptance before release.

## Evidence at the first checkpoint

47 Node checks passed, including one simulated year of departures. All twelve packaged routes passed. The earlier integration run covered wind, tapestry, environment, audio and Grove layer checks. Native-scale 1080p browser crops showed an opaque acorn margin in the first extraction. After correcting the alpha mask, the three contact poses were inspected again, along with the cavity, full composition and review bookmarks. No owner acceptance assumed. The grasp still changes between discrete painted poses.

Isolated Chromium 156 on the cloud computer, 120 frame intervals per scene after warmup, median / p95 / maximum in ms.

| View | Median | p95 | Maximum |
|---|---:|---:|---:|
| Tapestry | 50.0 | 83.4 | 150.0 |
| Coast | 50.0 | 83.4 | 133.3 |
| Homestead | 33.4 | 66.6 | 100.1 |
| Grove | 33.3 | 33.4 | 66.7 |

The 76-second endurance smoke on the pre-mask build shared CPU with other suites, reached only Tapestry and a transition, and recovered offline. Heap samples around 22–25 MB are insufficient for a leak conclusion. A loaded run missed the export button before auto-hide. One corrected-build hosted run reported a redundant matching worker. Keep update reliability under review.

A fresh isolated run of the corrected build passed the full hosted suite, including mismatched worker rejection, matching replacement, retained history, backup recovery and future-save protection. Both packaged files matched an independent rebuild.


## Red squirrel motion study

Use the packaged environment review with #squirrel. Root bound begins at age
1375717 s, Gathering at 1375720.9 s, Oak limb at 1376382.4 s and Burying
at 1376503.8 s, all seed 1. Replay by selecting a bookmark. The controls
and time seeks are absent from the production build.

The 1536 × 1024 red squirrel reference has eight idle, eight run, eight
leap, eight climb, eight forage, six carry and four listening poses. Its
moss, stone and trunk pixels cross paw boundaries. Use the leap and feeding
progression as movement reference and retain the resident's transparent coat.
The renderer splits six existing visitor poses into cached plume and body
layers. A 95 ms transfer between stationary contacts uses two reusable
256 × 160 canvases. The root fork bounds follow the same arc in both
directions. Travel remains specific to the upper limb and root, with no
continuous climb between them. Paw placement is pose-based and may slip.
The acorn disappears below the paws. The succession layer reconstructs
disturbed soil and some surviving caches from these visits. The squirrel
does not yet learn or retrieve a stored inventory.

Owner approved the red squirrel preview on 2026-12-13. All 49 Node checks,
12 routes, offline recovery, backup, worker replacement, future save and
byte comparisons passed. A 120-interval Chromium 156 sample during the
Grove gathering visit measured 33.4 / 66.8 / 150.1 ms median / p95 / max
in the cloud. Target television performance and long endurance remain open.

## Master Tapestry hillside and Homestead oak

The standing stones above the creek identify the requested hillside on the woven master. Only the master receives the new herd. The Coast pair and Homestead visits retain their own scheduling. Each eight-minute window has a 44% chance before rain screening. Three to six animals share a heading, with staggered spacing, sizes, strides and offsets. The route passes behind the foreground oak and below the outcrop. Reuse the existing doe painter at a small scale with darker coats for distant contrast. World seed and time select the passage independent of navigation. There is no added population record.

The Homestead chickadee previously appeared through a moving ellipse. The new motion rises from below a fixed rim, holds a peek, then jumps to the surveyed perch. Nest fibers are drawn in front during the crossing. The same path in reverse takes the adult inside.

Use engine/environment_review.py with #herd, #downhill, #exit and #fledge. Check visibility at ordinary scale and in Detail. The small deer use a shared profile. Individual identity across observation levels is outside this change. Visual acceptance open.

The first six-deer pass redrew articulated legs for each animal. Short 1080p cloud samples at age 6355 seconds showed a 50 ms median versus 33.4 ms in the previous build. The painter now lazily caches up to 48 tiny 33 × 28 gait frames. Repeating with the build order reversed gave 33.4 / 50.0 / 66.7 ms median / p95 / max with the herd and 33.3 / 50.1 / 66.7 ms on the previous build. These 120-interval samples do not establish target PC or endurance performance.

## Night reference register • 2026-12-14

The inventory now includes the fifteen lighting PNGs and the Coastal Tapestry GIF (logical screen dimensions). The two Timekeeper paths share one hash. The register has 74 entries, including five duplicate pairs. These are review references, never replacement paintings or runtime dependencies. See [Night review](../engine/NIGHT.md) for observations and open visual checks.
