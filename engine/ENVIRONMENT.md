# Living environments · first increment

This work covers the existing four paintings. It adds no territory, persistent
store, external service or production controls. A browser origin keeps its
existing v1 world. The review uses a separate clock and never opens IndexedDB.

## Time and weather

World age and the seed offset still define seconds. The meadow's 28-day
year drives staggered oak and flowering thorn cycles. The day starts at
08:00 plus the existing seed offset and advances in real elapsed time.
This is world time, independent of the viewer's time zone. Morning light
fades through mist. Night remains readable in the paintings' original light.
Temperature, elevation offsets and the snow threshold are illustrative.

The coastal front still moves inland. A slowly changing heading either
side of east influences crown tips, field blades, cloud drift and water.
Weather intensity, elevation and shelter vary by view. The two broad
views share an elevation. The canopy in the Grove attenuates wind and
precipitation. A shower can turn to snow in the colder uplands. Rain
sound and puddle contacts follow liquid precipitation. Regional rainfall
still drives the existing hare and pollinator plans.

The director adds a bounded score for mist, incoming rain, a clearing,
snow, gusts and autumn acorns to the existing novelty and dwell rules.
These conditions can be missed. Manual travel and camera selection have
no effect on the environmental sampler.

## Painting and interactions

The canopy painter selects small feathered groups of leaf pigments from
each decoded painting. Only the transparent groups and attached accents
move. Two pivots carry an outer twig around a stationary attachment.
Leaf accents require coverage in the extracted mask. The seasonal
pigment cache uses 72 steps per channel, with one atlas per view.
The underlying landscape remains still. The approved Coast seasonal
blends continue underneath. The other views retain their painted
background foliage through winter, with dormancy, colour, frost and
snow on selected layers. There is no full winter repaint.

The local clock, ground wetness, shower forecast and existing cloud cover
drive soft light, dapple and distant haze. Rain fronts use a 24-second
lookahead. The Grove retains leaf landings and ripples. Autumn affects
leaf release and ground-foraging squirrels can uncover an acorn.
The tit retains its existing hollow and nesting material poses. There is
no new perching animation or inventory of carried nuts. A doe presses
nearby stems aside and leaves a temporary worn strip near the oak.

## Environmental history

World seed, age and the existing deterministic visit plans are sufficient
to reconstruct the current effects. The short-term sampler reads at most 91 shower
windows and five doe blocks, even after years away. The two close views
add the separate, bounded history pass described below. It does no background
drawing or catch-up loop. Recent crossings recover over fourteen minutes.
Six hours of rainfall samples influence soil moisture, storm litter and
temporary water. Old weather samples fade out before eviction. Moss,
fungi, decay and sapling growth use bounded age curves in selected pockets.
The original ivy and roof changes remain intact. This is reconstructed
history under the current rules, with no individual event ledger or
multi-generation forest competition. Future changes to those rules must
consider their effect on returning worlds.

## Reproduce and inspect

From the repository root, with Node, FFmpeg, Python Playwright and Chromium:

```sh
node --test engine/*.test.mjs art/*/*.test.mjs
python3 engine/build.py /tmp/everloom/site
cmp index.html /tmp/everloom/site/index.html
cmp sw.js /tmp/everloom/site/sw.js
python3 engine/environment_review.py index.html /tmp/everloom/review/index.html
python3 engine/environment_browser_test.py index.html
python3 engine/tapestry_test.py index.html
python3 engine/wind_test.py index.html
python3 engine/sound_test.py index.html
python3 engine/navigation_test.py index.html
python3 engine/browser_test.py /tmp/everloom/site
python3 engine/pacing_test.py index.html
python3 engine/endurance_test.py --seconds 125
```

The time buttons in the review seek to actual moments in seed 1. Selecting
a view preserves time. Pause before switching to compare weather. Tap the
painting or press M to hide the controls. Check the treetops against open
sky, the woodland bank, the textile border and the winter Coast. The
automated browser check compares motion and seeks back to identical pixels.
Only viewing on the intended display can establish across-room legibility.
Run the endurance test with 28800 and 86400 seconds for the longer gates.

## Validation record · 13 December 2026

The final mask revision passed 45 Node tests, all four packaged
canopy movement and return checks, the independent review controls and a
byte-for-byte rebuild. Inspected screenshots at 1080p and smaller sizes.
The preceding build also passed the wind, textile, sound, navigation and
hosted recovery suites. The final change restricted colour and alpha on
the extracted foliage and adjusted the review-only doe bookmark.

