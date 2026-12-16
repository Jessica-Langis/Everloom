# Assignment 6A — Environmental Memory

Branch `claude/assignment-6a` from main 506fbb0, which contains 5A, 5B and 5C. This assignment changes simulation only. It makes no artwork, rendering-system, animation, UI, camera, director, destination, species or save-format changes, and it is not deployed.

**Memory** (`engine/memory.mjs`, new) gives every scene `environment.memory`. It is a deterministic record of recent weather consequences for six habitats: the four existing sites, the Kingdom valley and the highlands. It also tracks five connected water stores.

- Temporary memory: soil moisture and saturation, puddles that form, persist and drain, puddle ice, frost and thaw.
- Seasonal memory: snowpack accumulation and melt, leaf litter, storm debris, and brook, pool, river, valley and spring levels.
- Recovery measures how far each site has come back from its last soaking or flooding.
- Upstream influence: the Grove brook feeds the coast river three hours later, and highland melt reaches the valley river four hours later.

The full rendering contract, units and destination mapping are in `engine/ENVIRONMENT.md` under "Environmental memory".

**How it is computed.** Two bounded forward passes run over cached weather inputs:

- Every 240-second window over the last 3 days.
- Every world hour over the last 28 days (one seasonal year).

Values interpolate within each window and hour. Measured boundary jumps are at most 0.0004. A new hour costs about 1.2 ms and a cold reconstruction about 55 ms, whatever the absence. Caches are pruned to the lookback.

I lengthened the hourly lookback from 14 to 28 days. With 14 days, leaf litter, which barely decays in cold weather, jumped up to 0.012 when old hours left the window.

**Calibration fix found by the new tests.** The first snow calibration piled 2.6 m on the highlands and 90 cm at the Homestead. I reduced snowfall to 5 cm per unit of precipitation and halved melt rates. Melt-water yields were scaled so water balance and level centring are unchanged (re-surveyed). Deep-winter maxima are now about 75 cm on the highlands and 18 cm at the Homestead.

**Already wired** (existing inputs only):

- Site and valley `frost` now come from memory instead of the instantaneous `ice*(.4+.6*damp)`. Frost now forms on clear cold nights and lasts until sun, warmth or rain clears it.
- The Homestead hollow puddle (`runoff`) also reads remembered standing water.
- `airTemperature` is now the single temperature formula, unchanged.

All other fields await Codex rendering (see BACKLOG).

**Persistence and compatibility.** The v1 save `{version, seed, age, through}` is unchanged; no migration.

- Memory is reconstructed from seed and age. Returning after days, months or years gives exactly the same result as watching continuously; tests cover this, and recovered saves too.
- Durable milestones keep their age-based rules: ivy, roof, tiles, growth and succession. Tests pin them to values recorded on main.
- `memoryAt` falls back to the birth state for invalid or pre-birth times and to seed 0 for invalid seeds.
- As with earlier weather work, frost and the Homestead puddle may look different on the first load of this version.

**Build.** I used the 5B splice workaround:

- This container's FFmpeg 6.1.1 writes a zero-size RIFF WebP when piped.
- I ran `engine/build.py` (now including `memory.mjs`), restored the committed embedded-artwork line byte-for-byte (verified identical) and recomputed the worker digest.
- index.html SHA-256 is `6c8ea1add84b1de92282fdb35cfc25597fc338cdf99bb3a6337f654de5a0a072`, matching `sw.js`.

**Validation.**

- `node --test engine/*.test.mjs art/*/*.test.mjs`: 112/112 passed. That is the 98 existing tests, unchanged, plus 14 in `engine/memory.test.mjs`, covering:
  - ranges and invalid input;
  - rain wetting the ground and dry spells drying it;
  - puddle lifecycles, including draining after 12 dry hours;
  - recovery;
  - snow and frost by temperature and season;
  - litter and debris seasons and decay;
  - water response to rain;
  - nested-destination consistency;
  - boundary continuity;
  - deterministic reconstruction after 2 days to 5 years offline, and recovered saves;
  - bounded cost and caches;
  - durable milestones and the v1 save.
- Thresholds were set from measured behaviour; none were loosened to pass. My first drafts wrongly assumed long rain-free gaps, and wrongly assumed that freezing precipitation wets the soil.
- Python browser suites:
  - `engine/environment_browser_test.py`, `engine/succession_browser_test.py` and `engine/standalone_test.py` passed against the packaged page.
  - `engine/browser_test.py` times out waiting for an element to become visible, and fails the same way on unmodified main.
  - `engine/navigation_test.py` has a known "Missing layer" failure on main; it was not re-run.
