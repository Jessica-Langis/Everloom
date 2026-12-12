# Forgotten Homestead · Phase 2 study

A small, interactive test of [The Sheltered Fold](../GEOGRAPHY.md). The owner approved Coastal Breeze at `dfd772a` as the prototype reference. This two-view experiment compresses the master-to-regional-to-yard journey into one transition. It does not define the final map, species roster, palette or engine.

## Review

Open the single-file **Everloom-Study.html** in a desktop browser. For the editable version, from this directory run `python3 -m http.server 3017 --bind 127.0.0.1` and open the root of that server. The source modules require HTTP. Neither form needs a runtime package or external service.

1. Start in the yard. Follow the lane from the distant cliffs to the gate and stone sill. Watch for the hare's listening movement, then its first bound after six seconds. The tall seed heads should cross its silhouette. Watch the pool at lower right.
2. Pause and compare **Roof loss** and **Reclamation**, independently and together. Look for changes at the rafters and left window. The sill should stay fixed. Reload to check the two switches persist. Storage is per origin and can vary for local files. Only these switches are saved.
3. Resume. Try **Cloud cover** to soften the cast shadows. Toggle **Ear rig** during a listening pause to compare the same painted resting pose with and without articulation. The gait always uses painted frames.
4. Use **D** to move between the woven coast and the painted yard. Follow the roof opening above the ridge. The lane should still approach from upper left. Pause deliberately makes view changes instantaneous for inspection.
5. On the intended PC, use **10 min check** while playing, then **Full screen**. Keep the tab visible. Depth changes automatically every 15 seconds. Escape full screen after ten minutes to read the result. Record browser, PC/GPU, display mode, visual defects and timing. Aim for 60 fps, p95 at most 33.3 ms and no repeated intervals above 100 ms. Hiding or pausing interrupts the check. Callback intervals approximate frame pacing. They cannot prove that every frame reached the display.

The silent video is a deterministic review render. The first four seconds reveal the yard. Around 10 seconds the hare leaves. Roof loss at 11 seconds and growth at 13 are deliberate comparison cuts. Shade follows, then the view returns to the coast. These are manually sampled states, without autonomous aging or a weather simulation.

## Technique decisions

- **Composition.** The left tree and right canopy frame a diagonal from the distant sea to the gate, across the low wall to the roof. A strip of grass separates that warm middle distance from darker foreground forms. The master study widens the estuary to the left and preserves the sheltered roof reveal on the right. A single aperture in the roof registers the dissolve. Other landmarks are approximate and require a dedicated regional painting later.
- **Layers.** Canvas 2D keeps this comparison small and inspectable. At 1920 × 1080 internal resolution it composites a fixed painted plate, clipped structural and vine patches, reflected water, animal and projected silhouette, foreground plants and lighting. The base plate combines the cottage, canopy and landscape. Editing a baked-in tree independently would require additional separation. The prototype does not settle the production renderer.
- **Motion.** Nine hand-registered generated poses cover compression, push, extension, landing and rest. A parabolic lift controls the airborne interval. Cast shadows use the current silhouette and recede in flight. A rigid pivot lets the ears move during stillness. The broad changes of silhouette favor separate paintings for locomotion. A pivot preserves markings during small rotations. A whole-body mesh comparison remains open. Inspect paw contacts and fur continuity at speed before accepting the gait.
- **Paint stability.** Keyed cutouts are decoded once. Water uses narrow samples of the same pool. Breeze offsets are anchored at the plant bases. Nothing regenerates texture per frame. Coherent movement of the whole foreground strip, possible fine edge shimmer, limited variation between bounds and fixed illumination in the underlying painting are limits of the study. The shade control varies light and shadow strength without repainting the sun direction.
- **State.** A versioned study-only local storage key holds two booleans, independent of the image filenames. No production saves, geographic IDs or migrations are created. No backend, package manager or deployment is needed.

## Source and reproduction

Original study PNGs generated with OpenAI image generation in this task on 2026-12-12. The yard was the reference for the tapestry and aging plate. The animal and plant atlas informed the bound sequence. The verge was generated separately with transparency. Retain the originals for review. No third-party art or production assets were imported.

| Source | Editable use |
|---|---|
| art/coast.png | Woven parent study and border |
| art/yard.png | Authoritative yard, pond samples and comparison rafters |
| art/aged.png | Two independently clipped inserts only, with masks in scene.js |
| art/atlas.png | Grass at the sill. Other cells retained as source studies |
| art/hare.png | Registered poses and pivot crop in hare.js |
| art/verge.png | Transparent foreground occluder |

From this directory with the server running, use the following commands. Outputs must use new filenames. Python 3.12 and Playwright 1.62.0 with system Chromium were used for verification. The video also uses FFmpeg with libx264.

```sh
python3 package.py /tmp/Everloom-Study.html
STUDY_QUICK=1 python3 check.py
python3 motion_checks.py
python3 check.py
python3 review.py /tmp/Homestead.mp4
```

The packager inlines these specific local JavaScript modules and PNGs. Check new imports before extending it. The review route uses a deterministic clock. The quick test compares full-resolution pixel buffers, rolls back a same-slot asset swap, cycles through both views, and checks saved switches across reload. The full test adds the ten-minute timing run. See [evidence](RESULTS.md) for scope and remaining gates.

## Second study · coastal breeze

**Coastal breeze** starts enabled in live playback. Over roughly 38 seconds a band of shade passes inland. Watch the light move from the gate to the gable. Gusts reach the sill plants, foreground and pool in sequence. The same shade estimate softens the animal and plant shadows. The overcast switch still applies separately. Ground and canopy shadows baked into the original painting remain fixed. Disable the breeze to compare the first study. Deterministic review starts with it off to preserve earlier comparisons.

Use **10 min check** while playing and keep this tab visible. **Save timing report** appears after completion. It saves a JSON file on request with browser identification, ending viewport, date and timing data. No automatic upload occurs. Reloading clears the report link. For a smaller review copy, run `python3 package.py /tmp/Breeze.html --compact` with FFmpeg and libwebp. Lossy WebP reduces download size. Keep the PNG version for pixel comparisons.

## Target PC check

Open **PC-Check.html** on the computer that will display Everloom. Click **Start 10-minute PC check**. Keep the tab visible and the scene playing. If fullscreen is unavailable, the test still runs and labels the summary accordingly. Leaving the tab or pausing cancels the check.

After ten minutes the page exits fullscreen. Use **Copy result** and paste the summary in the project chat. Alternatively, **Save timing report** downloads the existing JSON report, which includes browser and viewport information. Neither action sends the result automatically. Mention visible stutters or artifacts even if timing looks good.

To reproduce this optional wrapper around the approved scene and sampler, use an unused output path.

```sh
python3 package.py /tmp/PC-Check.html --compact --pc-check
python3 pc_check_test.py /tmp/PC-Check.html
```

The automated UI test advances the callback clock to exercise completion. Its timing values are deliberately artificial and must never be used for performance acceptance.
