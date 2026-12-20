# Performance baseline and results

Written by 10F.4. **All numbers are headless Chromium 158.0.8127.88 with software canvas on 4 CPUs at 1920 x 1080. They are NOT television, GPU or device measurements.** Frame time is observe + draw + a forced raster flush (a 1x1 `getImageData`), so it includes software rasterisation that a GPU canvas would mostly hide. Use them to rank relative cost between scenes and to compare before and after under identical conditions, never as a claim about 60 FPS on hardware.

Tools (all in `engine/`, reusable, isolated test worlds only): `perf_probe.py` (frame-time table and startup), `perf_profile.py` (CPU profile), `perf_ops.py` (canvas operation census by pixels covered). Run: `python3 engine/perf_probe.py PACKAGE/index.html out.json 60`.

## Baseline (package 7400562, before any 10F.4B change; 60 frames after 15 warm-up)

| Scenario | median ms | p95 ms | max ms | JS draw ms | raster ms | heap MB |
|---|---|---|---|---|---|---|
| tapestry-prosperity | 22 | 25 | 28.4 | 1.9 | 19.7 | 287.45 |
| kingdom-reconstruction | 26.5 | 28.5 | 30.1 | 2.2 | 24 | 297.64 |
| tournament-prosperity | 22.3 | 24 | 25.2 | 2.1 | 19.8 | 307.44 |
| coast-rough | 33.1 | 36.6 | 37.5 | 1.7 | 31.3 | 319.03 |
| ancient-spring | 15.9 | 16.9 | 17.4 | 0.4 | 15.2 | 324.16 |
| sunken-sanctuary | 20.3 | 21.4 | 21.6 | 0.6 | 19.4 | 326.1 |
| kingdom-night | 37.7 | 41 | 41.2 | 2.4 | 35 | 217.93 |
| transition-coast-to-sanctuary | 57.2 | 60.8 | 61.6 | 31.5 | 25.5 | 222.79 |
| transition-grove-to-spring | 45.3 | 46.9 | 47.8 | 23.7 | 21.5 | 234.82 |

Startup in the same environment: decoding all paintings 1650.7 ms, building the renderer 255.7 ms. Reopening a save after a 400-day absence: first `progress` 0.1 ms and no owed history (civilization and architecture are paused while the app is closed, so there is nothing to catch up).

## Findings
1. JavaScript work per frame is small everywhere (observe 0.2-0.5 ms, draw 0.4-2.6 ms in steady views). Cost is raster: full-canvas compositing passes. In the night Kingdom two night washes (multiply and lighter) cover about 5.9 Mpx per frame, the cloud-shadow wash another 2.9 Mpx.
2. Transitions (coast to sanctuary, grove to spring) draw both endpoints plus a buffer copy, so cost is about twice a steady view by construction.
3. The new 10F.3B layers are cheap: isolating layers shows Tapestry clouds about +4.5 ms (software) and every other Tapestry layer under 0.5 ms; Coast layers together about +7 ms over its base. Ancient Spring (with the undersurface refraction slices) is the cheapest scene at 16 ms.
4. A first run of the profiler showed a 29 ms Kingdom cost that was the border painter: the probe had not set `scene.borders=false` as the application does. Fixed in the probe; borders are off in the product.
5. No frame over 33 ms occurs in steady scenes except coast-rough and night Kingdom, which sit just over 30 ms in software.

## Test categories and commands (10F.4E)

Run from `engine/`. Node 20+, no dependencies. Browser suites need Playwright
Chromium (`PATH` must expose a `chromium`).

| Category | Command | Notes |
|---|---|---|
| Fast regression (seconds) | `node --test core.test.mjs clock.test.mjs persistence.test.mjs continuity.test.mjs migration.test.mjs events.test.mjs village.test.mjs cloudshadow.test.mjs nightwatch.test.mjs` | run before every commit |
| Integration | `node --test *.test.mjs` except the two below | minutes |
| Slow integration | `node --test intelligence.test.mjs`, `node --test settlements.test.mjs` | settlements ≈ 400 s |
| Endurance | `node clock_endurance.mjs` | clocks over long spans, deterministic |
| Browser | `python3 browser_test.py PACKAGE_DIR`, `python3 environment_browser_test.py PACKAGE/index.html`, `python3 tapestry_test.py PACKAGE/index.html` | service worker, offline, saves, layers |
| Performance | `python3 perf_probe.py PACKAGE/index.html OUT.json` (also `perf_profile.py`, `perf_ops.py`) | headless software canvas; not TV numbers |

Service-worker note (10F.4D): `browser_test.py` previously failed
intermittently at the `data-revision` assertion. Cause: a waiting worker
activates only after the old tab is retired, which Chromium does
asynchronously; opening the app too early is correctly served by the old
worker. The test now waits for activation (observed from an out-of-scope page)
instead of sleeping. One further unexplained failure occurred in a later run
(1 of 7) and could not be reproduced under a bounded budget; cause unknown.

Tapestry weather note: the `weather` key compared a fully lit scene with the
unlit painting and counted the former frame area as forbidden. Both premises
are obsolete (day-cycle lighting; borderless interface), so the fixture now
compares rain against the same instant without rain and skips the border
check for weather only.
