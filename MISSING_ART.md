# Missing artwork register (10F.1)

Priority: H blocks Golden Age acceptance, M improves it, L later. "Considered" is what exists and was rejected.

| # | Scene / component | Considered | Why insufficient | Required artwork | Perspective, light, scale | Pri | Blocks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Homestead base plate (all Homestead and Coast views of the cottage) | Current plate (baked ivy, roof holes); owner reference `art/candidates/homestead/established-plate.webp` | Current plate shows ruin even when the Fold is established. Reference does not register with the current plate (doubled roof and chimney) | Either an established-state repaint of the **current** plate, same camera, same anchors, or an owner-approved replacement plate with re-surveyed anchors | Same camera as the approved plate; 1743 x 902 or larger; day lighting that night grading can darken | H | Yes for the Homestead |
| 2 | Homestead close-up inhabitants (gardener, household) | `people.webp` cells | A 64-unit sprite at door height (about 60 logical px) is upscaled about 2.3x and reads soft beside the 4K painting | A 3x resolution adult sheet: walk, hoe, water, carry | Door height about 73 logical px, warm afternoon light | M | No |
| 3 | Tournament mounted knights at close zoom | `rider` cells in `people.webp` | Proportion is correct (1.35 x adult) but rendered only during events and not reviewed live | Optional higher-resolution rider sheet | Tournament ground plane `tournamentAdult(y)` | L | No |
| 4 | Coast cottage window and chimney in Coast and Panorama | Existing plate | The windows are about 3 px or hidden; smoke only | Nothing required; light is procedural | n/a | L | No |
| 5 | Blacksmith with unbaked forge; stable and livestock handlers | 10E leftovers | The only smith art has a baked forge | Smith and handler sheets with separate props | Kingdom lane scale (adult 7-10 units) | M | No (10F.2) |
| 6 | Coast and Panorama maritime workers (fishers, quay hands) | None | No sheets, and the plates carry no landing | A fisher and quay-worker set and a surveyed landing | Coast native 1672 x 941, adults about 6-8 logical px | M | No (10F.2) |
| 7 | Spectator standing poses | `watch`, `clap`, `cheer` | Spectators sit; standing variants for the lists rail are missing | Standing watch/cheer cycle at gallery scale | Tournament plane, 9-11 units | L | No |
| 8 | Kingdom wall patrols at larger scale | `guards.webp` | Wall figures are about 5-6.5 units; legible but small at TV distance | Optional larger wall-top set | Kingdom wall plane | L | No |

Rejected sources: Six Stages of a Medieval Cottage (soft 3D render, different pitch, chimney and porch) and the Homestead reference plate above (does not register).