A 125-second automatic smoke run on the preceding build visited the
Tapestry, Homestead and Grove and recovered offline. All twelve directed
trips were tested separately. The largest observed gap in the concurrent
smoke run was 535 ms. Several browser suites shared that machine. A short
paired 1080p sample moved from roughly 33 to 50 ms median on the broad
views and 17 to 33 ms on the Grove. Additional isolated Coast tests also
produced a 50 ms median on the old build. Do not infer parity or a
specific cause from the cloud results. The target PC, the 85-inch display
and the eight-hour and full-day runs remain open.

Final standalone timing run in headless Chromium 156 at 1920 × 1080,
120 intervals per view after warmup, milliseconds.

| View | Median | p95 | Maximum |
|---|---:|---:|---:|
| Tapestry | 50.0 | 50.1 | 133.3 |
| Coast | 50.0 | 50.1 | 83.3 |
| Homestead | 33.3 | 50.0 | 50.1 |
| Grove | 33.3 | 33.4 | 33.4 |

### Morning banks and summer wind

For a save-free comparison, open the generated review with #mist or #wind.
Both start on the Coast. Switch views to compare the same world clock.
Four cached translucent brushes travel through local low points at staggered
speeds. Each fades at both ends of its route. The existing morning moisture
signal controls density. The environment browser check measures drift at
seven seconds, spatial coverage, clear foreground and stable camera returns.

Leaf development increases branch response and grass flex. The extra grass
response tapers during the strongest gusts. Root coordinates, weather timing,
site exposure, painted backgrounds and wildlife articulation are unchanged.

### Master Tapestry • pasture above the cottage

The warm grass and sheep behind the oak passed the same pigment selection
as foliage. The master now samples individual tufts inside the two crowns
and ridge trees, with smaller woven tips along the open edges. The original
plate, wind model and other three canopy maps are unchanged.

Run `python3 engine/oak_test.py index.html` to isolate both tree layers
during 40 gust samples. The creek, hillside and trunk probes must stay
transparent while crown pixels vary. The review hash #oak opens the same
area with the rest of the environmental effects running.

The #grass review starts on the lower Master meadow. A second wind ripple increases flex above seven survey units in the foreground only. The seasonal wind clock, terrain pixels and roots stay fixed.

## Atmospheric depth • observation study

The Clouds, Seasonal Weather and Wilderness Atmosphere sheets informed the
colour and placement of the new light and vapour. The renderer uses three
cached transparent masks and up to ten tinted brushes. No reference panels or new paintings are
embedded. The moving masks in atmosphere.mjs use the same 600-unit survey
as the canopy. The tapestry clips the pass inside the woven border and
reduces its strength. No ground, trunk or architecture pixels are displaced.

Sunlight filters through selected openings, warming in low light and
autumn. Three patches of shade per painting follow the shared coastal
front over surveyed slopes. Each passes out of view before the weather
clock wraps. Thin strands drift at two speeds near damp ground and water,
in addition to the existing morning banks. Soil moisture and local wind
affect density. The winter tint follows the bare oak and local frost.
These are painted suggestions of depth. The light does not trace individual
branches or cast physical shadows from animals.

Build the separate study from the portable application.

```sh
python3 engine/observation_review.py index.html /tmp/everloom/observe/index.html
```

The Director row starts on the tapestry two seconds before the first
decision, after advancing the normal opening hold in a seed 1 world.
The four links #owl, #fox, #frog and #fledge allow autonomous travel.
The Atmosphere row pins the view while time advances. Try #tapestry for
moving shade, #mist for the spring estuary, #yard for autumn light,
#grove for summer sun and #winter for cold pond vapour. Replay resets
the study clock. M or a tap on the painting toggles the controls. The
study never starts the application, opens its save or installs a worker.

Use engine/atmosphere.test.mjs for seasonal and clock boundaries and
engine/environment_browser_test.py for independent layer motion, front
wrap, border clipping, canvas state and reproducibility after travel.

### Review results

The first atmosphere pass drew separate warm and cool textures with
filtering. Two samples showed slower median frames on the Tapestry and
Grove. The final pass tints each mask only on a pigment change and draws
it once, with nearest sampling confined to these feathered marks. The
larger masks keep the two-millisecond front seam check within its original
six alpha levels. The isolated layer measured 1.2–1.8 ms per draw across
the four views in a warmed software canvas, down from about 4–5 ms.