- A Chromium smoke run of the package showed no page errors.
- No visual, TV or endurance acceptance was done.

# Assignment 5B — Environmental Intelligence

Branch `claude/assignment-5b` from main 1040202, which contains 5A and 5C (c4d7605). Simulation and director only. No artwork, rendering, camera, UI, geography or save-format changes. No deployment.

**Weather** (`engine/weather.mjs`, new). One synoptic air mass computed from the seed and world time. It has no stored state. Moisture drifts on irregular two-hour and forty-minute noise, passing through clear, cloudy, overcast, rain and storm states. Spells last from minutes to hours. The season biases moisture: wetter in autumn and winter, drier in early summer. Storms are separate episodes that build, mature and decay over 40–70 minutes. Each three-hour epoch has at most one storm, and an epoch never follows another storm epoch, so calm always follows. The season sets the storm chance, which is higher in summer and autumn. Cloud cover rises ahead of a storm and clears after it.

**Weather consumers.** `rainfall.mjs` keeps its four-minute shower windows, but the air mass now decides whether showers form and how strong and long they are. Storm showers overlap windows to give sustained rain. Wildlife plans, ground history and sound follow automatically. Across 28 days and five seeds:

- Rain falls about 9% of the time, compared with roughly every second window before.
- Dry spells reach 12–17 hours.
- There are 14–23 storms per 28 days.

`environment.mjs` adds `weather` and per-site `cover`, `visibility` and regional fog. Fog is strongest on the coast and in the Grove hollow, and the valley pools mist. Wind is scaled by the air mass: 0.8× when calm, up to about 1.5× in storms, capped. The inland valley samples the same air 18 seconds later, as before, so adjacent destinations never contradict each other. `night.mjs` takes its mean cloud from cover. Without a weather input it falls back to the old mean.

**Sky events** (`engine/phenomena.mjs`, new). `world.observe` now fills the optional `scene.sky` inputs `lightning`, `rainbow`, `doubleRainbow` and `halo` from the conditions actually present:

- **Lightning:** only in a mature storm with rain. At most one strike per 17-second slot, with flashes at least 9 seconds apart.
- **Rainbows:** the trailing edge of a passing shower, with daylight, a low or moderate sun and broken cloud. About 22% of qualifying showers produce one, more often in spring and summer. A quarter of those have a fading secondary bow.
- **Lunar halos:** a bright, high moon behind thin cloud, more likely as a front approaches. At most every other night.
- **Aurora, meteors and fireflies.** Aurora keeps its year-round chance and gains extra winter chance. Meteor showers add late-summer and early-winter windows. Both may span consecutive nights. Fireflies now need early-summer, calm, humid nights.

No new effects were added for unsupported phenomena.

**Director** (`engine/director.mjs`, `engine/framing.mjs`, new):

- Scores visible sky events and maturing storms (bounded at 0.24). Grove and underwater views have no open sky.
- Holds up to 18 seconds for an event already in view, using the existing single-extension rule.
- Stays longer when the moment is beautiful, up to 1.5× the arrival hold.
- Varies arrival holds by 1–1.22×. The launch hold is unchanged.
- Balances neglected and over-watched destinations by up to ±0.07, and gives related paintings a small 0.03 journey bonus.
- In automatic mode only, chooses among the existing 5C framings on arrival, and may change framing after 30 seconds of a continued stay. The choice uses wind, bloom, wetness, low sun, heron strike, pool life, butterflies, recent framings and observation style. Sky events or wildlife at an unknown position keep the original view.

`observer.framing()` returns a one-shot index (0 or one-based). `main.mjs` passes it only when `scene.composition` is absent, so "Next framing" and manual viewing are unaffected. All state is session-local and bounded: four framings per destination.

**Wildlife.** Grove dragonflies fly at season phase 0.2–0.72 and butterflies at 0.12–0.78; both shelter in rain above 0.3. Frogs are mostly dormant in midwinter. Meadow butterflies also wait for spring. Poses and routes are unchanged.

**Saves.** The v1 save is unchanged and no migration is needed. As in earlier weather work, reconstructed history differs on the first load of this version: showers, damp ground and rain-gated visits are recomputed under the new rules. The owner's seed-1 Owl · Grove review bookmark moved from 672916 to 2918988 (`engine/night_review.py`) because the old moment is now an overcast night. The TV.md moonlight crop at 730800 may measure slightly differently under the new cloud cover.

