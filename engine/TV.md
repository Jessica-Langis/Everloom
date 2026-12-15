# Forgotten Kingdom TV candidate

For Kingdom life, check hoof contact during pauses and paired travel on 6 and 7. Watch for fixed tent rods, flower roots and mill hubs. Check the rail bird landing and butterfly scale in daylight, then compare smoke drift and pools of lantern light as dusk settles. In automatic mode, watch whether the director arrives before a visit ends.

Open the new standalone index.html in a browser for a separate test or serve the HTML and matching worker together. Press M for controls, A to resume observation and D for diagnostics. Check 1 → 5 → 8 for the west, east and whole panorama. Compare 6 and 7 during the same horse visit, and inspect the meadow rail, mills, smoke, lanterns and castle reflections. Toggle Borders at each level. Review the original destinations on 1–4. The previous release notes below describe older review files.

# Night World • owner TV check

Owner-authorized Pages build dated 2026-12-14, based on the stabilization checkpoint over afc0ebc. The packaged application and the study render at 1920 × 1080. Use the target PC, normal TV picture mode and usual seating distance. Record browser, graphics hardware, display refresh rate, picture mode and any browser scaling with observations.

## Two ways to test

1. Open **Night-Review.html** for immediate visual comparisons. This isolated study opens at moonlight, seed 1, without loading or saving a world. Pause to hold an exact moment, switch scenes, then compare sunset, blue hour, midnight, moonlight and predawn. Use Play to check moving reflections, leaf detail and firefly pulses. Choose Owl or a Coast event for a close timing check. M toggles the study controls. The slider returns to cycle 51. Study changes never seek the living world.
2. Open **Everloom-TV.html** for ordinary observation and diagnostics. Press M for controls, choose Full screen, then Escape to hide controls if needed. Keys 1–4 visit Tapestry, Coast, Homestead and Grove. A returns to autonomous observation. Hosted and local-file storage can differ. Keep the existing hosted world in place. The portable file is a separate test, and its storage depends on browser support. For a hosted test use the matching index.html and sw.js together on an isolated local origin. No migration or clearing of saves is needed.

## Performance on the actual PC

Recording is off at launch. In the living application press **D** to start capture and show the panel. Press **D** again to hide the panel while recording continues. **E** saves JSON locally during capture, even with the panel hidden. Export before closing the page. **Shift+D** stops and clears the in-memory log. There is no automatic upload. The Night Review study bypasses production startup, so use the living application for diagnostics.

For a representative run, hide the panel after starting, hold each view for at least a minute, then repeat 1 → 2 → 3 → 4 → 1 several times. Include a direct 1 → 3 move and redirect a trip midway. Allow another ten minutes of automatic viewing. Export before and after a longer unattended session covering dusk, night and dawn. Keep the tab in front. Include approximate elapsed times for any visible judder, direction of travel and other applications running.

- FPS measures actual animation callbacks per second of sampled visible time. It cannot detect frames dropped later by the compositor or TV. Intervals use animation timestamps. The first frame after a visibility change starts a fresh interval.
- Median, P95 and P99 are nearest-rank values in milliseconds. The panel refreshes about once per second over up to 120 recent samples in the current window. Exported windows contain overall FPS, intervals, per-scene and per-trip timings, stalls and optional JS heap bytes. Phase changes contribute to overall intervals only. A single frame has a draw cost but no same-phase interval.
- Draw timings measure synchronous execution of the complete scene or transition painter, including lighting. They exclude observation, audio, display latency and deferred GPU work. Interrupted trips are identified separately. A stall is an interval over 100 ms. The log retains a total and the most recent 500 occurrences. A stall can have causes outside the measured draw.
- A window closes at 60 seconds or 18,000 frames. Export includes up to 1,440 completed windows plus the current one. Heap readings are browser estimates, not process or GPU memory. Unsupported values are null. The export contains browser, resolution, time and measurements, with no world seed or save payload.

## Art and timing

The painting, water masks and woven hem are unchanged. The night pass retains more of the paint's green and warm midtones. Silver light follows surveyed slopes, roofs, exposed roots and banks. The source brightness controls highlights, preserving shadow gaps and painted texture. Mist, canopy shafts and luminous water crests share the existing weather, moon and wave motion. Review the balance of the Coast grass against the sea, roof against gate, Grove shafts against the pool, and the uninterrupted emerald hem against the sky and grass. Check foliage edges and the legibility of moving animals in deep shade. TV acceptance is open.

Matched seed-1 Moonlight JPEG captures at scene second 730800, crop x 80–1839, y 450–979, same 1080p canvas. Values are mean 8-bit luma and blue as a share of the summed RGB channels. They quantify the direction of change only.

| Scene | Mean luma before → after | Blue share before → after |
|---|---:|---:|
| Tapestry | 38.2 → 54.4 | 51.5% → 42.3% |
| Coast | 29.6 → 44.7 | 51.1% → 41.1% |
| Homestead | 31.9 → 46.4 | 50.5% → 40.1% |
| Grove | 36.5 → 51.0 | 50.1% → 40.9% |

Light is an additional eligibility check. The existing ecological day, seasonal and lunar cycles, growth, history, weather, departure blocks and animation speeds remain intact. Visible night intensity is shared with the painter. Owls need at least 0.35 throughout a potential 39-second visit. The seeded planner screens start and end before departure, avoiding mid-flight removal. Firefly brightness fades with darkness, temperature and rain. Butterfly and dragonfly departures avoid night. Meadow pollinators fade as darkness rises. Foxes retain 22% of otherwise eligible opportunities outside the twilight and night window via an independent deterministic draw. A retained fox follows the original path. Rabbit reactions and the director see the filtered plans.

Seed 1 over 28 days produced 57 owl visits, none in daylight, down from 170 visits with 71 in full daylight. Forty still began at full night intensity. Of 204 fox visits, 8 began in full daylight, down from 51 of 258. The new #glance environment bookmark is age 558254 seconds. The lower visit counts are a consequence of preserving the original opportunities and screening them against visible light.

## Reproduce

Run from the repository root. Use the installed Chromium, Python Playwright and FFmpeg with WebP support. Keep browser suites separate for timing.

```sh
python3 engine/build.py /tmp/everloom-tv/site
python3 engine/night_review.py /tmp/everloom-tv/site/index.html /tmp/everloom-tv/Night-Review.html
node --test engine/*.test.mjs art/*/*.test.mjs
node engine/clock_endurance.mjs
python3 engine/diagnostics_test.py
python3 engine/navigation_test.py index.html
python3 engine/browser_test.py /tmp/everloom-tv/site
python3 engine/standalone_test.py index.html
```

The diagnostics test exercises the root package. The hosted suite copies the package into a temporary directory before testing worker replacement and recovery. The stabilization report in NIGHT.md contains the previous pacing and endurance measurements. New target-PC diagnostics are required before performance changes.
