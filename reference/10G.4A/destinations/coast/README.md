# Coast (Layer 2 Homestead / Fold Shore)

**Registry id** `coast` · **Plate** `gallery/fold.png` 1672x941 RGB · **Preliminary classification:** Requires owner review

Layer 2 Homestead cottage art is a named benchmark (preserve hsCoast, hsWearCoast). The surrounding fold plate and its three seasonal plates have not been acrylic-updated; whether the plate must match the benchmark is an owner decision.

| | |
|---|---|
| Clean render | [clean/scene_day.jpg](clean/scene_day.jpg) (1920x1080, unframed) |
| Annotated landmarks | [annotated/fold/landmarks.jpg](../../annotated/fold/landmarks.jpg) |
| Annotated animation and occlusion | [annotated/fold/animation.jpg](../../annotated/fold/animation.jpg) |
| Active plate | `gallery/fold.png` |
| Original master | `gallery/fold.png` |
| Recipe | `none: base plate unchanged; cottage overlays registered by art/homestead/plates.py` |
| Machine-readable | [manifest.json](manifest.json) |

## Recommendations (preliminary, not owner approval)

- Layer 2 cottage (hsCoast, hsWearCoast) is the benchmark and must not change.
- The base plate and its three season plates are the open question. If repainted: base first, then derive spring/autumn/winter by repainting only the four woodland mask regions so the seasonal blend stays registered.
- Preserve the Fold anchor chain [450,283] -> [575,237] -> [570,54], the Grove ridge point [551,98] and the Sanctuary dive [167,246].
- Rollback: gallery/fold.png, engine/spring.webp, autumn.webp, winter.webp stay in place; stage new files beside them.

## Layers, back to front

| Role | Asset | Size | Note |
|---|---|---|---|
| static | gallery/fold.png | 1672x941 RGB | gallery/fold.png: base plate, summer state. Never repainted; also the fallback for every season. |
| seasonal | engine/spring.webp | 1672x941 RGB | Full-plate spring variant, blended only inside the woodland mask (woodland.mjs). |
| seasonal | engine/autumn.webp | 1671x941 RGB | Full-plate autumn variant, same mask. |
| seasonal | engine/winter.webp | 1672x941 RGB | Full-plate winter variant, same mask. |
| state-driven | art/homestead/coast.webp | 682x364 RGBA | Cottage cut-out 682x364 registered on the fold plate. Layer 2 Homestead benchmark art (owner-preferred). |
| state-driven | art/homestead/wear-coast.webp | 2048x533 RGBA | Cottage wear cells. |
| state-driven | art/history/history.webp | 768x1016 RGBA | Era overlays at coast sites. |
| animated | coastMotion water, mill wheel, birds, boats | code | Masks sampled from plate (coast-motion.mjs); wheel clip M430 390 H485 V460 L430 450Z in native px. |
| animated | art/water/water.png | 1536x448 RGBA | Water atlas 1536x448 cells for coast water patches. |
| animated | art/journeys/westernSky.webp | 2171x482 RGB | driftingClouds. |
| animated | canopy crowns (living[1]) | code | crownAtlas samples the plate at survey sites; sites must stay on foliage. |
| animated | art/grass/botany.png | 1254x1254 RGBA | Plant atlas for canopy and ground. |
| state-driven | art/medieval/plume.png | 150x143 RGBA | Chimney and mill smoke. |
| state-driven | art/people/people.webp | 1024x720 RGBA | Coast population (budget 2). |
| border | art/grove/Embroidered Botanical Garland Frame-2.png | 1671x941 RGB | Botanical garland frame; omitted in clean export. |
