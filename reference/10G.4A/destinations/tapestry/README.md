# Western Realm (Tapestry west window)

**Registry id** `tapestry` · **Plate** `art/acrylic/panorama.webp` 2172x724 RGB · **Preliminary classification:** Approved - preserve

Updated panorama (10G.3E) is a named benchmark candidate. Owner confirmation of which plate the "updated kingdom panorama" means is open (Q1).

| | |
|---|---|
| Clean render | [clean/scene_day.jpg](clean/scene_day.jpg) (1920x1080, unframed) |
| Annotated landmarks | [annotated/panorama/landmarks.jpg](../../annotated/panorama/landmarks.jpg) |
| Annotated animation and occlusion | [annotated/panorama/animation.jpg](../../annotated/panorama/animation.jpg) |
| Active plate | `art/acrylic/panorama.webp` |
| Original master | `art/Painterly Coastal Castle Valley.png` |
| Raw generation | `art/acrylic/panorama.png` |
| Recipe | `bash art/acrylic/register.sh panorama` |
| Machine-readable | [manifest.json](manifest.json) |

## Recommendations (preliminary, not owner approval)

- Approved benchmark candidate. Preserve.
- Shares plate and all derived layers with east and overview; change any of them once, for all three.

## Layers, back to front

| Role | Asset | Size | Note |
|---|---|---|---|
| static | art/acrylic/panorama.webp | 2172x724 RGB | Master plate. Drawn once per frame region; every other panorama layer is registered to it. |
| animated | panoramaWater | code | Sea, estuary, stream, lake and falls. Derived at load from plate pigment inside hand outlines; no separate art (engine/panorama-water.mjs). |
| animated | ships and woven boats | code | Vessels cut from the plate (sea-motion.mjs, tapestry.mjs wovenBoat) and re-drawn moving over the original moorings. |
| animated | art/journeys/westernSky.webp | 2171x482 RGB | Cloud banks drift as three tiles sampled from the plate sky (kingdom.mjs driftBanks); westernSky supplies margins and reflections. |
| animated | valley leaves, cloth, mill wheels | code | Small masks sampled from the plate and rotated (valley-motion.mjs). |
| state-driven | art/homestead/panorama.webp | 158x109 RGBA | Registered Homestead cottage cut-out 158x109 drawn at native (614,450) of the 2172x724 plate (art/homestead/layers.mjs box [614,450,772,559]). |
| state-driven | art/homestead/wear-panorama.webp | 2048x70 RGBA | Structural wear cells keyed to fold.cottage component condition. |
| state-driven | art/history/history.webp | 768x1016 RGBA | Era overlays (history.webp cells) for panorama sites. |
| state-driven | art/medieval/plume.png | 150x143 RGBA | Chimney smoke sprite, hearth-gated. |
| state-driven | art/medieval/lights.png | 887x444 RGBA | Window glow sprite, night and occupancy gated. |
| animated | art/grass/Animated Buttercup Wildflower Sprite Sheet-2.png | 2172x724 RGBA | Meadow flower sprite sheet. |
| animated | art/grass/Animated Pink Wildflower Sprite Sheet-1.png | 1774x887 RGBA | Meadow flower sprite sheet. |
| procedural | grass painters | code | paintGrass blades grown from roots; no art file. |
| state-driven | art/people/people.webp | 1024x720 RGBA | Population atlases: people, guards, migrants, civic, works, household (see shared sprites). |
| animated | art/field/field.webp | 1440x1120 RGBA | Wildlife: field, doe, flight, visiting, wader, horses. |
| border | study/art/coast.png | 1672x941 RGB | Woven cloth master used for the hem border; unframed export omits it. |
