# Ancient Spring

**Registry id** `ancientSpring` · **Plate** `art/acrylic/ancientSpring.webp` 1674x939 RGB · **Preliminary classification:** Requires owner review

Updated in 10G.3E with the Grove. Likely to inherit the Grove verdict; confirm. Treat the Grove-to-Spring dive as one coordinated pair.

| | |
|---|---|
| Clean render | [clean/scene_day.jpg](clean/scene_day.jpg) (1920x1080, unframed) |
| Annotated landmarks | [annotated/ancientSpring/landmarks.jpg](../../annotated/ancientSpring/landmarks.jpg) |
| Annotated animation and occlusion | [annotated/ancientSpring/animation.jpg](../../annotated/ancientSpring/animation.jpg) |
| Active plate | `art/acrylic/ancientSpring.webp` |
| Original master | `art/depths/ancientSpring.webp` |
| Raw generation | `art/acrylic/ancientSpring.png` |
| Recipe | `bash art/acrylic/register.sh ancientSpring` |
| Machine-readable | [manifest.json](manifest.json) |

## Recommendations (preliminary, not owner approval)

- Coordinate with the Grove. Produce after the Grove master is approved and in the same style session.
- Plate 1674x939. Keep surface split y=197, central opening, roots, pool margins and the fish lanes; the lane polygons are the contract.
- Shore wildlife is drawn from the Grove pool sheet (deer, frog, dragonfly, butterfly) inside four clipped windows, so Grove sprite restyling and the Spring plate must agree.
- Also re-derive pondApproach.webp so the descent reads as one continuous place.
- Rollback: art/depths/ancientSpring.webp and art/acrylic/ancientSpring.webp.

## Layers, back to front

| Role | Asset | Size | Note |
|---|---|---|---|
| static | art/acrylic/ancientSpring.webp | 1674x939 RGB | Registered acrylic composite over art/depths/ancientSpring.webp. |
| border | art/depths/springTrim.webp | 1674x939 RGBA | Rail trim RGBA 1674x939, tone-matched in code; omitted in clean export. |
| static | art/journeys/pondApproach.webp | 1672x941 RGB | Above-water approach plate (1672x941) used during the Grove descent (underwater.mjs surfacePassage). |
| animated | art/depths/springLilies.webp | 182x44 RGBA | Lily cluster sprite 182x44. |
| animated | art/depths/springPads.webp | 222x48 RGBA | Pad sprite 222x48. |
| animated | art/depths/springLily.webp | 172x44 RGBA | Single lily 172x44. |
| animated | art/depths/springReeds.webp | 165x175 RGBA | Reed sprite 165x175. |
| animated | art/depths/springRushes.webp | 173x202 RGBA | Rush sprite 173x202. |
| animated | art/depths/dace.webp | 1344x56 RGBA | Dace strip 1344x56, twelve phases. |
| animated | art/details/visiting.webp | 512x576 RGBA | Trout and small visitors (board strips). |
| animated | art/water/water.png | 1536x448 RGBA | Water atlas cells for surface marks. |
| animated | art/depths/caustic.webp | 48x66 RGBA | Caustic overlay 48x66. |
| animated | art/grove/pool.png | 1254x1254 RGBA | Shore wildlife borrowed from the Grove pool sheet through clipped shore windows. |
