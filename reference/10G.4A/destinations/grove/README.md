# Ancient Grove

**Registry id** `grove` · **Plate** `art/acrylic/hollow.webp` 1671x941 RGB · **Preliminary classification:** Repaint required

Owner states the Grove needs stronger visible acrylic artistry. Original master is hash-locked; the registered plate is a masked composite, so a full repaint replaces the composite while the original stays as rollback.

| | |
|---|---|
| Clean render | [clean/scene_day.jpg](clean/scene_day.jpg) (1920x1080, unframed) |
| Annotated landmarks | [annotated/hollow/landmarks.jpg](../../annotated/hollow/landmarks.jpg) |
| Annotated animation and occlusion | [annotated/hollow/animation.jpg](../../annotated/hollow/animation.jpg) |
| Active plate | `art/acrylic/hollow.webp` |
| Original master | `art/grove/hollow.png` |
| Raw generation | `art/acrylic/hollow.png` |
| Recipe | `bash art/acrylic/register.sh hollow` |
| Machine-readable | [manifest.json](manifest.json) |

## Recommendations (preliminary, not owner approval)

- First candidate for refinement. No dependency found that requires another order: it is a leaf plate with one child (Ancient Spring) and no human, civilization or seasonal-plate coupling.
- Produce one master painting at exactly 1671x941. Keep the existing composition: hollow oak, arch, stream, pool, fallen log and distant clearing.
- Derive the registered plate with the existing composite step (art/acrylic/register.sh hollow) only after reconciling it: the script does not reproduce the committed plate (inventory/register_repro.json). Its three mask polygons are meant to decide what stays bound to the original.
- Everything animated in the Grove is a code-defined slot, path or attachment in native pixels (see animation map). Those coordinates are the contract: stream and pool paths, 7 actor slots, 4 specimen attachments, 21 canopy crowns.
- Rollback: art/grove/hollow.png (hash in art/grove/approved.sha256) and the current art/acrylic/hollow.webp. Do not delete art/acrylic/hollow.png.
- Unchanged and reusable: groveFrame, botany atlas (until reviewed), all animation code, masks, owl, frog, dragonfly strips (restyle only if owner asks).

## Layers, back to front

| Role | Asset | Size | Note |
|---|---|---|---|
| static | art/acrylic/hollow.webp | 1671x941 RGB | Registered acrylic composite (original hollow.png + acrylic paint inside a feathered mask). |
| animated | art/grass/botany.png | 1254x1254 RGBA | Four rotating specimens (fern, twig, seedling, brackets) cut from a 1254x1254 atlas, drawn over the plate at fixed attachments. |
| animated | woodlandWater, understory, shedding leaves | code | Stream runs, pool glints and two leaf silhouettes painted over plate; repaired inside leaf silhouettes (woodwater.mjs). |
| animated | art/animals/visitors.png | 1672x941 RGBA | Squirrel, tit and red fox visitors, clipped to slots. |
| animated | art/grove/turn.png | 1254x1254 RGBA | Squirrel turn pose. |
| animated | art/grove/pool.png | 1254x1254 RGBA | Doe, butterfly, frog, dragonfly poses referenced to hollow.png. |
| animated | art/animals/frog.png | 1760x120 RGBA | Bullfrog strip. |
| animated | art/animals/dragonfly.png | 120x144 RGBA | Dragonfly. |
| animated | art/animals/owl.png | 2800x128 RGBA | Great horned owl strip, dusk only. |
| animated | art/grass/acorn.png | 56x50 RGBA | Acorn prop. |
| animated | art/bird/chickadee.png | 1872x110 RGBA | Chickadee at the hollow nest route. |
| animated | canopy crowns (living[3]) | code | Moving leaf crowns sampled from the plate at 21 survey sites. |
| border | art/grove/Ancient Grove Embroidered Tapestry Frame-3.png | 1671x941 RGB | Embroidered frame; omitted in clean export. |
