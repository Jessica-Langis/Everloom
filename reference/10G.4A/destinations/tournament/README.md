# Tournament Grounds

**Registry id** `tournament` · **Plate** `art/acrylic/tournament.webp` 1672x941 RGB · **Preliminary classification:** Requires owner review

Updated in 10G.3E; 10G.3E records unresolved contrast concerns near the old bridge in the kingdom plate and excluded tent visitors and smoke from this plate. VIS-001 scale defect is independent of artwork.

| | |
|---|---|
| Clean render | [clean/scene_day.jpg](clean/scene_day.jpg) (1920x1080, unframed) |
| Annotated landmarks | [annotated/tournament/landmarks.jpg](../../annotated/tournament/landmarks.jpg) |
| Annotated animation and occlusion | [annotated/tournament/animation.jpg](../../annotated/tournament/animation.jpg) |
| Active plate | `art/acrylic/tournament.webp` |
| Original master | `art/medieval/Sunlit Medieval Tournament Valley.png` |
| Raw generation | `art/acrylic/tournament.png` |
| Recipe | `bash art/acrylic/register.sh tournament` |
| Machine-readable | [manifest.json](manifest.json) |

## Recommendations (preliminary, not owner approval)

- Owner review. Updated in 10G.3E; contrast issues noted at that time. Do not repaint before the Grove verdict.
- If repainted: keep the gate opening, stands, lists rail and tent regions; the raw generation had moved masonry and added tent visitors and smoke.

## Layers, back to front

| Role | Asset | Size | Note |
|---|---|---|---|
| static | art/acrylic/tournament.webp | 1672x941 RGB | Registered acrylic composite over Sunlit Medieval Tournament Valley.png. |
| animated | art/medieval/Forgotten Kingdom Flag Animation Sheets.png | 1774x887 RGBA | Banner sheets. |
| animated | art/grove/Bay Horse Animation Sprite Sheet-3.png | 2172x724 RGBA | Horse sheet, bay. |
| animated | art/grove/Chestnut Horse Pixel Walk Cycle-1.png | 2172x724 RGBA | Horse sheet, chestnut. |
| animated | art/grove/Palomino Horse Animation Sprite Sheet-2.png | 1536x1024 RGBA | Horse sheet, palomino. |
| state-driven | art/people/people.webp | 1024x720 RGBA | Spectators, riders (rider scale 1.4 in scale.mjs), heralds. |
| state-driven | art/people/guards.webp | 512x359 RGBA | Guards and attendants. |
| state-driven | art/people/civic.webp | 512x224 RGBA | Civic figures. |
| state-driven | art/medieval/lights.png | 887x444 RGBA | Window glow. |
| state-driven | art/history/history.webp | 768x1016 RGBA | Era overlays including the gate opening. |
| border | art/medieval/Ornate Medieval Tapestry Frame-1.png | 1671x941 RGB | Frame; omitted in clean export. |
