# Night World review · 14 December 2026

**Current TV build** — See [owner testing and diagnostics](TV.md). The measurements below describe the preceding stabilization baseline. The review commands and controls still apply.

Run from the repository root. Use a disposable directory outside the hosted site.

```sh
python3 engine/night_review.py index.html /tmp/night/index.html
python3 engine/night_review_test.py /tmp/night/index.html /tmp/frames
node --test engine/*.test.mjs art/*/*.test.mjs
python3 -B engine/coast_pacing.py --all-views --rounds 1 --hold 5
```

The study replaces startup, never opens a world and uses seed 1. Pause before selecting a bookmark for exact comparisons. Switch destinations to keep the same moment. Dragging pauses and seeks within cycle 51, even after a rare event in another cycle. Play resumes real elapsed time. M or a tap hides controls. The clock reads lighting time. The capture test visits ten stops in each scene, three Coast events and a Grove owl. Its PNGs are 1920 × 1080. Inspect at the intended seating distance on the 85-inch television.

## Baseline time and continuity

Scene seconds equal age in seconds plus seed modulo 997. Cycle 51 starts at scene second 720000. At ten real minutes per lighting hour the sky moves from 08:00 through noon, 17:15, 18:00, 19:12, midnight, 02:00, 04:50 and 06:00 to 08:00. Moonlight opens at 02:00. The production seed offset can move the initial lighting forward by up to 99.6 lighting minutes. The study subtracts its one-second offset exactly once.

Weather, history, growth, the 28-day seasonal and lunar cycles and animal planning retain world seconds. Environmental brightness, mist, temperature, pollinators and departure windows use the 24-hour ecological clock. Fireflies combine lighting and local warmth. Aurora, meteor shower and sea glow opportunities are drawn per light cycle. Their visibility also depends on local conditions. The director samples the actual plans and sky. The painter lights wildlife and scenery together before travel compositing.

For seed 1, inspect the first visible action in each duskOwl and gateFox plan over 28 days, rounding its start to milliseconds. Of 170 owl visits, 71 started with shade equal to zero and 40 with night equal to one. Of 258 fox visits the counts were 51 and 105. The remainder fell in intermediate light. The two clocks allow nocturnal species in visual daylight. Retiming would change repeatable encounters and interactions with other residents. The subsequent owner direction keeps the clocks and gates light-sensitive activity using the visible sky. The environment study's dusk labels refer to ecological time.

## Visual review

Compared the existing Night World, Timekeeper, Moonlit and Daylong sheets in art/grove against sampled browser frames. The master keeps a continuous botanical hem and inner piping. The earlier blue hem and phase emblem have been superseded by the emerald treatment. Coast retains a bright water path, Homestead silhouettes the roof and highlights insects, and Grove uses canopy light and a pool reflection. The current midnight washes look more uniformly blue than the references. Check shadow detail at the gate, hillside, owl root and foreground fern, plus the brightness of the disc, shafts and mist bands. The references have more separated highlights and local green and warm accents. No palette adjustment or artwork replacement was made.

These are sampled comparisons, not a continuous four-hour viewing or owner approval. Review motion through dusk and dawn and the legibility of the border at television scale before changing the grade.

## Replay and endurance

Run `node engine/clock_endurance.mjs` for the departure audit above and a one-year replay per seed (0, 1 and 4294967295). The check varies the light phase across six checkpoints per day, simulates a damaged primary every seventeenth checkpoint, checks rollback resistance and compares recovered worlds to a single advance. It also reobserves after seeking away every thirtieth checkpoint. All 6,570 checkpoints and 384 injected recoveries passed. This exercises the world model in memory. Browser storage, memory growth and frame delivery require separate real-time tests.

Run each browser suite alone on the target PC. Use `python3 engine/endurance_test.py --seconds 28800` and then `--seconds 86400` with separate logs and the watchdog procedure in [engine notes](README.md). Record hardware, browser, digest, post-warmup heap, stalls, cache, transitions, checkpoint progression and offline restoration. Recheck the same release files on the 85-inch display.

## Browser validation

Chromium 156.0.8078.79 on the two-CPU cloud allocation. Base afc0ebc, rebuilt HTML SHA-256 `a08816e07a14ff03761639fc2683271efe2b8990a8aa85dc40d8c8b9aebb4eeb`. The installed worker digest matches the rebuilt HTML. The baseline build reproduced both original files byte for byte.

- 80 Node tests passed, including a one-second sweep of shade, amber and night intensity through the complete cycle and wrap. All five protected Grove image checksums verified. Review generated 44 native PNGs and passed time seek and empty IndexedDB checks.
- All twelve directed pairs passed endpoint, corner, exact arrival and interruption checks. The aligned fade now omits the invisible wide view and buffer copy, including on outward travel. At a uniform 60 Hz this removes 28 wide paints per 2.4 s aligned trip and 36 per 3.1 s trip. These are calculated render counts.
- Hosted checks passed shared-tab history, manual and automatic modes, offline reload, twelve days of absence, export, corrupted primary recovery, rejection of a mismatched worker, activation of a complete replacement and future-save protection. A concurrent baseline run timed out reaching Grove. Loaded runs are unsuitable for estimating frame rates.

