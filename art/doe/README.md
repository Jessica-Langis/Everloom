# Forgotten Homestead · doe study

The owner supplied Everloom Doe Animation Sheet.png in artzip.zip. The original is preserved byte for byte as source.png (SHA-256 583f1534514ede44b381f2f1d9bd87b8713bdf6de0a482a206cf17ffaa02c008). It is independent of the five protected Grove images.

From the repository root, serve with `python3 -m http.server 8042 --bind 127.0.0.1`. Open /art/doe/review.html for the isolated seed 1 visit. Pause and scrub or select Detail for a closer view. The study uses the base yard with no weather, rabbit, sound or saved world. In the full application press 3 and wait. Visiting the Homestead never summons the doe.

## Rendering choices under review

The sheet has irregular spacing, parchment, vegetation and type. The atlas uses eight walk, five look and six feeding poses. It contains upper bodies only for the screened path. The wall conceals hoof contact and the lowest part of the grazing motion. Do not use this atlas on open ground. The source still contains the unused poses. The clip player supports independent timing and anchors in other scenes.

The oak and gatepost frame the path. The mask follows the wall and shrubs without changing the yard or verge. Shoulder registration reduces changes in body position. Some outline shimmer and small pose jumps may remain. A short painted walk cycle follows distance. The turn and browse poses have longer holds than the sheet's suggested 24 fps. Review entry, silhouette, turn, scale, grazing and departure in motion before approval.

The existing excursion planner assigns each 210-second block a 58% chance of a visit. Timing, speed, stopping point and pauses vary by world seed. A visit can end after watching. The timing and placement are provisional engineering choices. There is no new persistent record.

## Reproduction and checks

Run from the root with Node, FFmpeg, Python, Playwright and Chromium.

```sh
node art/doe/pack.mjs
node --test engine/*.test.mjs art/*/*.test.mjs
python3 engine/build.py /tmp/everloom-doe
python3 art/doe/browser_test.py /tmp/everloom-doe/index.html
python3 engine/navigation_test.py /tmp/everloom-doe/index.html
python3 engine/browser_test.py /tmp/everloom-doe
cmp index.html /tmp/everloom-doe/index.html
cmp sw.js /tmp/everloom-doe/sw.js
```

The packer keys the light paper and adjusts the atlas for shade once, outside playback. Only doe.png enters the HTML as WebP. The packaged comparison renders the same scene with the real atlas and an empty one. It checks visibility, bounds, absence and isolation from other destinations. Pixel counts cannot establish natural motion.