**Build.** I spliced the package because this container's FFmpeg 6.1.1 encoded a WebP with a zero RIFF size when piped, and it re-encoded 33 images differently. I ran `engine/build.py`, then restored the committed embedded-artwork line byte-for-byte and recomputed the worker digest. Applied to main, this reproduces main's `index.html` and `sw.js` exactly. Running `python3 engine/build.py .` with the FFmpeg used for main should give the same output. index.html SHA-256 `077b9d67a96ddcdf37740582a4abb474e32ae61dcfc5bb0124a8aa17cd7a10b6`.

**Validation.**

- `node --test engine/*.test.mjs art/*/*.test.mjs`: 98/98 passed. That is 85 existing tests plus 13 in `engine/intelligence.test.mjs`, covering weather continuity and states, storm spacing, seasons, geographic consistency, lightning, rainbow and halo eligibility and cooldowns, invalid inputs, framing validity, one-shot automatic-only framing, a two-day unattended session and save reproducibility.
- I changed existing tests:
  - Two director tests already failed on main and were stale. One predated the Contemplative hold; the other expected routes into hidden worlds, which the approved rules forbid. I rewrote both without loosening what they check.
  - Three seed-specific weather moments were re-surveyed.
  - The shower-boundary tolerance moved from 1e-4 to 1e-3 over 0.002 seconds, because storm showers now overlap window boundaries.
- In Chromium the packaged build ran manual navigation through all ten views and an automatic run with the clock at 900×, with no page errors. `engine/environment_browser_test.py` passed.
- `engine/navigation_test.py` fails with "Missing layer" on both this build and unmodified main. That is a renderer-probe issue predating this branch and is left for Codex.
- I did no visual, TV, offline-restart or endurance acceptance.

# Assignment 5C — The Finishing Touches

Built on 78c8f42. Fifteen framing presets across seven destinations use the existing live scene before the fixed border. Automatic arrivals cycle presets and the original view. Manual arrivals start wide. Next framing cycles locally. The three panorama views retain their existing geographic framing.

Claude may set scene.composition to 0 for the original or a one-based index from compositions[views[depth].id] in engine/navigation.mjs. Omit for the default rotation. Supply a choice on arrival or when it changes. No director, event, clock or world storage changes. Assignment 5 weather inputs below still apply.

Capture saves the next settled painting as a 1920 × 1080 PNG before embroidery and controls. Settings groups observation style, borders, optional titles (off by default), sound and save export. Titles use everloom.titles in local storage. Observe hides controls immediately.

Changed modules passed node --check. python3 engine/build.py . rebuilt the pair. Digest verified and packaged HTML reached its first tapestry frame in Chromium via set_content. No UI, visual, offline or endurance acceptance performed.

# Assignment 5 — The Art of Immersion

Development branch `codex/assignment-5` starts at 706bae6, the latest merged Assignment 4 baseline. All earlier remote topic branches were already integrated. No deployment or changes to simulation, history or destination definitions.

The panorama extension uses Golden Clouds Over Snowy Peaks-1.png from the coastal atlas archive. The committed westernSky.webp also supplies the cached cloud cutouts. Regenerate with art/journeys/prepare.py against the external library. No composite sheets added. The coast uses six surveyed surf sites. Kingdom foliage, seasonal accents and weather use existing site and wind inputs. Horse, heron and marine pose changes use existing cells.

Claude can supply optional envelopes on scene.sky in the range 0–1 for lightning (brief flash), rainbow and halo (moonlight dependent), plus a doubleRainbow boolean. Absent values disable these effects. Existing shower, aurora and firefly inputs remain intact.

Changed module syntax, package build, worker digest and first tapestry frame passed. Chromium loaded the packaged HTML via set_content because direct file navigation was blocked. Local file startup, offline recovery, TV performance, UI and visual acceptance are unverified. Rebuild the pair with `python3 engine/build.py .`.

# Everloom — Life in the Details

## Assignment 4 owner review

Based on 7dee798, the merge of 9555edf. Keys 6 and 7 share the existing seeded horse plan. Check the visible side of the tent, loaded hooves, paired spacing, board-derived pivots and changes between side and head-down poses. Only palominos have a separate trot and reclining sequence. Key 6 also has the repaired heron rock, a timed strike and an open-spoke wheel over stationary sampled stone and water. Check the transition from the short walking poses to the detailed wader.