### Short pacing samples

One round per build, 1920 × 1080, five-second holds. The first second and changes of phase are separate bins. Each browser used a fresh world. Values are median / p95 frame interval in milliseconds. Use the packaged app with the all-views command above. The baseline and rebuilt runs below were separate from other heavy suites. A third run under simultaneous build/test load was excluded.

| Phase | Baseline | Rebuilt | Rebuilt samples |
|---|---:|---:|---:|
| Tapestry | 83.3 / 133.3 | 116.7 / 166.7 | 43 |
| Coast | 83.3 / 216.7 | 100.1 / 249.9 | 35 |
| Homestead | 83.4 / 150.0 | 83.3 / 133.3 | 56 |
| Grove | 100.0 / 166.7 | 50.1 / 116.7 | 69 |
| Tapestry → Coast | 150.1 / 199.9 | 200.1 / 450.0 | 28 |
| Coast → Homestead | 216.6 / 366.6 | 216.6 / 350.0 | 29 |
| Homestead → Grove | 300.0 / 633.3 | 116.7 / 233.3 | 29 |
| Grove → Tapestry | 216.6 / 300.0 | 183.4 / 350.0 | 28 |

All phases exceeded the proposed 33.3 ms p95. The largest observed rebuilt interval was 866.6 ms on Tapestry → Coast. Even unaffected phases varied greatly. No reliable wall-time improvement or regression can be inferred. Profile at fixed seed and weather on the target PC over ten minutes, including rare events. Preserve resolution, facing, movement and painter quality.

### Wildlife observations

Native-pixel crop sequences on the rebuilt package used seed 1. Values here are **age seconds**. Environment review bookmarks include lead-in time.

| Site and subject | Samples | Observation |
|---|---|---|
| Grove owl | 672913.95, 672914.3, 672915, 672920 | Wings brake above the root. Feet remain on the same root during the sampled hold. Plumage is difficult to separate from foliage. |
| Grove squirrel | 1375721–24 | Nose and paws lower toward the root then rise. Fine paw slip remains a motion check. |
| Grove frog | 482.1, 482.55, 482.85, 483.2 | Bank contact, extension, splash and trailing ring follow in order. |
| Homestead fox | 38143.6, 38145, 38146.6, 38149 | Rails and brace stay in front. Dark coat and gate obscure foot contact. |
| Homestead chickadee | 259556.2, 259556.8, 259557.1, 259558 | The cavity lining remains in front as the bird emerges. |
| Homestead deer | 511230–33 | Hooves cross the yard under the same blue cast. Bright insects compete with the silhouette. |
| Tapestry herd | 6344, 6348, 6352, 6356 | Small profiles progress in staggered formation. Leg detail needs the target display. |

The Node suite also checks turn joints, shelter timing, owl footing, gate clearance, reed contacts, wing folding, submerged feet and nesting. These checks and sampled poses cannot rule out sliding between frames. Keep the discrete gait, gate, acorn transfer, fawn spacing and night contrast on the motion review list.

### Endurance and regressions

| Browser smoke | Duration | Heap range in decimal MB | Longest observed frame gap | Recovery |
|---|---:|---:|---:|---|
| Original package, concurrent CPU load | 180.6 s | 23.8–26.8 | 3203.6 ms | Offline pass |
| Rebuilt package, isolated | 92.6 s | 23.6–26.8 | 1048.9 ms | Offline pass |

Both saw Tapestry, Coast, Homestead and transitions, maintained one cache and advanced the same seed. Grove was covered separately by directed navigation. The smoke checks use a five-second stall guard. Neither run establishes sustained performance, long-term heap stability or TV readiness.

Environment and succession browser regressions passed, including return after seeking. Grooming cadence and all 14 isolated tapestry cases passed with zero changed border or rigid pixels in the layer checks. The adaptive night hem is assessed separately. Standalone playback with external requests blocked passed manual departure, arrival and a 21-second hold. The first audio run lost access to the hidden button on the third click. The harness now presses M before each click, leaving the production auto-hide timer unchanged. The rerun passed silent startup, measurable sound, suspend, resume and silent reload.


## Emerald thread lighting

The shared frame painter retains each original mask. The threadPalette settings in moonlight.mjs control forest dye, emerald shadows, sage and olive thread, and silver and gold reflection strength. The existing shade curve controls dye and attenuation. Moonlight and amber light modulate raised details. Daylight bypasses the tint. Only the frame receives this treatment, and the moon and stars remain in the sky.
