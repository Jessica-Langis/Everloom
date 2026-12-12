# Homestead wind review · 2026-12-12

The former draw in study/paint.js translated to y=455 and applied one horizontal shear to the entire 812-unit verge. A pixel at y=350 moved by 105 times the breeze coefficient, even on soil. Clipping at y=295 only hid the upper edge. The moving foreground covered parts of the hare and made fixed terrain appear to swim. The yard itself was drawn at a fixed transform. Water has a separate clipped pass.

The verge now draws at its original still position, after the hare. Leave its ferns, soil and intertwined stems together until individual cutouts exist. Only transparent meadow groups and a sheltered tuft move. A local linear bend keeps the sprite baseline fixed and increases displacement with height. The maximum is 3% of height (1.92 scene units on the tallest group). Companion plants sample the front at their own positions with distinct timing and reduced amplitude. The central group and wall tuft receive 22% and 18% exposure. Shadows remain fixed. This is group motion, not individual leaf articulation. No new assets, render targets or pixel processing in the runtime. Set scene.plantMotion to zero to suppress the localized effect independently of water, weather and wildlife.

## Checks

Run python3 engine/wind_test.py from the root. The test uses the actual packaged drawing functions, bypassing startup and storage. It holds the hare pose, light, pool, insects, weather and camera identical within each pair. It compares wind off/on at depths 0, 0.75, 1, 1.5 (maximum 1.88× Coast transform), 1.9 and 2 (closest Homestead). It repeats depth 2 at four other times. The 1920 × 1080 canvas is also sampled at 1280 × 720. Before downsampling, the test marks every nonzero alpha pixel of the combined still and moving sprite silhouettes to prevent rounding away faint edge coverage. No bounding-box exclusions. All 20 comparisons had zero changed pixels outside coverage. The separate study motion check found zero changed pixels in the foreground ground sample and confirmed partial hare occlusion. Time-varying light and water can still change pixel colors in ordinary playback.

Headless Chromium 156.0.8078.79, 1080p, 20 warmup and 80 timed Homestead draws with a one-pixel readback per draw. In a paired run against 0b076db median went from 13.3 to 12.3 ms and p95 from 16.7 to 14.5 ms. These short samples include synchronization and host noise. No sustained frame-rate or target GPU claim. The separate almanac and standalone tests and 18 simulation tests passed.

## Variation assessment · recommendations only

1. Start with director.mjs and ecology.mjs. The director reconsiders after 12–19 seconds and a hare appears in every 44-second window. Log repeated routes and encounters first. Trial longer quiet holds and occasional skipped crossings, keeping event windows deterministic across absence. Let the animal finish a crossing without repeatedly steering back for the next one.
2. Light and wind already have different clocks, but the same cloud crosses every 38 seconds. Trial persistent clear intervals and variable cloud spacing before adding lighting effects. Keep cloud position shared with shadow sampling. Retain the existing hour-scale rain bands and dry intervals.
3. Let pool ripples decay between gusts, using local exposure and existing rain impacts. Preserve quiet reflections. Avoid extra activity on the land and keep any water change inside the pool mask.
4. Compare fixed-seed sessions by view dwell, consecutive route repeats, quiet time and repeated sightings. Prefer fewer predictable cues over more events. No timing or wildlife changes are part of the wind correction.

### Fern follow-up

The foliage stage now stays fixed. The other three stages still bend. The root fade and diffuse contact are prepared once when loading the renderer. Compare at seed zero, seasonal day offset 4, motion time 3 seconds and depth 2. The previous sharp horizontal shadow below the central patch is gone in the matched Chromium captures. Following the owner’s close-up clarification, the soft projected shade moves with the local breeze. Its root line stays fixed. The fern-only test requires changed pixels inside the union of the two shadow footprints and zero changes elsewhere. The general comparison includes localized shade in the allowed wind coverage.