Watch for gray squirrels at the Grove and Homestead, Grove chickadees, kingfishers on Coast, Grove and Kingdom passes, shore crabs and meadow flights. Spring small visitors share a single excursion. Large ocean visitors share the previous dolphin opportunity. Director holds read the same event plans. No new destinations, clock, save or camera changes.

The 1536 × 1024 Living Canvas board remains in Shared/Reference Boards outside Git. art/details/prepare.py extracts two lossless WebP atlases with Pillow, NumPy and SciPy offline. art/journeys/prepare.py supplies the revised bank patch. Production builds need only the checked-in assets. art/inventory.tsv was refreshed, including the two earlier packages.

Ten targeted Node checks passed. Chromium opened the packaged ten-view build over localhost and source checks exercised the new poses and visit slots at 1920 × 1080. Worker digest matches index.html. Only the favicon returned 404. TV, offline restart and endurance review remain open. No deployment.

## Earlier checkpoint — Living Canvas & Geographic Continuity

## Assignment 3 owner review

Eleven targeted checks passed. Chromium opened the packaged ten-view build. Source rendering sampled both directions of the Grove, Spring and Sanctuary routes at 1920 × 1080, plus Kingdom, tournament and overview. Owner TV review, offline restart and endurance testing remain open.

Based on 9b32232. Key 1 is now Western Realm (ID tapestry). Inspect the whole sky on 8, the river and wader on 6 and tent cover, strides and village smoke on 7. No changes to saves, lighting cycle, destinations or framing. The older checkpoints below describe prior builds.

Try 1 → 4 and return for the ten-second ridge approach. Try Down and Up at Grove and Coast for the reversible fourteen-second pond and ocean journeys. Both intermediate paintings are transient. Sound remains opt-in. Inspect the surface angles, stationary hems and timing in daylight and darkness.

The Kingdom and tournament share a delayed weather front. A scheduled meadow bird can reach the tournament rail. Excursions remain seed and time based. The Spring adds a spotted fish and a view of the Grove deer. The Sanctuary adds occasional dolphins, spotted fish, octopuses and crabs.

Production uses ten WebPs in art/journeys. Optional re-extraction uses prepare.py, Pillow and the sibling library. The supplied motion sheets are references. The runtime reuses the existing water and grass systems. Build with python3 engine/build.py . and keep index.html and sw.js together.

## Earlier checkpoint — Beyond the Visible

## Level 4 owner review

Based on 82b62e2. Use Down at Ancient Grove (4) or Untamed Coast (2), then Up to return. The menu, 9 and 0 also open Ancient Spring and Sunken Sanctuary. Parent trips take 9.6 seconds. The director discovers them from their parents only, with a six-minute return cooldown. Underwater sound follows the existing opt-in control.

The split-level Spring uses the surveyed pond, animated lily and reed cutouts, Grove visitors and two sizes of the painted silver fish. Sanctuary uses the measured ruins, reef and open-water lanes. Both share excursion plans, depth shading, moving caustics, particles, currents and adaptive embroidery. No save, ecology, Master Tapestry or clock changes.

The 23 WebPs in art/depths are production inputs. Run python3 engine/build.py . without the library. Only re-extraction with art/depths/prepare.py needs Pillow and the approved sibling library. The supplied boards include miscounted or joined frames. The two rails come from the paintings. No original sheets are bundled.

Four targeted core checks passed, including discovery, dwell and recovery. Chromium opened the matched index.html and sw.js build over localhost. Module checks sampled both parent trips halfway and on arrival in both directions, day and night, with unchanged world data. Direct file navigation was blocked by browser policy. No deployment, endurance run or TV acceptance. See BACKLOG.md for review areas.

## Immersion candidate

Seven targeted checks passed. Chromium opened the packaged tapestry, overview, Coast, Kingdom and tournament without script errors. Sampled horse and western bank routes returned to cover coordinates. Full visual and endurance testing deferred.

Built on the artwork cleanup branch. Key 8 keeps the panorama survey and extends sky and meadow with cached, overlapping samples of the production painting. Embroidered Valley Tapestry Panorama was visible inline as a composition guide. Its actual pixels are not in the library here. Check repetition and joins, particularly where the meadow meets the river. Borders stay viewport-fixed. Coast and Homestead share garland, both Kingdom views use slim rails from the existing heraldic textile. The old maritime strip is archived via art/export_library.py.

Keys 6–7 share longer horse visits and pavilion cover. Check turns, hoof contact, the western riverbank, cloth pins, river masks and wind at TV scale. Observation style is a local preference. Contemplative is the default. Master views share a soft 25% settled-time target, with extra weight for key 8. No world format or clock changes. Target-device performance and visual acceptance remain open.

