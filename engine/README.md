# Everloom · Living environments

The woven coast opens first. The observer can linger when little changes. Tap the painting or press **M** for controls. Select a view, press **1–8** or use **← / →** to take over. **Home** returns to the tapestry. **4** selects Ancient Grove. **5** pans east from the western tapestry. **6** visits Forgotten Kingdom and **7** visits Castle & Tournament Grounds. **8** or **End** fits the whole panorama with its hem against the painting and soft edge colors outside. The public build retires decorative frames. **Observe** or **A** resumes autonomous viewing. **Escape** hides the controls. The world keeps moving in manual mode.

[Shared climate and living environment review](ENVIRONMENT.md) covers the current additions to the browser slice.

[Night World review](NIGHT.md) covers the four-hour lighting cycle, save-free bookmarks, capture checks and ecological timing.

For the current candidate see [TV test procedure and JSON diagnostics](TV.md).

## Run and package

The build uses Python with Pillow (verified with 12.3.0) to check embedded artwork. See [active artwork and packaging decisions](../ART_RELEASE.md).

From the repository root, serve the source for development with `python3 -m http.server 3030 --bind 127.0.0.1` and visit the /engine/ path. For the portable version and hosted offline behavior, use Python 3 and FFmpeg with libwebp. Build to a dedicated output directory. Both output files are replaced on a rebuild.

```sh
python3 engine/build.py /tmp/everloom/site
python3 -m http.server 3031 --bind 127.0.0.1 --directory /tmp/everloom
```

Visit /site/ for the built version. Serve both files together on localhost or HTTPS. Before disconnecting, confirm the service worker is active in browser developer tools. The worker checks the whole HTML against its SHA-256 before caching. A failed installation leaves the prior worker in place. Close old tabs before reopening to use a waiting update. Cache names include the scope and digest. Only navigation to the directory and its index is intercepted. No deployment is required for local testing.

For a portable copy, rename the built index.html to Everloom.html. Art, code and styles are inside it. A hosted origin is preferable for durable saves. Browsers handle storage on local files differently. If storage fails, the controls indicate **Session only**. A portable file and a hosted site need not share a world.

## Behavior and boundaries

