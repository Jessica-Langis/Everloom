# 10F.5B.1 · Visual review

The owner’s night views locate the cliff impacts, the mill behind the bridge, the exposed cottage steps, the village steeple and the high keep. These are matched developer renders of those locations. No owner sign-off is implied.

| Compare | Before | After |
|---|---|---|
| Western hillside | [Day](tapestry-day-before.jpg) · [Night](tapestry-night-before.jpg) | [Day](tapestry-day-after.jpg) · [Night](tapestry-night-after.jpg) |
| Untamed Coast | [Day](coast-day-before.jpg) · [Night](coast-night-before.jpg) | [Day](coast-day-after.jpg) · [Night](coast-night-after.jpg) |
| Restore Prosperity | [Mill and roof](coast-restored-before.jpg) | [Mill and roof](coast-restored-after.jpg) |
| Structural change | [Damage](coast-damage-before.jpg) · [Work](coast-restoring-before.jpg) · [Abandoned](coast-abandoned-before.jpg) | [Damage](coast-damage-after.jpg) · [Work](coast-restoring-after.jpg) · [Abandoned](coast-abandoned-after.jpg) |
| Forgotten Homestead | [Day](homestead-day-before.jpg) · [Night](homestead-night-before.jpg) | [Day](homestead-day-after.jpg) · [Night](homestead-night-after.jpg) |
| Whole Tapestry | [Day](overview-day-before.jpg) · [Night](overview-night-before.jpg) | [Day](overview-day-after.jpg) · [Night](overview-night-after.jpg) |
| Village and castle | [East](east-day-before.jpg) · [Kingdom](kingdom-day-before.jpg) · [Night](kingdom-night-before.jpg) | [East](east-day-after.jpg) · [Kingdom](kingdom-day-after.jpg) · [Night](kingdom-night-after.jpg) |
| Approach at half mix | [Coast](tapestry-coast-mid-before.jpg) · [Yard](coast-homestead-mid-before.jpg) | [Coast](tapestry-coast-mid-after.jpg) · [Yard](coast-homestead-mid-after.jpg) |

[Watch the cliff breakers](cliff-surf.mp4). Top is d7e9f75, bottom is corrected. This five-second diagnostic isolates the Coast sea layer on the native Fold, cropped at (170,154) to 350 × 120 painting pixels and displayed at double size. At 20 fps, frame j samples t = 89000 + j/20 with wind = 0.57 + 0.08 sin(0.8 j/20). This deliberately exercises a mature clock under changing wind. The original jumps between distant impacts. The corrected toe advances and withdraws continuously. Across 99 frame pairs, peak mean absolute grayscale change fell from 1.26 to 0.47 on a 0–255 scale. This measures this particular fixture only.

## Reproduction

Chromium, packaged renderer at 1920 × 1080 without borders. Fresh world at epoch zero, seed 45, default speed. Advance once to 3000 seconds for day or 11000 for evening. Use observe and render by destination ID. For transitions use composeTrip at mix 0.5 with alignment enabled. Static pairs use JPEG quality 0.93. The original reference is d7e9f75. The revised renderer is d05c0cc.

The comparison fixtures override all settlement eras with fall, abandonment or restoration, occupancy and population with 0.6 or zero when vacant, and habitation with 0.48. Building occupancy follows vacancy. Set fold.* component condition to 0.39, 0.16 or 0.62 respectively. Work uses a 40-hour repair order for 0.6, halfway complete. Restored calls the production restoreProsperity on the vacant fixture before observation. These are synthetic structural probes, independent of saved histories. See also the abandonment pairs for the [Western hillside](tapestry-abandoned-after.jpg) and [yard](homestead-abandoned-after.jpg).

## Survey and limits

* The original slope again conceals the lower cottage. Windows and smoke follow the remaining openings. The native mill arch, parapet, piers and door are intact. Restored atlas rectangles obscured the windows and added false joints. The wheel, morning flour route and descending lane meet on the landward side. No route changes. A small dark tile line remains on the Western roof at high magnification. Temporary wall and bridge work marks still have sharper edges than the stone.
* In the yard the seated resident, hen and hare sit on the ground. The canopy frames the chimney, the gate opens onto the path and both evening lights sit inside windows. Day, night and abandoned close-ups matched pixel for pixel. No scale or household changes.
* On the master the village lies left of the river, upstream bridge and lists. A second crossing is downstream. A windmill stands on the right ridge. Kingdom retains the raised keep, left village, central lists and descending water, but shows a prominent spire among the roofs, a broad multi-arch crossing and a right-bank waterwheel. The master has many red pointed turrets around a tall central group. Kingdom shows a dominant square keep and lower crenellated rounds. Tower counts cannot be mapped one to one through occlusion. The Tournament view looks back past the rail and tents toward the same high ground. These inconsistencies span skyline, banks and approach roads. Preserve the eastern composition and require an artist survey before changing silhouettes. Kingdom day and night matched pixel for pixel. The eastern foreground lost the stray Western plume and glow at the lower edge.
* Reviewed day and night for all ten destinations, including Tournament, Grove, split-level Spring and submerged Sanctuary. Also sampled Coast to Sanctuary, Grove to Spring and East to Kingdom dissolves. No additional major detached falls, duplicate figures, floating ships or exposed frame edges stood out in those samples. The ocean approach belongs to Coast and Sanctuary. The underwater and woodland scenes remain uninhabited by people.
* Still frames cannot certify every visitor, gait, season, weather transition, navigation interruption or resume. Only cliff motion received a timed comparison. No television performance or owner acceptance claim.