## Artwork cleanup

From 368b8e8, 43 production images remain tracked. The [library guide](art/LIBRARY.md) describes how to populate the sibling directory with the 61 archived originals and studies. An isolated build without Git or the library reproduced index.html and sw.js byte for byte. Runtime, save format and deployment files are unchanged.


Based on merged 0947b87. Review the root index.html. The matched sw.js is required for hosted updates. No deployment. The earlier Night World notes below are historical.

Keys 1 and 5 pan between western and eastern stops. Key 8 fits the full panorama. Keys 2–4 cover the coast and its two close views. Keys 6 and 7 cover Golden Valley and the tournament meadow. M opens controls. Borders is a local preference. A resumes observation. See [TV review](engine/TV.md).

## Kingdom life

Keys 6 and 7 share seeded horse visits on two surveyed rail paths. Palominos graze, rest, watch and travel in pairs. Bay and chestnut horses use their available travel poses. The director scores these visits, rail birds and seasonal butterflies. No new save fields or destinations.

The local medieval sheets supply curtain folds and chimney smoke via art/medieval/prepare.sh. New effects run before seasonal and night shading, with lamp pools after darkening. Key 7 turns only the recessed mill spokes. Keep the earlier wheel transparency task deferred.

85 fast tests passed. The root build opened keys 5–7 in Chromium without script errors. Owner visual acceptance pending. Matched HTML and worker digest 5ed105bdeaf3d479c42beddf9991461dbd9d50d7164c4c49d6f867493c884c59.

## Kingdom motion

Keys 5–7 use native painting coordinates and cached 12-pose strips for flags, standards and rooted foliage. The flag guide supplies fold shading. Short river runs reuse the water atlas. Check pole alignment, reed tips, bridge heraldry and riverbanks in wind and at dusk on the TV.

## Tournament flags

Key 7. Removed the extra blue grandstand and lion rail sprites. The original ten painted pennants and eight hanging standards now follow the shared wind using cached local cloth samples in engine/valley-motion.mjs. Check free edges and the heavier banners on the TV. Original painting unchanged.

85 fast tests passed. Chromium day and night samples and isolated motion checks covered all 18 fabrics, the two cleared spots and a fixed tower pole. HTML and worker digest b88fdaf1646f34d44edbbb00283199e7ab32f578cd9c0a5887a8bf18b26cbbad.

## Whole tapestry frame fit

Key 8 now fits the hem to the painting throughout the zoom. The top and bottom rails keep their thickness. Soft sky and ground colours fill the remaining screen outside the native-aspect panorama. The previous emblem removal is included. Verify the surround on the TV with borders on and off. All 85 tests passed. Chromium checks covered day, night, intermediate spans and borderless viewing. Packaged HTML and worker digest 00024ac972e529a00f63f5496778c98668d029565a2c6cb602f307bf96738003.

## Previous emerald night borders

All six scenes use the shared threadPalette in engine/moonlight.mjs. The master hem is continuous without a medallion or decorative stars. Landscape sky, daytime artwork, border controls and saves remain unchanged. The external library was empty in this workspace. The written palette guided the change. Compare against the approved mockups and check muted embroidery at TV distance.

85 Node tests passed. Chromium checks covered eight views at noon, dusk, midnight and dawn, including hidden borders and the clear opening. Packaged daytime and nighttime samples covered the master and Golden Valley. HTML and worker SHA-256 match at 255182fe4418acfa9bce3892ef5d23c173fed9d1ac208d1bedb81d0273ad7b65.

## Artwork and motion

- Source inventory in art/inventory.tsv. engine/artwork.mjs maps runtime inputs. Both different Fantasy Tapestry transition sheets are retained. Duplicate studies and previously tracked paintings are stored once. Moonlit paintings, day studies and the ornate transition guide inform light placement only.
- Run sh art/medieval/prepare.sh to regenerate the coastal strip and light atlas. The clothing, mill and smoke studies guide local painted masks and procedural plumes. The same heraldic frame covers both Kingdom views. Golden Valley is cropped inside its painted trim, so some peripheral detail is lost.
- engine/valley-motion.mjs covers sails, wheel, smoke, fabric, foliage and illuminated windows, tents and river. The Homestead stays abandoned. engine/horses.mjs shares scheduled visits between the two views. Inspect changes into paired or stationary poses, hoof contact, foreground cover, illuminated fixtures and corner seams. The painted heron remains fixed. See BACKLOG.md.