- A random 32-bit seed and elapsed milliseconds define one independent world per browser origin and profile. An IndexedDB read/write transaction advances the latest record at launch, on visibility changes and every 30 seconds while visible. Other tabs serialize through the same store. The study's preview switches stay separate.
- The stored high-water mark prevents a backward system clock from replaying elapsed time. Time resumes when the clock catches up. A large forward change counts as elapsed time. No historical frame loop is required. Provisional study timing places extra ivy at 24–47 hours and roof loss at 7–10 days. Both changes persist. The [succession study](ENVIRONMENT.md#persistent-environmental-evolution) continues those changes and reconstructs shorter-lived traces in the Homestead and Grove.
- The [Director](../DIRECTOR.md) remembers visits during the session, anticipates wildlife at arrival and may linger through a brief encounter. Camera input cannot write the world. All packaged images load before observation begins. This small fixed set avoids loading during dissolves. Larger territories will need bounded streaming.
- Save a copy exports JSON locally. Recovery automatically uses the previous valid checkpoint if the current one is damaged. Two invalid records or a newer current schema trigger temporary playback without replacing those records. Export import, older schema migrations, advanced ecology and endurance profiling remain open. Clearing browser data can remove both checkpoints.
- Preserve the approved paintings and renderer comparisons at c98c2ce. The hosted build encodes WebP at quality 77. The study still uses the original PNGs for regression checks.

## Verification

Use Node 24, Python 3.12, Playwright 1.62.0 and system Chromium. The browser test serves a disposable copy in a new profile. Its clock change and deliberately invalid update never touch user saves.

```sh
node --test engine/*.test.mjs art/*/*.test.mjs
python3 engine/navigation_test.py /tmp/everloom/site/index.html
python3 engine/environment_browser_test.py /tmp/everloom/site/index.html
python3 engine/succession_browser_test.py /tmp/everloom/site/index.html
python3 engine/browser_test.py /tmp/everloom/site
python3 engine/standalone_test.py /tmp/everloom/site/index.html
```

The standalone test supplies only the HTML over an intercepted HTTP request. It does not emulate a local-file storage policy. No performance acceptance for the engine is inferred from earlier prototype timings.

### Run record · 2026-12-12

All five Node tests passed. Chromium passed multi-tab identity, navigation, offline reload with a simulated twelve-day absence, export, backup recovery, refusal of a mismatched install, valid update activation, world retention and future-version protection. The separate compact-page test observed automatic travel and a manual hold beyond normal dwell. The existing study quick checks, motion and weather checks and three-view gallery test also passed. No release deployment or target-device benchmark was run.

## Coastal rhythms · Phase 4

Tap the painting or press **M** and choose **Sound off** to enable the soundscape. It starts muted on every load. Web Audio filters three independent stereo noise sources into distant surf, wind and high foliage rustle. The mix follows the view and the same gust that moves the foreground. Muting or hiding the tab fades and suspends the context. There are no recordings, microphone permissions, uploads or network audio requests.

In the Homestead, watch the right-hand canopy and pool. Wind can release a leaf. One ripple follows its landing. These marks are a small procedural study. The earlier 44-second crossing study has been superseded by the wildlife planner. See [Field observations](FIELD.md) for current movement, sampling and review instructions. The original study and gallery keep their reference loop.

Run the audio check on the packaged HTML with `python3 engine/sound_test.py /tmp/everloom/site/index.html`. It instruments the audio graph in Chromium to verify silent start, measurable output, suspension, resume and silent reload. Listening quality on real speakers remains a subjective review.

All ten Node checks passed in this iteration. Chromium also passed the offline update and recovery suite, standalone observation and manual hold, audio graph checks, and the original quick study, motion and weather checks. This run did not benchmark frame pacing.

## Passing Showers · Phase 4

A seeded hourly pattern shifts the likelihood, intensity and duration of showers. Each four-minute window can contain a 52–104 second shower or remain clear. Rain builds for 15 seconds and fades over 20. The ground and pool retain traces for up to 130 more seconds. These accelerated timings are provisional. The two most recent windows determine the immediate shower and dampness, even after an extended absence.

The tapestry uses changes in atmospheric light. Closer views resolve wind-driven drops. In the yard, watch the pool for overlapping rings. Rain affects perceived safety and the chance of leaving cover. A bound already underway keeps its timing. Sound remains off until enabled. A fourth noise band follows the rain and lingers quietly near the wet pool.

Run `python3 engine/shower_preview.py /tmp/Passing-Showers.mp4` for a silent 26-second review clip. It samples seed zero at world seconds 99–125 and moves from the regional view into the yard. The clip uses the original PNGs and a scripted camera. It neither opens the live database nor forces weather in the running world.

All 14 Node checks passed, including a full simulated day and 1,440 window boundaries. Packaged Chromium tests passed for manual and autonomous viewing, audio activation and muting, offline reload, shared identity, recovery and updates. No new target-device performance measurements were taken.

## Changing Seasons · Homestead meadow study

Select **Homestead** to see the new seasonal patches near the front of the clearing. Each 28-day cycle uses elapsed time, with a seeded offset of up to six days. Three clumps reach the same stage at slightly different times. Flower and seed-head abundance vary between years. Dormant stems give way to new foliage around the same roots. The annual cycle is independent of permanent roof loss and ivy growth.

Small insect marks travel between flower heads. Wind and rain reduce their visibility. A nearby hare sends them higher. These are provisional pollinator behaviors. The distant scenes, trees, climate and existing foreground plate do not yet have seasonal variants.

The transparent four-stage plant atlas in meadow.png was generated with OpenAI image generation on 2026-12-12. The renderer caches individual plants and shadows. Source paintings from the approved gallery are unchanged. No new save fields are needed.

### Preview a year without altering history

Build the separate almanac from the repository root. It has its own entry point and never opens the live database.

```sh
python3 engine/build.py /tmp/everloom --almanac
python3 engine/almanac_test.py /tmp/everloom/almanac.html
```

The preview takes 40 seconds per year. Choose Spring, Summer, Autumn or Winter or drag the day slider to hold a particular stage. **Play year** resumes it. The preview starts at a dry interval and follows continuous time in world zero for the ordinary animation clock so that plant changes are easy to compare. It keeps the underlying yard fixed. Only the season advances on the accelerated clock.

All 17 Node tests passed, including 8,064 hourly samples and 500 annual boundaries. Packaged Chromium tests passed for the almanac with storage disabled, autonomous and manual observation, sound controls, offline reload, recovery and safe updates. The update test now reopens the previous cache offline before staging a valid update, preventing an automatic update request from competing with the explicit check. No fresh performance benchmark was run.

### Coast through the year

The almanac opens on the Coast. Select a season, then use **Visit Homestead** and **Visit Coast** to switch without advancing the held date. The live renderer reads the same seasonal phase from the first verge patch. No new history fields are stored.

The three WebP plates in this directory are ImageGen edits of gallery/fold.png made for this study, encoded at quality 82 with ImageMagick. The build embeds them directly. woodland.mjs uses the original summer painting and applies a soft mask to the other seasons. The renderer allocates three scratch canvases on first use and reuses the composition until the nearest hundredth of a day changes. Seasonal blends may show doubled fine twigs. These are regional studies, with no individual branch simulation. The almanac test holds motion fixed to sample the sea, mill, roof, canopy and grasses across seasons.

### Comparing reclamation across views

In the almanac, choose Homestead and select Arrival, New growth or Roof damage. The last stage retains the vegetation. Switch to Coast or Tapestry to see the corresponding marks. Conditions sample the existing seed-zero world at 0, 1 and 7 elapsed days. Each selection holds the current season while ordinary motion continues. Playing the year keeps the selected condition. These comparisons use no saved history.

The Chromium test freezes motion and checks that all three conditions produce distinct canvas hashes at each depth and that returning to Arrival restores the initial frame.

### Unattended browser checks

Run `python3 engine/endurance_test.py` from the repository root for a 70-second smoke test. For the longer runs use `--seconds 28800` and `--seconds 86400` and redirect stdout to separate logs outside the repository. The script serves only the committed build files from a temporary folder at /Everloom/ and uses a fresh Chromium context at 1920 × 1080. It leaves the director in control, watches view changes, checks that saved age advances with a stable seed, checks cache names and reloads offline at the end. No user data is needed.

The 20-second transition, 5-second frame heartbeat and 50-second save checks are conservative test alarms. Review heap samples after warmup for trends. Chromium may bucket these estimates and they omit GPU memory. Check visual integrity, GPU resources and responsiveness separately on the release PC. A short pass cannot establish endurance.

On 2026-12-12, build 0b076db (HTML SHA-256 dcf02a7495ca5686f425d650eb4d4b392be3db9fb0e950ec5b4075eefcf2b008) passed 70.8 seconds locally in headless Chromium 156.0.8078.79. All three views appeared and saves advanced to 30,015 and 60,037 ms. The service worker restored the same world offline. GPU details were not collected.

## Coast pacing investigation · ff70856

Run `python3 -B engine/coast_pacing.py` against the root build. Each round uses the keyboard to travel Tapestry → Coast → Homestead → Coast → Tapestry. The default holds Coast twice for ten seconds each. Boundary samples straddle a view change. The first second after arrival is separate from the remaining hold. The probe measures animation callback intervals, including browser scheduling. It does not measure GPU presentation or isolate draw cost.

Headless Chromium 156.0.8078.79 at 1920 × 1080 gave these results in milliseconds. The separate fixed-depth pacing test gave Coast median 33.2, p95 33.4 and maximum 50.1.

| Phase | Round | Frames | Median | p95 | Max | Above 100 ms |
|---|---:|---:|---:|---:|---:|---:|
| Transition | 1 | 145 | 66.7 | 83.4 | 400 | 4 |
| Transition | 2 | 148 | 66.7 | 100 | 166.7 | 3 |
| Coast after first second | 1 | 542 | 33.3 | 50 | 116.7 | 3 |
| Coast after first second | 2 | 554 | 33.3 | 50 | 66.7 | 0 |

Both arrival samples peaked at 50 ms. Transitions repeatedly missed the pacing target. Normal trips paint both endpoints and composite a buffer in navigation.mjs. That extra work is a profiling candidate. The supplied handoff identifies the historical 166.6 ms interval as a fixed-view sample, ruling out a navigation transition for that event. The underlying cause remains unknown. Slow settled frames appear intermittent. Repeat on the target PC with `--rounds 20 --hold 15` and capture a browser trace before changing rendering. Keep the tab foregrounded and avoid competing workloads.

For the 8-hour and 24-hour runs above, log each session separately. Run with an external watchdog such as `timeout 9h python3 engine/endurance_test.py --seconds 28800 > /tmp/everloom-8h.log` and use 25h and 86400 for the second run. Require zero exit and final offline recovery. The cumulative maxGapMs records the longest gap between canvas view writes even if rendering recovers between polls. Compare hourly heap lows after warmup alongside browser process and GPU memory. Investigate sustained growth and inspect transitions visually before release.

## Wildlife review and isolated sheet playback

The Homestead hare has registered field poses and timed grooming. The Coast heron has foot placement and weight transfer. Keep both intact. Grove tit and squirrel behavior uses a limited set of poses, including distance-driven running for the squirrel. The distant deer and butterfly each retain a single pose. The [Grove wildlife notes](../art/grove/README.md) cover frog jumps, independent dragonfly wing strokes and the dusk owl. The owl contributes to the existing Grove interest score when a visit will outlast the dissolve. Preserve the approved Grove staging.

The Homestead doe uses the separate owner-supplied sheet in [art/doe](../art/doe/README.md). Its world-time visits do not change the Grove deer, the director or the save format.

Test the standalone wildlife-clip.mjs with `node --test engine/wildlife-clip.test.mjs`. Each frame supplies [cropX, cropY, width, height, anchorX, anchorY, durationMs]. Anchors are absolute sheet coordinates, following visitors.mjs. Pass a decoded image and frame list once. Call draw with context, excursion elapsed seconds multiplied by 1000, ground X and Y, and uniform scale. The caller owns paths, cover and timing. Playback ends at the final boundary without looping. The packaging list includes the clip, the doe modules and the packed atlas. Review the new placement at native resolution before artistic sign-off.

Settings → Observe selects Contemplative (default), Balanced, Curious, Naturalist or Historian for automatic viewing. The choice stays on this device. Selecting a style leaves manual navigation in place until you resume Observe.
