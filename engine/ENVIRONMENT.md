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