## Golden Valley foreground and motion correction

The original Golden Valley PNG remains intact. The runtime feathers Meadow-repair.png, a generated restoration from a 480 × 480 crop at (0,422), over the deer and fox only. Two unmounted flag overlays were removed. Water now follows the separate falls. Cached leaf masks cover the willows and overhead oak. The wheel uses the unoccluded upper rim and spoke texture with a stationary bearing and pier.

85 tests passed. Chromium opened the packaged Kingdom over local HTTP. Isolated frame differences confirmed motion in the foliage, falls and wheel with no changes in the sampled pier and ridge. Check the meadow blend, leaf edges, water speed and wheel at TV scale. The foreground correction build SHA-256 was 1f1bad8045675bc953c6396b31886f5e1d99deaeb27c2e14306530b179d88b56.

## Previous engineering verification

85 Node tests passed, including expanded registration and routing. Two builds produced byte-identical HTML and workers. HTML SHA-256 bf2e3a41b1a32c9ce26770f3eb78ed512492f6f2faad944663679f34a3c44122. Chromium source smoke covered eight views with representative daylight and midnight samples. A local upgrade from the previous worker verified packaged navigation, offline reload, seed continuity, nondecreasing age and retained border preference. Close all old tabs and allow activation before reopening. Immediate reopening can serve the previous version. TV, long-duration and target performance acceptance are pending.

# Night World TV candidate · 2026-12-14

Owner authorized publication of the verified build based on afc0ebc on 2026-12-14. Read AGENTS.md, README.md and [TV instructions](engine/TV.md). [Night World](engine/NIGHT.md) retains baseline measurements. Those earlier captures, counts and timing results predate this candidate.

## Current build

- index.html SHA-256 `65c2d804b613eae5c1d79957f4c5af37e2714f2f6f470ac02a5803ef167b7329`. The matching sw.js must travel with any hosted build. Rebuild with `python3 engine/build.py .`. Preserve both files and the source revisions as a unit. No change to the v1 save contract or persistent history.
- Owner package in the cloud's shared downloads under Everloom/Everloom-TV-65c2d804.zip. Everloom-TV.html is byte-identical to the root application. Night-Review.html uses the same painter without production startup, storage or the director. Regenerate using `python3 engine/night_review.py index.html /tmp/tv/Night-Review.html`. The separate study opens in moonlight. Never substitute the study for the application.
- engine/moonlight.mjs retains the approved paintings, adaptive hem, geography, masks and animation. Night terrain and vegetation keep more original color and detail. The new local light treatment follows ridges, roots, roofs and water. No renderer replacement or resolution change.
- engine/night.mjs exposes visible phase and night intensity. Owl, fox, pond and meadow logic screens existing ecological opportunities. Fireflies also depend on visible darkness. No ecological time acceleration. The revised #glance in engine/environment_review.py restores the actual owl and frog overlap. Existing album and route approvals remain intact.
- Diagnostics are off at launch. D starts or toggles the overlay. Recording continues while hidden. E exports JSON. Shift+D discards the log. No world or save content is exported by diagnostics. See engine/diagnostics.mjs, engine/main.mjs, engine/build.py and engine/TV.md.

## Validation and next steps

All 84 Node tests passed, preserving the 80-test baseline and adding four tests for light eligibility, measured intervals and bounded diagnostics. All eight browser suites passed on Chromium 156, including environment, succession, all 14 tapestry layer checks and audio. The owner ZIP passed integrity and byte checks.

All 12 directed routes, exact arrivals and interruption continuity passed. Hosted Chromium checks passed shared history, controls, offline reload, 12-day absence, export, backup recovery, worker mismatch rejection and replacement, and newer-save protection. The standalone check passed with external requests blocked. A real diagnostics download covered 101 frames including Tapestry → Coast with the overlay hidden. The 28-day seed-1 audit found 0 of 57 owl and 8 of 204 fox visits starting in full daylight. The three one-year model replays passed. Separate day, dusk, night and event captures were taken at 1920 × 1080. See engine/TV.md for crop measurements and repeatable checks.

Owner acceptance remains open for shadow detail, silver light balance, reflection motion, wildlife visibility, adaptive border and dusk/dawn on the 85-inch television. Collect target-PC JSON across settled scenes, normal and redirected trips, a full lighting cycle and longer sessions. Do not infer target-PC performance from cloud timings. Eight-hour and 24-hour release soaks remain open. Keep unrelated work in BACKLOG.md. Do not expand geography or publish without explicit direction.
