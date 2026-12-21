# Forgotten Homestead (Layer 3 yard)

**Registry id** `homestead` · **Plate** `art/homestead/acrylic/yard.webp` 1672x941 RGB · **Preliminary classification:** Requires owner review

Owner states Layer 3 Homestead is not an approved benchmark. Yard plate and acrylic cottage are candidates for repaint to Layer 2 quality, constrained by the registered cottage footprint.

| | |
|---|---|
| Clean render | [clean/scene_day.jpg](clean/scene_day.jpg) (1920x1080, unframed) |
| Annotated landmarks | [annotated/yard/landmarks.jpg](../../annotated/yard/landmarks.jpg) |
| Annotated animation and occlusion | [annotated/yard/animation.jpg](../../annotated/yard/animation.jpg) |
| Active plate | `art/homestead/acrylic/yard.webp` |
| Original master | `study/art/yard.png` |
| Raw generation | `art/homestead/acrylic/paint.png` |
| Recipe | `bash art/homestead/acrylic/prepare.sh` |
| Machine-readable | [manifest.json](manifest.json) |

## Recommendations (preliminary, not owner approval)

- Layer 3 is not a benchmark. Plate, cottage cut-out and verge occluder should be redone together after the Layer 2 cottage is used as the architecture reference.
- Keep the registered cottage footprint (box 422,51 to 1416,627), gate, lane, chimney [570,45] and the wear cell placements; wear cells follow the cottage.
- Rollback: study/art/yard.png (original) and art/homestead/acrylic/paint.png (raw).

## Layers, back to front

| Role | Asset | Size | Note |
|---|---|---|---|
| static | art/homestead/acrylic/yard.webp | 1672x941 RGB | Acrylic yard plate (10G.3B), registered over study/art/yard.png original. |
| state-driven | art/homestead/acrylic/cottage.webp | 994x576 RGBA | Acrylic cottage cut-out 994x576 drawn at native (422,51); layers.mjs box [422,51,1416,627]. |
| state-driven | art/homestead/wear-homestead.webp | 2048x1541 RGBA | Wear atlas 2048x1541: roof tone/moss/open, wall stain/moss/crack/breach, fresh states. |
| state-driven | art/history/history.webp | 768x1016 RGBA | Homestead era overlays. |
| static-repair | study/art/verge.png | 1672x941 RGBA | Foreground verge occluder (RGBA 1672x941): drawn after sprites so animals pass behind it. Must be re-derived if the plate foreground changes. |
| state-driven | art/homestead/household.webp | 2560x1345 RGBA | Household and works sprite atlas 2560x1345 (see sprite queue). |
| animated | art/field/field.webp | 1440x1120 RGBA | Rabbit, fox, hare, gate stamps. |
| animated | art/bird/chickadee.png | 1872x110 RGBA | Songbird. |
| animated | art/doe/doe.png | 1680x100 RGBA | Doe and companion. |
| animated | ground painter, canopy crowns, grass | code | ground.mjs cuts moss and brush from the yard plate by native rectangles; canopy crowns sampled from plate. |
| state-driven | art/medieval/plume.png | 150x143 RGBA | Chimney smoke, windows by hearth. |
| border | art/grove/Embroidered Botanical Garland Frame-2.png | 1671x941 RGB | Frame; omitted in clean export. |