Short 1080p frame intervals in milliseconds, median / p95 / maximum.
Use the engine/pacing_test.py sampling procedure with seed 1 and starting
age 875521000 ms for summer sunlight. Chromium 156, 30 warmup frames and
120 intervals per view, published build first. The renderer was sampled
in a fixed view, outside automatic travel.

| View | 3968ffe | Observation build |
|---|---|---|
| Tapestry | 50.0 / 100.0 / 200.0 | 50.0 / 50.1 / 83.4 |
| Coast | 50.1 / 100.0 / 250.0 | 50.0 / 66.6 / 83.3 |
| Homestead | 33.4 / 50.0 / 66.7 | 33.4 / 50.1 / 83.3 |
| Grove | 33.3 / 33.4 / 66.7 | 33.3 / 50.0 / 116.7 |

Cloud timing varies. The higher Grove p95 merits a longer target-PC check.
All 73 Node checks, twelve routes, environmental probes, nine study choices,
offline reload, save recovery, update protection and byte comparisons passed.
Side-by-side captures covered all four scenes. Owner review and long
endurance runs remain open.

## Persistent environmental evolution

The Homestead and Grove now show the consequences of events that happened
while the viewer was elsewhere. The additions stay within these two paintings.
The earlier ivy and roof milestones still appear on all relevant scales.
The new stages use the v1 seed and elapsed time, including the original
seed offset and the 28-day calendar. A returning world immediately shows
the changes appropriate to its age. No migration, event journal or camera
history is required. Changing a species planner or rainfall sequence in the
future can change the reconstructed past. Keep the dated examples as tests.

- Each half-day contributes a possible deposit. The leaf and acorn supply
  follows the season. Rain speeds decay over six to eight days. A strong
  gust during rain can leave a branch for up to twelve days. Some support
  shelf fungi as they weather. At most 25 half-day samples are needed.
- Five days of sampled moisture modulate moss, ferns, fungi and seedlings.
  The mature plants stay small enough to keep openings and routes clear.
  Ivy spreads over the right gable and adjoining wall during the 36 days
  after the original ivy milestone. Four further tile losses develop over
  42 days after the existing roof break. Both expansions stop.
- A sample every two hours checks actual doe crossings over four days,
  up to 49 plans. Wear follows the two legs of the existing path and
  recedes without traffic. The original fourteen-minute pressure marks
  and animation timing are unchanged.
- Every squirrel burial leaves disturbed soil for twelve minutes. At most
  one acorn per autumn can survive in the root crevice. Check sixteen
  departure blocks around noon on six days of each of the current and
  preceding mast seasons. Only an actual burial in a viable window counts.
  The selected position stays covered through winter. A shoot emerges in
  spring, then dies back in autumn. It never becomes a second canopy tree.
  The squirrel has no retrieval behavior or new memory record.

Ground painting uses small cutouts from the existing yard and botany plates,
the acorn sprite and local brush marks. The references for the foliage and
deposits are the supplied ivy, fern and autumn sheets. No new image downloads
or changes to the approved originals. Slow changes are cached in fixed regions
at one-minute resolution. Paw marks and the crevice shoot use full world time.
The wildlife, water, weather, foreground and Director continue independently.

### Inspect the same world over time

```sh
python3 engine/build.py /tmp/everloom/site
python3 engine/succession_review.py /tmp/everloom/site/index.html /tmp/everloom/history/index.html
python3 engine/succession_browser_test.py /tmp/everloom/site/index.html
node --test engine/succession.test.mjs
```

Serve /tmp/everloom locally. Open /history/#cache and watch for about 16
seconds. Choose Next spring to see the young oak at the same spot, or use
#wood, #grove, #path and #yard. The slider explores 70 elapsed days of seed
1. Before and After freeze the same instant and toggle only the succession
layer. Replay restores the selected moment. The study opens no save and
installs no service worker. These controls are absent from ordinary viewing.

The isolated browser checks compare new, autumn, spring and mature world
coverage, protected openings and exact return after long seeks. Manual
side-by-side inspection included leaf beds, ivy, the new roof edges and
the burial site. The full suite passed 77 Node checks, twelve directed
routes, atmospheric probes, offline reload, save recovery and update checks.

