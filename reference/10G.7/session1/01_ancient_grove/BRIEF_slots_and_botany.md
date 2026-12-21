# Ancient Grove acrylic generation brief

Preparation package only. Nothing here has been generated or approved. The result needs owner visual approval before any file under `art/` changes.

## Deliverable requested from the generator
One lossless master painting, **exactly 1671 x 941 px, RGB, no alpha, no border, no frame, no text, no signature**. Do not resize or crop afterwards. Same composition as `01_master_plate_native_1671x941.png`.

## Style (what is missing today)
A fully painted **acrylic** look at the quality of the owner's Kingdom benchmark: visibly loaded, directional brushwork; layered, semi-opaque pigment glazes over underpainting; selective **impasto** on lit bark ridges, moss tops, stone edges and sunlit leaf clusters; deeply textured **oak bark**; thick **moss** in stippled and dabbed strokes; foliage built from individual leaf-mass strokes, not blur; **weathered stone** with chipped planes and lichen; **expressive dappled sunlight** (warm, broken shafts through the canopy onto moss, water and fern). Keep a calm, readable value structure: darkest values in the hollow and under the pool bank, brightest in the clearing and the light patches. Avoid photographic smoothness, airbrushed gradients, plastic sheen and uniform noise.

## Content to keep (composition)
Hollow oak with its arch opening and nest knot (left), the small cascade-stream running down from the distant clearing gap into the pool (centre to right), the fallen log with bracket fungi (right of centre), root masses, ferns, fungi, moss, leaf litter. No people, buildings, boats, signs, animals or added landmarks. Animals are code sprites: **paint the scene empty of animals**, including no birds, deer, fox, squirrel, owl, frogs, butterflies, dragonflies.

## Geometry preservation (hard requirements)
1. 1671 x 941, same orientation, no letterbox, no frame.
2. Every landmark in `geometry.json` and `03_landmark_correspondence_1671x941.jpg` stays within **2 px** of its current position: oak knot / nest (285,175), owl perch root (666,498), pond ripple origin (1060,569), fern (231,875), twig (938,94), seedling (592,772), bracket fungi (1167,449), dive entry to Ancient Spring (1211,640).
3. The stream path and the pool outline in `04_animation_occlusion_1671x941.jpg` stay the same shapes; water stays plausible under the code-drawn animation (no baked ripples, reflections of animals or foam lines).
4. The seven actor slots (deer gap, nest, squirrel limb and roots, owl, frog margin, butterfly bank, dragonfly open water) need unobstructed, plausible backdrops. The animals are drawn on top.
5. The four botany specimens are drawn at fixed attachments. The painted plate must have a quiet, soil or moss surface there, with no competing fern/twig/seedling/fungi shapes of the same size.
6. 21 canopy crowns (circles on `04_...jpg`) are sampled from the plate and swayed. Keep leaf masses at those sites as separate, readable clusters, with sky or dark gaps between them.
7. Keep the horizon and the clearing gap in the same place: the Grove is entered from the coast route and the dive point leads to Ancient Spring (`05_grove_to_spring_transition.jpg`).
8. Day lighting as in the current plate (warm light from the distant clearing and through the upper canopy; cool shade under the oak). Night, dusk and seasons are done in code.

## Existing sprites (restyle only if the owner approves; keep silhouettes and proportions)
`sheets/` holds the current wildlife and botany. They were painted to the old Grove. The owner has said wildlife and botany may be restyled to match the approved new painting. They are references for scale and placement here, not requests.

## Rollback and references
Original master `art/grove/hollow.png` (sha256 in `art/grove/approved.sha256`), current plate `art/acrylic/hollow.webp`, raw generation `art/acrylic/hollow.png`. Registration: see `../registration/README.md`: a new plate should be registered with the geometry gate, not with the old texture-retaining mask.

## Acceptance checks after generation (done by us, not the generator)
Size equals 1671 x 941; landmark edge shifts per `registration/register_plate.py`; slots and attachments render with the existing engine; Grove to Ancient Spring and coast transitions look continuous; owner approval of the look against the Kingdom benchmark.
