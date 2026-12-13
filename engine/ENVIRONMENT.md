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
to reconstruct the current effects. The sampler reads at most 91 shower
windows and five doe blocks, even after years away. It does no background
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
