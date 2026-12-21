# 10G.4D Shared impasto cloud artwork

Status: **implemented, requires visual review**.

## What changed
`engine/moonlight.mjs` `driftingClouds` is the one function that draws drifting clouds in every destination that shows sky (Homestead close-up, Coast, Overview/Kingdom, Tournament). It cut seven soft tiles from the painted western sky strip. It now draws prepared impasto cloud sprites from a small atlas when one is registered, and falls back to the old tiles otherwise.

| Item | File |
|---|---|
| Atlas (12 library clouds, 240 KB, unchanged originals) | `art/atmosphere/clouds.webp`, cells in `art/atmosphere/clouds.mjs`, built by `reference/10G.4D/atlas.py` |
| Registration | `engine/artwork.mjs` (`clouds`), `engine/build.py` (module order) |
| Use | `engine/moonlight.mjs` (`impastoClouds`, `useCloudAtlas`), `engine/renderer.mjs` (one call) |

Sprites: `cumulus-small-oil-04/05/07/10`, `cumulus-small-knife-04/05/06` (near) and `wisp-oil-14/15`, `band-horizontal-oil-12`, `cumulus-small-oil-19/21` (far). All implementation-approved, none quarantined.

## Preserved (unchanged code paths)
Drift speed and direction, wrap, fade envelope, per-region sky clip, storm darkening (same mist brush), time-of-day and weather inputs, one cloud function for all destinations (so no destination gets its own weather), no extra render pass, no new per-frame allocation (atlas drawn with `drawImage` source rectangles). Width of each cloud is the previous width; height follows the sprite's own proportions.

## Rollback
`impastoClouds.active=false` in `engine/moonlight.mjs`, or remove the `clouds` line from `engine/artwork.mjs`.

## Review notes (honest)
- Preview: `previews/overview_sky_before_after.jpg` (top: old tiles, bottom: impasto sprites).
- The sprites are cooler (blue-lilac shadows, cream light) than the plates' warm painted clouds. They sit well in the blue Kingdom sky and less well in warm sunset skies. Not tuned (no recolouring).
- Clouds still drift as whole shapes, like the old tiles. The sprites are not animations; they do not billow. Sunrise and sunset light, overcast banks and storm cloud types are not covered by the library (see 10G.4B.2), so the storm look is the old multiply mist over the new sprites.
- Not measured: frame time (see the 10G.8 report).
