# Forgotten Kingdom

**Registry id** `kingdom` · **Plate** `art/acrylic/kingdom.webp` 1672x941 RGB · **Preliminary classification:** Approved - preserve

Updated kingdom plate is a named benchmark candidate (confirm identity, Q1). Preserve repairs and masks; they were registered to this plate in 10G.3E.

| | |
|---|---|
| Clean render | [clean/scene_day.jpg](clean/scene_day.jpg) (1920x1080, unframed) |
| Annotated landmarks | [annotated/kingdom/landmarks.jpg](../../annotated/kingdom/landmarks.jpg) |
| Annotated animation and occlusion | [annotated/kingdom/animation.jpg](../../annotated/kingdom/animation.jpg) |
| Active plate | `art/acrylic/kingdom.webp` |
| Original master | `art/medieval/Golden Valley Kingdom Panorama.png` |
| Raw generation | `art/acrylic/kingdom.png` |
| Recipe | `bash art/acrylic/register.sh kingdom` |
| Machine-readable | [manifest.json](manifest.json) |

## Recommendations (preliminary, not owner approval)

- Approved benchmark candidate (confirm). Preserve plate, masks and the three registered patches.

## Layers, back to front

| Role | Asset | Size | Note |
|---|---|---|---|
| static | art/acrylic/kingdom.webp | 1672x941 RGB | Registered acrylic composite over Golden Valley Kingdom Panorama.png. |
| static-repair | art/medieval/Meadow-repair.png | 1254x1254 RGB | Meadow-repair.png (1254x1254): patch restoring meadow after the original figures were removed. Registered to the original plate. |
| static-repair | art/journeys/villageAir.webp | 278x82 RGBA | 278x82 patch drawn at native (214,316) over the village. |
| static-repair | art/journeys/waderBank.webp | 88x94 RGBA | 88x94 patch drawn at native (1386,698), wader bank. |
| animated | river reflections, falls, mill wheel | code | riverMask and ripples (kingdom.mjs), falls channels (water.mjs), wheel clip (valley-motion.mjs). |
| animated | art/medieval/Forgotten Kingdom Flag Animation Sheets.png | 1774x887 RGBA | Flag animation sheets 1774x887 -> flagStrip: red, blue, lion standards. |
| animated | art/medieval/folds.png | 887x41 RGBA | Curtain-wall drape strip 887x41. |
| animated | art/grass/Animated Buttercup Wildflower Sprite Sheet-2.png | 2172x724 RGBA | Flower sheet. |
| animated | art/grass/Animated Pink Wildflower Sprite Sheet-1.png | 1774x887 RGBA | Flower sheet. |
| state-driven | art/medieval/lights.png | 887x444 RGBA | Window glow. |
| state-driven | art/medieval/plume.png | 150x143 RGBA | Smoke. |
| state-driven | art/history/history.webp | 768x1016 RGBA | Era overlays. |
| animated | art/journeys/wader.webp | 1800x160 RGBA | Heron strip 1800x160. |
| state-driven | art/people/people.webp | 1024x720 RGBA | Kingdom population (budget 12), guards, civic, works. |
| border | art/medieval/Ornate Medieval Tapestry Frame-1.png | 1671x941 RGB | Frame; omitted in clean export. |
