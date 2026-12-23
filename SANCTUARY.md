# Sunken Sanctuary • impasto integration

## Sources and rollback

The four supplied PNGs live in `reference/sanctuary`. The former bed, trim and cutouts remain in `art/depths`. To roll the whole renderer and bundle back together, revert the integration commit. The painting is 1683 × 935. It fits by width, with the edge rows extended by 6⅔ pixels above and below at 1080p under the existing separate trim. The previous crop, embedded fish patch and stem recovery belonged to the old bed.

Run `python engine/prepare_sanctuary.py` from the repository root, then `python engine/build.py .`. The offline preparation uses Pillow, NumPy and SciPy. Runtime dependencies are unchanged. The WebP bed uses quality 98. A 1536 × 1482 atlas uses quality 96 with alpha, component masks and transparent gutters. The artwork registry loads both images. The generated reef table stores rectangles, natural heights and tip travel. Placements use bottom centre anchors in 800 × 450 space.

| Source | Retained |
| --- | --- |
| Sheet 1 | Kelp, tall weed, short shoot, plate coral, tube sponges, starfish, shell, hard coral, single bubble |
| Sheet 2 | Broad kelp, ribbon kelp, narrow weed, sea fan, anemone, algae ledge, sand dollar, boulder |
| Sheet 3 | Two seagrass clumps, soft coral, small arch |

Sheet 1's joined upper-left plants and lower-left rock collection, sheet 3's joined kelp and coral and its rock pile were excluded. A stricter alpha threshold separated the small arch from the adjoining stone. Detached leaves lacked stems. Bubble strings were discarded in favour of one individually timed bubble. Similar shell, fan, sponge, rock and weed variants were omitted to limit repetition and atlas size. The atlas is a selection of individual stills.

## Composition and movement

- L0 preserves the painting. L1 uses submerged glints, surface refraction, suspended motes and a soft highlight aligned with the painted rays.
- L2 places distant shoots and broken stone below the columns. The first three school profiles pass behind L3 grasses and coral. The nearer visitors swim in front of them. The arches have a revised school mask and framing target.
- L4 and L5 cover visitors with plants, stone and coral at the edges. The near bubble pass follows the light wash. L6 remains the existing frame and UI.
- The aquatic painter samples the same world seconds, site wind, rain and relit sky. A shared current moves tapered strips with local phase and flutter. The root stays fixed. Static pieces use one draw. The world, visitor schedules, director, storage, transition timing and inactive view handling are unchanged.
- The original turtle and distant shark have softer detail than the impasto brushwork. Their small scale and existing haze keep them subordinate. No wildlife sprites were recoloured. Leaves and tentacles move by height within each silhouette. Individually articulated overlapping leaves would need separated source art.

## Verification

Run `node --test engine/{reef,sea-motion,landmark,lighting,population,events}.test.mjs` and `python engine/sanctuary_test.py` after packaging. The latter checks decoded alpha, turtle occlusion order, day/dusk/night luminance, both coast arrival samples and repeated 1080p renders. Each batch synchronizes a pixel read and measures post-GC JavaScript heap. These measurements exclude GPU memory.

### Results on packaged build 13a479a37f57

- 29/29 focused Node tests passed. Chromium passed the Sanctuary probe and all four site environment checks. The navigation probe passed all twelve directed pairs on the preceding build, before the final bubble gutter cleanup.
- During 700 synchronous renders sampled at half-second intervals, cumulative canvas creation after instrumentation was 1, 4, 4, 4, 4, 4, 4. Post-GC heap measured 4.42, 4.84, 4.83, 5.36, 4.73, 4.80 and 5.33 MiB. Batch medians ranged from 48.9 to 236.5 ms including readback with concurrent jobs on two shared CPU cores. This is a resource stability check. Smooth playback on a target TV remains unverified.
- The existing succession browser check reported a protected-area change in view 3 at (1432, 644). The unchanged package from 187fab8 reproduced the same failure. No ground or succession code changed.
- Captures cover the previous packaged scene, bare painting, daylight, dusk, night, unframed edges, moving foliage, turtle and kelp overlap, two-way passage and an accelerated five-minute observation. The bare painting control is intentionally still.
