# Everloom · Phase 4 browser slice

The woven coast opens first. Give the observer about 20 seconds to choose its next view. Tap the painting or press **M** for controls. Select a view or use **← / →** to take over. **Home** returns to the tapestry. **Observe** or **A** resumes autonomous viewing. **Escape** hides the controls. The world keeps moving in manual mode.

## Run and package

From the repository root, serve the source for development with `python3 -m http.server 3030 --bind 127.0.0.1` and visit the /engine/ path. For the portable version and hosted offline behavior, use Python 3 and FFmpeg with libwebp. Build to a dedicated output directory. Both output files are replaced on a rebuild.

```sh
python3 engine/build.py /tmp/everloom/site
python3 -m http.server 3031 --bind 127.0.0.1 --directory /tmp/everloom
```

Visit /site/ for the built version. Serve both files together on localhost or HTTPS. Wait for **Offline copy ready** before disconnecting. The worker checks the whole HTML against its SHA-256 before caching. A failed installation leaves the prior worker in place. Close old tabs before reopening to use a waiting update. Cache names include the scope and digest. Only navigation to the directory and its index is intercepted. No deployment is required for local testing.

For a portable copy, rename the built index.html to Everloom.html. Art, code and styles are inside it. A hosted origin is preferable for durable saves. Browsers handle storage on local files differently. If storage fails, the controls indicate **Session only**. A portable file and a hosted site need not share a world.

## Behavior and boundaries

- A random 32-bit seed and elapsed milliseconds define one independent world per browser origin and profile. An IndexedDB read/write transaction advances the latest record at launch, on visibility changes and every 30 seconds while visible. Other tabs serialize through the same store. The study's preview switches stay separate.
- The stored high-water mark prevents a backward system clock from replaying elapsed time. Time resumes when the clock catches up. A large forward change counts as elapsed time. No historical frame loop is required. Provisional study timing places extra ivy at 24–47 hours and roof loss at 7–10 days. Both changes persist. These are the only two durable landscape changes in this slice.
- The observer remembers visits during the session and scores elapsed time, travel, upcoming hare activity and new Homestead evidence. Camera input cannot write the world. Distant wildlife remains still. All seven source images load before observation begins. This small fixed set avoids loading during dissolves. Larger territories will need bounded streaming.
- Save a copy exports JSON locally. Recovery automatically uses the previous valid checkpoint if the current one is damaged. Two invalid records or a newer current schema trigger temporary playback without replacing those records. Export import, older schema migrations, advanced ecology, sound and endurance profiling remain open. Clearing browser data can remove both checkpoints.
- Preserve the approved paintings and renderer comparisons at c98c2ce. The hosted build encodes WebP at quality 77. The study still uses the original PNGs for regression checks.

## Verification

Use Node 24, Python 3.12, Playwright 1.62.0 and system Chromium. The browser test serves a disposable copy in a new profile. Its clock change and deliberately invalid update never touch user saves.

```sh
node --test engine/core.test.mjs
python3 engine/browser_test.py /tmp/everloom/site
python3 engine/standalone_test.py /tmp/everloom/site/index.html
```

The standalone test supplies only the HTML over an intercepted HTTP request. It does not emulate a local-file storage policy. No performance acceptance for the engine is inferred from earlier prototype timings.

### Run record · 2026-12-12

All five Node tests passed. Chromium passed multi-tab identity, navigation, offline reload with a simulated twelve-day absence, export, backup recovery, refusal of a mismatched install, valid update activation, world retention and future-version protection. The separate compact-page test observed automatic travel and a manual hold beyond normal dwell. The existing study quick checks, motion and weather checks and three-view gallery test also passed. No release deployment or target-device benchmark was run.