Short Chromium 156 cloud samples at 1080p used the pacing test procedure,
120 frame intervals after warmup, seed 1. Values are median / p95 / max
milliseconds. The samples do not cover a minute boundary or establish
target-PC, long-term performance or owner acceptance.

| Scene and elapsed seconds | 699c8fb | Succession |
|---|---|---|
| Homestead 4665660 | 50.0 / 83.3 / 116.6 | 50.0 / 66.7 / 100.0 |
| Grove 3024060 | 50.0 / 66.7 / 116.6 | 50.0 / 66.7 / 133.4 |

The 71-second smoke run advanced two checkpoints and recovered offline.
It visited the Tapestry, Grove and Coast. The largest interval between
canvas view writes was 389.4 ms. This included transitions and some overlap
with preview testing. Eight-hour and 24-hour endurance checks remain open.

## Two clocks · 2026-12-14

The four-hour [Night World](NIGHT.md) light pass follows the existing site, weather, vegetation and wildlife passes. The site's brightness and morning mist still follow the ecological day. Read earlier light and dusk descriptions as study-specific. Use the Night World controls to seek by visual hour and the environment study to revisit ecological activity.

The [TV candidate](TV.md) adds a visible-light check to selected wildlife plans. The ecological clock still determines opportunities, seasonal resources and succession. Fireflies, meadow pollinators, pond insects, foxes and owl departures now also respond to the visible sky. Use the seed-1 #glance bookmark at age 558254 in a newly generated environment review.

## Environmental memory · Assignment 6A

`engine/memory.mjs` gives every scene a deterministic record of recent
weather consequences. `environmentAt` returns it as `environment.memory`.
Like every other environmental effect it is reconstructed from the seed
and v1 world seconds. It adds no save field, ledger or migration.

### How it is computed

- **Fast pass:** every 240-second shower window over the last 3 days
  (1080 windows). It covers soil moisture, puddles, puddle ice, frost
  and recovery.
- **Slow pass:** every world hour over the last 28 days (672 hours, one
  seasonal year). It covers snowpack, coarse soil water, leaf litter,
  storm debris and the five connected water stores.
- Both passes start at the lookback edge or at the world's birth. Water
  stores start at their long-run typical levels.
- Inputs are the existing synoptic weather, showers, air temperature,
  visible-night light and sun elevation. They are cached per window and
  per hour. The caches are pruned to the lookback span, about 11,000
  small entries at most.
- Values are interpolated within each window and hour, so every field
  changes continuously. Measured boundary jumps are at most 0.0004.
- Cost (measured in Node on this container):
  - About 0.3 ms per new window and about 1.2 ms per new world hour.
  - A cold reconstruction after any absence takes about 55 ms, whether
    the absence lasted days or years.
- Only the most recent window and hour are recomputed. There is no
  all-world per-frame simulation.

Air temperature now has one source, `airTemperature(seed,t,rain)`. It is
the same formula `environmentAt` already used.

### Habitats

There are six habitats. The first four, `sites[0..3]`, match the
existing environment sites tapestry, coast, homestead and grove. `valley`
serves Kingdom views below the overview, and `highlands` is the snowy
upland that feeds the valley river.

Each habitat has fixed parameters (documented in the source):

- height
- wind exposure
- precipitation catch
- shade
- drainage
- puddle-holding hollows
- leaf supply
- litter retention
- branch supply
- for the Grove, extra canopy drip

### Rendering contract

Codex reads `memoryFor(scene.environment.memory, view)`. It returns:

- `{site, water}` for every destination, so nested views of one place
  read the same state;
- `null` when either input is missing.

Destination mapping:

- **Water:** tapestry, overview, coast and Sunken Sanctuary read the coast
  river; homestead reads the pool; grove reads the brook; Kingdom views
  read the valley river; Ancient Spring reads the spring.
- **Ground:** the climate index picks the site; Kingdom views below the
  overview read `valley`.

