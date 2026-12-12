# Field observations

Build with `python3 engine/build.py /tmp/untamed --field`. Open field.html to observe the Tapestry, Coast or Homestead. Select one layer to hold the other regional systems and weather still. A behavior bookmark jumps to the start of a real action from seed 2 and pauses. Resume to see what follows, including absences. The slider spans the current 330-second planning interval. Review uses a fixed seasonal phase and does not access history. The live build has no bookmarks.

## Coast

coast-motion.mjs works in the original 1672 × 941 coordinates. The sky uses a feathered cloud bank with very slow bounded drift. The original light pass provides illumination. Boats tack within the open water. The small cutouts and local repairs sample gallery/fold.png. The heron uses its original head and body, a curved painted neck, planted and lifting feet and a dim mirrored reflection. Deer use hinged necks and individual hoof placements. The wheel rotates in an elliptical plane behind the bridge. The working mill has no failure state yet. Narrow, fading marks trace channels, cascades, sea and breaking surf. These approximate flow without moving the terrain. Reflections and boat headings are approximate.

The wind atlas extracts bright warm leaf and blade tips from 26 crown, 19 grass and 13 reed locations. Groups pivot near their bases. Existing trunks and soil remain on the fixed painting. The seasonal atlas refreshes at quarter-day intervals. The camera composites regional repairs and subjects together during dissolves. The master and intimate painting never receive the Coast pass. Motion can be inspected in isolation using the study selector.

## Wildlife

behavior.mjs supplies seeded randomness, weighted choices, time accounting and one cached plan per species. A species provides a salt, time horizon, planner and pose sampler. hare-life.mjs changes hunger, energy, curiosity and alertness after travel and activity. Rain, gusts, the site's cover and current alertness inform safety. The animal favors food when hungry, seeks shelter when exposed, can scratch loose soil, and has a lower chance of immediately retracing its path. Decision points sample the environment. Motives reset during offscreen intervals. There is no persistent burrow excavation or population model.

habitat.mjs records paw positions, nearby paths, candidate burrow banks and expanded exclusions for walls, roots, stone, the cottage and water. Hiding uses a low posture behind actual foreground art. Pollinators respond to the animal's location. The director no longer anticipates appearances. For travel it can wait for the current leg to finish. In 1,000 intervals for seed 19, 118 were empty, 737 distinct site sequences occurred and the longest rest was about 56 seconds.

engine/forage.png is a separate transparent ImageGen pose sheet created from study/art/hare.png in this session. The original study supplies listening and bounding frames. Supplemental poses provide grazing, grooming, loafing, digging and front-facing turns. Motion uses discrete paintings, so transitions can still show changes in silhouette. The field renderer registers paws and projects shadows independently. No backing painting or border was regenerated.

## Checks

Run the Node suite and engine/coast_test.py from the root. The latter compares individual passes to the original and checks repeatability and geographic bounds before combining frames for close inspection. These bounds do not certify every shoreline pixel. Run engine/field_test.py with the standalone field.html and engine/wind_test.py with index.html. The latter holds the rabbit and all other motion fixed across wind comparisons. Visual acceptance and target PC pacing remain separate checks.

### Review measurements · 2026-12-12

The final build passed 20 Node tests, the isolated wind check and the packaged field and almanac controls in Chromium. The integrated build also passed shared identity, offline recovery and update checks before the final deer footing and foreground sizing adjustments. The 11 independent Coast bounds and replay tests passed, including the revised deer. Source paintings are unchanged against 80df208. The matched foreground comparison uses a grazing outing at world time 167 with seasonal day offset 4. Changes are localized to the seasonal groups and their dependents.

For a short pacing check, run `python3 engine/pacing_test.py index.html`. In headless Chromium 156.0.8078.79 at 1920 × 1080, 120 frame intervals per view after warmup, median 16.7 ms and p95 33.4 ms for both Coast and Homestead matched the pre-expansion sample. Maximum observed intervals rose from 33.4 and 50.0 ms respectively to 66.7 ms. The separate forced-readback wind test took 37 ms median and 43.1 ms p95 on the final resting pose. That synchronizes every draw for inspection and measures a different workload. The short frame sample does not clear the proposed ten-minute 33.3 ms p95 gate. Test on the target PC before release.

## Living master

The field viewer opens on the master. Hold the clock and switch views to compare the same moment. Select Still textile for the exact original. The tapestry module keeps its own editable registrations on a 1200 × 675 proof grid. The original upper sky travels east through a feathered skyline mask. A stationary thread layer retains the weave. Short runs of highlights and dark reflections follow the original water threads. Only warm highlights in 46 small plant clusters pivot about fixed roots. Two masked boats borrow water from neighboring rows and follow bounded tacks. Cloud banks repeat after about ten minutes. Boats stay within open water. All masks are prepared locally without new artwork.

Run engine/tapestry_test.py against the standalone build. Chromium 156 at 1920 × 1080 found zero changes in the tested border across six times in each of 11 isolated systems and the combined rain case. Sampled rigid landmarks stayed fixed with local motion only. Lighting changes their brightness during ordinary playback. The original and the still mode matched exactly. In a short paired test, the master median remained 16.7 ms while p95 rose from 16.8 to 33.3 ms. These 120 samples do not establish sustained release performance.

### Grooming timing review

Choose Homestead, Grooming and Play. The sample uses seed 2 at the verge. Run `python3 engine/groom_test.py index.html` to compare the three speeds from top to bottom in /tmp/washes.png. Supplying the build from 436b469 before index.html also checks the nine other pose hashes. All matched in the paired check. The three painted wash poses remain discrete. A short, foot-aligned blend softens the transition but can still show overlapping ears if paused mid-frame.
