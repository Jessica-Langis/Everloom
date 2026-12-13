# Forgotten Homestead · doe study

The owner supplied Everloom Doe Animation Sheet.png in artzip.zip. The original is preserved byte for byte as source.png (SHA-256 583f1534514ede44b381f2f1d9bd87b8713bdf6de0a482a206cf17ffaa02c008). It is independent of the five protected Grove images.

From the repository root, serve with `python3 -m http.server 8042 --bind 127.0.0.1`. Open /art/doe/review.html and choose grazing (seed 1), passing through (3) or resting under the oak (8). Playback starts 3.1 seconds into each visit, then loops the entire encounter. Choose Replay turn to start 0.8 seconds before the pivot. Pause and scrub or select Detail for a closer view. The study uses the base yard with no weather, rabbit, sound or saved world. In the full application press 3 and wait. Visiting the Homestead never summons the doe.

## Rendering choices under review

The previous behind-wall placement is superseded. The doe enters from the left in front of the roots, arcs back near the gate and exits behind the oak. The gate stays shut. The route stays within the left third, independently of the director. A fixed mask clips only the returning animal. The existing meadow, rabbit and verge are painted above the doe.

The packed atlas contains upper bodies for the stride, turn and grazing, plus full-body kneeling and resting poses. The original walk row has inconsistent hoof spacing and includes attached grass. Four drawn legs articulate according to distance traveled. The 2D turn leads with the head, then shifts the shoulders and staggers the legs. A small reusable transparent canvas blends the two flanks without fading through to the gate. The intermediate pose is an approximation. The rest sequence plays the painted lowering poses, holds under the oak with a head change and reverses the poses to rise. Review the turn and discrete changes of posture in motion. No director zoom or camera-triggered hold is used.

Each 210-second block has a 58% chance of a visit. Of these, 50% pass without stopping, 40% graze and 10% lie down. Rest lasts 14–29 seconds. These are provisional choices for review. The existing world clock, seed and excursion planner determine the visit without new save fields.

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

The packer keys the light paper and adjusts the atlas for shade once, outside playback. Only doe.png enters the HTML as WebP. The packaged comparison renders the same scene with the real atlas and an empty one. It checks visibility, bounds, absence and isolation from other destinations. It also checks the silhouette immediately around the beginning, midpoint and end of each bookmarked turn. Pixel counts cannot establish natural motion.
