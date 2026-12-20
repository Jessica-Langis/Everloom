# Living Kingdom source ledger

Run `python art/people/prepare.py ../attachments` from the root with the original Festival, Farmwife, Golden Age, Shepherd and Mason ZIPs under the argument directory. Requires Pillow, NumPy and SciPy. sources.json records PNG checksums in survey order. Keep the original archives in the external art library. Lossless WebP and the cell table are the only runtime dependencies. Each rectangle includes its own horizontal pivot and uses its lower edge as the ground reference. Height units are 64 pixels per reference standing pose, including for crouching work.

Survey of all 20 human sheets, in ledger order starting at zero

* 0 is a labeled concept board. 1 provides rider, freight, pack and sailor poses. Exclude disconnected loads and incomplete turns.
* 2–3 supply field tools, sowing, gathering, basket and garden poses. 4–5 supply musicians, dancing, audience and separated lancers. Omit paired impacts, fire, touching instruments and inconsistent groups.
* 6–7 provide conversation, walking and sitting. Omit connected foot shadows and redundant front poses.
* 8 baker reserved. 9 carpenter needed haze removal. 10 masonry reserved for repair. 11 alternate merchant has residual matte. 12 woodcutting reserved. 13 watering needed haze removal. 14 alternate gardener omitted. 15 shepherd has soft painted shading despite filename. Use only at panorama scale.
* 16 alternate bakery reserved. 17 smith has a baked-in checker and no fully transparent pixels. 18 merchant provides stall and customer. 19 provides play, cane, walk and seated poses.
* Three inline history references show opaque brown or checked backgrounds. Registry descriptions only, pending clean transparent sources. No runtime historical actors. Rabbit and Prosper theme archives are outside this human pass.

## Assignment 8E · Tournament gallery

The grandstand uses the existing seated villager, seated farm woman and elderly bench poses. Side galleries use the standing applause, raised-hand, conversation and reply artwork. The waving and clapping motions pivot a small part of the existing sleeve and hand. The standard bearer adjusts the supplied banner. Additional seated costume variants, rear and three-quarter back views on benches, matched seated applause cycles and a dedicated flag-tying sequence would improve variety. Painted figures already inside tents are integrated with the furniture and remain part of the landscape.

## 10A · Additional people

See [offline registration](../evolution/README.md) for sheets 07–12, 14 and 15 and movement candidates. The production source list remains unchanged.

## Foot contact and ground anchors (10D.1)

Shared by every painted figure. Code: `engine/animation.mjs`; guard atlas: `guards.webp` and `guard-cells.mjs`, rebuilt by `python art/evolution/integrate_10d1.py` from the committed 10D sheet (no resampling, no repeat of 10A extraction).

* **Ground contact** is the lowest opaque row of the trimmed cell, which is the cell's bottom edge. Feet, hooves and wheel rims share it. The 3 px 10A padding is trimmed.
* **Pivot** (cell field 5): locomotion cycles use the alpha-weighted x centroid of the whole silhouette, a stable body centre; stances use the centroid of the lowest 8 percent of rows (the feet).
* **Scale** (field 6, `k`): 64 / median body height of the group, counting only rows at least 35 percent as wide as the torso, so spears, plumes, trumpets and banners do not count. Mounted groups reuse the foot guard `k`. A cell draws at `w*k` by `h*k` people units; standing adults are 64 units tall at `a.h/64` plate pixels per unit.
* **Mounted figures, carts and groups** anchor at the hooves or wheels of the nearest contact. Groups use `groupAt`: fixed offsets in body heights from one anchor, painter order by y.
* **Cadence**: phase is distance driven, `stridePhase(distance, height, frames, 1.25)`, so slowing, stopping and reversing never slide feet. Loop a cycle only when its 10A seam overlap is at least 0.6; otherwise ping-pong (`frameAt`). Rejected for looping: sprint (seam 0.45). Fused-to-gate guards, frontal mounted stills, archers and riderless horses are not used.

Anchors and routes for each activity are recorded with the activity that uses them.

## 10F.5A • Screen calibration

The route tuple stores a survey height. `bodyHeight(district,y,h)` in engine/scale.mjs converts it to the standing reference used for drawing, stride and construction props. The torso convention above still applies. In people.webp, the opaque walk cycle spans 63–64 rows at alpha 80, while the bench spans 54–57. Seated elders therefore use adult reference height. The pack handler already fills the frame. The standard bearer occupies about 48 rows beneath the flag. Apply the extra composite ratios only once. Newer sheets carry their own k.

Kingdom uses separate keep, village and bridge/mill bands. Existing routes stay inside their band. If adding a route across a band boundary, interpolate continuously between its calibrated endpoints. The tournament uses 12 plate units at y 261 plus .24 per unit toward the foreground. Benches use native gallery coordinates. Coast, Homestead and panorama retain route depth gradients with gains of 1.48, 1.65 and 1.32. The aliases use the same physical bodies before the camera transform.

`routePhase` integrates distance divided by local body height in each direction. Stationary work beats, travel speed, calendar and budgets remain unchanged. For the separate legacy freight cell, a ~25 px rear wheel at 1.3 gives a cycle distance of ~1.60 adult heights. See [1080p measurements and fixtures](../../reference/10F.5A/README.md).