| Field | Range | Meaning and suggested reading |
|---|---|---|
| `moisture` | 0–1 | Soil wetness. Darker, glossier ground and moss above about 0.6. |
| `saturation` | 0–1 | How waterlogged the soil is. Sheen in hollows and on paths. |
| `standing` | 0–1 | Share of the habitat's puddle extent that holds water. Puddles grow from the lowest point. |
| `ice` | 0–1 | Share of the puddle extent frozen, never more than `standing`. |
| `frost` | 0–1 | Hoar frost on exposed ground, hidden by snow. |
| `snow` | cm | Lying snow. Lowlands reach about 18 cm at most; the highlands about 75 cm in deep winter. |
| `snowCover` | 0–1 | Ground hidden by snow, `1-exp(-snow/4)`. Read this for coverage. |
| `melt` | 0–1 | Melt rate. Drips, slush and darkened snow edges. |
| `litter` | 0–1 | Fallen leaf cover. Peaks after autumn, highest in the Grove. |
| `debris` | 0–1 | Fresh storm branches and twigs. Weathers over about a week. |
| `recovery` | 0–1 | 1 means undisturbed or recovered. It falls after a soaking or flooding and climbs back as the ground drains. |
| `water.*` | −1 to 1 | Level relative to normal. 0 is typical; about ±0.9 is the edge of the believable range. |

Timing: the fast fields change within minutes, snow and litter within
hours, and water levels within hours to days.

### Already wired

These are existing inputs; no new drawing was added.

- **Site frost:** `sites[i].frost` and `valley.frost` now come from
  memory, so frost forms on cold clear nights and lasts until sun,
  warmth or rain clears it. It replaces the instantaneous
  `ice*(.4+.6*damp)`.
- **Homestead hollow puddle:** `runoff` takes the larger of the old value
  and the Homestead `standing`.

### Durable milestones

Ivy, roof damage, tiles, succession, growth and deposit history keep
their existing age-based rules. Tests pin them to values recorded on main
before 6A.

### Calibration

Calibration is provisional, surveyed across seeds 1, 7, 42 and 99.

- **Homestead hollow:** it holds water about half the time. Wet spells
  can keep it filled for days, but 12 dry hours always empty it.
- **Snow and frost:** snow lies only in late autumn and winter, and never
  in midsummer. Frost never forms above 12 °C air temperature.
- **Waters:** the brook, pool and river rise after wet days. The valley
  river follows highland snowmelt with a four-hour lag. The coast river
  receives the brook three hours late.

### Reconstruction limits

- Events older than one seasonal year do not affect memory.
- Durable consequences outside memory remain age-based.
- Changing the weather, shower or memory rules recomputes the past on the
  next load, as with earlier weather work.

## Ecological continuity · Assignment 6B

`engine/continuity.mjs` records the traces living things leave and how
the ground recovers. `environmentAt` returns it as `environment.ecology`
(`ecologyAt(seed,t)`). Like memory, it is a pure function of the v1 seed
and world seconds. It adds no save field, ledger or migration, and it
draws nothing. Codex reads it for Assignment 6C.

### Sources (nothing is invented)

- **Wildlife:** the existing plans and routes. These are the Homestead
  doe with her fawn and buck companions, the hare, the gate fox, the
  tapestry hill herd, the pasture horses and the Kingdom bank visitors.
  Birds, the Grove deer (feet hidden by the bank) and small visitors
  leave no ground traces.
- **Ground and weather:** Assignment 6A memory. `memory.mjs` now also
  exports `memoryRecord(seed,t)`, the hourly record of its slow pass:
  soil, snow, rain, snowfall, melt, temperature, sun, litter, debris,
  leaf drop, branch fall and rot. It is read-only; memory values are
  bit-identical to main.
- **Durable growth:** seed and world age only, under frozen version-1
  rules (`continuityVersion`).

### Memory categories and windows

| Category | What | Window | How |
|---|---|---|---|
| Temporary | Footprints, fresh grazing and dig marks | 24 h of prints, 6 h of marks | Every plan block, newest first, at most 9 passes per lane |
| Seasonal | Trail wear, grazing, forage, habitat use, nests, seasonal growth, decomposition | 28 days (memory's lookback) | One sampled plan block per hour (every 2 h for the hare), plus the hourly record |
| Durable | Multi-year vegetation development, seedling slots, Homestead reclamation | Unbounded, closed form | Vigour-weighted seasonal years since day 35 (growth) or day 56 (reclamation) |

Regrowth runs in *growth hours* rather than clock time. One growth hour
is an hour warmer than 4 °C with moist soil and no snow. So grazed grass
and worn trails recover in spring and summer and stay marked through
winter. A clock-time decay is added (10 days for trails, 14 for
grazing), and a fade at 28 days, so nothing is permanent.

### Rendering contract

Read `ecologyFor(scene.environment.ecology, view)`. It returns `null`
when either input is missing; otherwise it returns:

- `habitat`: seasonal and developmental state for the view's habitat.
- `tracks`, `trails`, `grazing`, `foraging`: the entries this view draws.
  Each carries coordinates for the requesting view in `paths[view.id]`
  or `at[view.id]`.
- `nest`: the nest for Homestead and Grove, otherwise `null`.
- `reclamation`: Homestead reclamation for every view that shows the
  cottage (tapestry, overview, east, coast, homestead), otherwise `null`.

Parent and nested views of one place receive the *same objects*.
Kingdom and Tournament share the pasture trail, tracks and grazing.
Grove and Ancient Spring share one habitat. The cottage scales share one
reclamation. "Western Realm" and "Untamed Coast" are not view ids in the
code: the Kingdom views read the valley habitat, and coast and Sunken
Sanctuary read the coast habitat.

**Coordinates.** Each route uses the coordinates its wildlife module
already uses:

- `homestead`: 800 × 450 yard ground contacts.
- `tapestry`: the 1920 × 1080 native survey of the hill herd.
- `kingdom` and `tournament`: the paddock coordinates in `horses.mjs`
  (`paddocks[0]` and `paddocks[1]`), plus the bank line
  (`bankGround`) for Kingdom.
- Ground pockets (`slots`): ground-layer units from `ground.mjs`.
  Multiply by 0.75 for 800 × 450 painting units.

**Update frequency.**

- Tracks and foraging marks: every 0.5 s of world time. For the visible
  animal, draw prints up to its current pose, not to `extent`.
- Seasonal fields: computed at each world-hour boundary and blended in
  15-second steps.
- Durable fields: 15-second steps.
- The result object is shared and cached. Do not modify it.

#### Footprints · `tracks` (temporary)

There are up to 8 per route, most legible first. Each is one pass along a
route: a herd counts as one pass with `count` members.

| Field | Range / unit | Meaning |
|---|---|---|
| `species` | deer, fawn, buck, hare, fox, horse | From the plan. |
| `id` | string | Stable identity: `homestead/doe`, `pasture-palomino`, `tapestry/herd`, … |
| `route`, `key` | string | Route id. The lane key also distinguishes the doe's outbound and return lanes and each hare edge. |
| `start`, `end` | world s | The planned action. |
| `direction` | ±1 | Sign of travel along the route's x (or distance). |
| `extent` | route units | Portion walked so far. For in-progress passes this is linear in time. |
| `paths[view]` | polyline | Ground points for `extent`. |
| `surface` | mud, damp, snow, dry | Mud means soil ≥ 0.7; damp means soil ≥ 0.48; snow means ≥ 1 cm lying snow. Dry is horses only, a faint scuff. Frozen bare ground takes no prints. |
| `depth` | 0–1 | Impression depth at the time of passage. |
| `legibility` | 0.04–1 | Overall opacity. It falls with age (mud τ 30 h, damp 12 h, frozen ground ×4 slower), with rain since the pass (`exp(-rain/0.35)`) and with snowfall since. Snow prints soften with melt and vanish when the snow goes. Each newer pass on the same lane weakens older prints by ×0.6. All prints fade out by 24 h. |
| `age` | s | Since the pass ended (0 while walking). |
| `rainSince`, `snowSince` | memory units, cm | Rain or snowfall since the pass. Use for washed edges or filled prints. |
| `concealed` | 0–1 | Share of a mud or damp print hidden by new snow. |
| `stride`, `print`, `body` | m, cm, m | Species spacing and print length, plus body length, so pixels per metre can come from the drawn sprite. |
| `pattern`, `gait`, `count`, `complete` | | Paired slots, bounding groups of four, single file or paired hoofprints; walk or fast; herd size; whether the pass has finished. |

#### Trails · `trails` (seasonal)

There is one entry per route. The hare has one per existing edge of
`habitat.mjs` trails. Paths follow the route geometry. The doe lane has
both lanes, like the existing worn lane.

| Field | Range | Meaning |
|---|---|---|
| `intensity` | 0–0.8 | How established the trail is. Busy lanes (doe, herd, pasture) range from about 0.3 in summer to 0.7 in late winter. Hare edges stay under about 0.1; the fox lane is near 0. |
| `vegetation` | 0.4–1 | Remaining cover along the line, `1-0.75·intensity`. |
| `disturbance` | 0–intensity | Visible bare or muddy ground: wear × wetness, hidden by snow. |
| `snowTrampled` | 0–1 | Trampled snow from recent traffic. |
| `traffic` | footfall per day | Recent (2-day) footfall, weighted by species. |
| `recovery` | 0–1 | 0 means traffic is as usual; 1 means untrodden for the last two days. |
| `load` | ≥0 | Raw decayed footfall, for diagnostics. |

The existing Homestead `successionAt().wear` lane and its drawing are
unchanged. `intensity` is a separate, seasonal measure that 6C may add
to it.

#### Grazing · `grazing` (seasonal) and `foraging` (temporary)

The grazing places are the doe's glade stop, the hare's food sites in
`habitat.mjs`, five bins along the horse track and the Kingdom bank.

| Field | Range | Meaning |
|---|---|---|
| `pressure` | 0–1 | Recent feeding, recovering in growth hours. The far pasture reaches 0.5–0.85; the near bins are always 0 because horses never stop there. Homestead sites stay light (0.02–0.12). |
| `density` | 0.45–1 | Grass height and density relative to ungrazed ground. It never goes bare. |
| `available` | 0–1 | `density` × the habitat's seasonal grass. |

`foraging` holds up to 12 fresh marks from the last 6 hours: graze stops
and hare digs. Each has `kind`, `species`, `place`, `at[view]` and
`freshness` (0–1, half-life about 1.4 h, washed by rain). Squirrel
burials stay in `disturbedSoil` and `oakRecruit`.

#### Habitat · `habitat` (seasonal and durable)

There are five habitats: tapestry, coast, homestead, grove and valley.
Each has `snowCover`, `soil` and the groups below.

- **`forage`** (0–1)
  - `grass`: grows with the season and moisture; hidden by snow.
  - `seeds`: the meadow's seedheads.
  - `berries`: around the thorn's fruit phase. Drought and frost reduce them.
  - `acorns`: on the ground. They build with mast and wind and are taken or buried within about 6 days.
  - `acornsOnTree`
  - Habitat weights differ; for example, the Grove has the most acorns and the coast none.
- **`expression`** (0–1)
  - A seasonal multiplier for existing or developed plants: `moss`,
    `fern`, `fernBronze`, `fungi` (autumn fruiting when moist and warm),
    `seedlings` (spring flush), `shrubLeaf` (deciduous leaf-out),
    `ivyFlush`, `ivyTint` (winter bronze), `groundCover` and `growth`
    (7-day growth index).
  - Grove values run highest for moss, fern and fungi, the Homestead for
    ivy, and the open habitats for ground cover.
- **`decomposition`**, consuming memory `debris` and `litter`:
  - `wood` and `litter`: the amounts, which are memory's own values.
  - `woodStage` and `litterStage`: 0 is fresh, 1 is crumbling. The stage
    is the decay progress of the material still lying, faster when warm
    and wet and slow in winter.
  - `rate`: the current decay rate.
  - `fungiOnWood`: brackets on part-decayed wood in moist, mild weather.
  - `enrichment`: the 28-day decomposed total. It is local vegetation
    recovery around old debris and litter beds.
- **`development`** (durable, 0 to a habitat cap)
  - `moss`, `fern`, `fungi`, `shrubs`, `groundCover`: multi-year extent
    beyond the existing 35-day succession. The caps (for example Grove
    moss 0.9, Homestead shrubs 0.5) prevent excess cover.
  - `years`: growing years.
- **`slots`** (Homestead and Grove only): the five existing ground pockets.
  - Each has `stage` (none → seedling → young → shrub) and `size`
    (≤ 0.6 of the pocket radius).
  - About 70% of slots establish within 0.4–7.4 growing years.
  - Pockets 1 and 3 hold the existing saplings (`existingSapling`). Their
    stage continues that sapling. Nothing becomes a tree.

#### Nests · `nest`

- **Homestead** (oak hollow, the existing chickadee calendar):
  - `stage`: build, sit, feed, fledged (one day after launch) or empty.
  - `progress`, `lining`, `occupancy` (0–1).
  - `activity`: occupancy reduced by rain and cold.
  - `eligible`: the nesting window.
  - `vacant`, `seasons` and `reuse`: the hollow is reused every year.
- **Grove** (tit hollow): the same fields. Its stages are provisional
  thirds of the nesting window (`provisional:true`), because the tit plan
  only shows a nesting-material pose.

#### Reclamation · `reclamation` (durable)

Reclamation begins on day 56, after both existing milestones are
complete for every seed: ivy by day 38 and tiles by day 52. The existing
ivy routes, tile losses, `scene.growth` and `scene.roof` are unchanged.

| Field | Range | Meaning |
|---|---|---|
| `stage`, `stageName` | 0–5 | new, weathering (existing milestones), reclaiming (first growing year), softening (≤ 4 years), established (≤ 10 years), mature (after 10 years; stays). |
| `years`, `progress` | ≥0, 0–1 | Growing years since day 56, `1-exp(-years/5)`. |
| `ivyDensity` | 0–0.7 | Fullness *within* the existing ivy routes. No new reach. |
| `mossRoof`, `mossWall`, `mossSteps` | 0–0.55, 0–0.5, 0–0.6 | Slow moss on suitable surfaces. |
| `yardReclaim` | 0–0.5 | Grass at path edges and neglected yard margins. Keep wildlife trails open (subtract `trails.intensity`). |
| `architectureVisible` | ≥0.88 | Upper bound on how much of the cottage the reclamation may cover. |
| `yearVariation` | ±0.3 | The year's seeded vigour, for subtle year-to-year difference. |
| `seedlings` | slots | Same as the Homestead `slots`. |

#### Habitat use · `regulars` and `resting` (seasonal metadata)

- `regulars`: per stable identity, `perDay3`, `perDay28` and `trend`
  (`perDay3/perDay28`, 0–3). Above 1 means visits are arriving or more
  frequent; below 1 means departing or sheltering.
- `resting`: each `place` with its share of `use` among resting and
  hiding spots (the doe's lie, the horses' rest, the hare's cover sites).

### Durable rules

`continuityDurable(seed,t)` reads only seed and age. It uses
`continuityVigor(seed,year)` (0.7–1.3 per seasonal year) and fixed
curves. Weather, memory and wildlife never enter it, so later changes to
those rules cannot rewrite reclamation or development. Tests pin the v1
values.

To change these rules, keep the v1 result for every age already reached,
gate the new behaviour on age, and bump `continuityVersion`. Only the
last 48 seasonal years are summed individually; earlier years count at
the mean vigour, so cost is constant at any age.

### Cost (this container)

| | Node | Chromium 156 |
|---|---|---|
| Cold reconstruction | ≈80 ms | ≈70 ms |
| Each new world hour | ≈8–12 ms | ≈9 ms |
| Each frame | ≈0.01 ms (cached per half second) | ≈0.008 ms |

For comparison, memory takes ≈37–50 ms cold and ≈2–4 ms per hour. Cold
and hourly costs do not grow with absence.

The caches are bounded:

- about 6,300 plan blocks;
- about 5,000 hourly samples;
- one result.

Output size is about 40 KB of JSON.

### Limits

- Trails and grazing are reconstructed from sampled plans (one block per
  hour), not every crossing. Footprints use every block.
- Weather older than 28 days does not shape seasonal ecology. Durable
  growth is age-only by design and does not remember a particular wet
  or dry year.
- Changing a wildlife plan changes its reconstructed tracks, trails and
  grazing on the next load, as with earlier history. Durable fields are
  unaffected.

## Assignment 8E · Ships and hearths

The two Western Realm vessels use the same world clock, offshore energy and crest frequency as panorama water. The Fold retains its long sailing routes and adds the tiny sail at the horizon. The near and far phases carry between paintings. Cached native cutouts include the short reflected strokes and pivot at the waterline. The horizon specks on the master are indistinct and have been left alone. No passengers were added.

The master village has two roof plumes and a smaller streamside outbuilding plume. The Kingdom has two wisps in the village and a mill chimney at the cropped eastern edge. Tournament Grounds show two strong trails around the mill village and a smaller vent. The three paintings use common hearth timing with local mouth coordinates, valley wind, gusts, precipitation and settlement occupancy. The masks borrow small pieces of nearby forest and field without changing the source files. The existing villageAir layer covers the larger tournament trails. Pale flecks between the red tournament pennant tails cannot be separated cleanly from the embroidery. Faint field haze and distant waterfall mist remain. No domestic sources are registered in the abandoned yard or protected scenes. Occupancy is currently district-wide.
