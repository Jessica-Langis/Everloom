# 10G.8 · Ancient Grove acrylic repaint — integration checkpoint

Status: **integrated on `claude/confident-tesla-o1jnpb`, not merged, not deployed.** The owner approved the supplied Ancient Grove repaint as the replacement candidate; this record covers its integration. Visual acceptance of the integrated result by the owner is still open (nothing here is marked as owner-accepted).

## 1. What was replaced, and the rollback

| Item | State |
|---|---|
| Production plate | `art/acrylic/hollow.webp` (WebP q98, 732 KB) and its lossless source `art/acrylic/hollow.png`, 1671 × 941 RGB |
| Source of the new plate | the supplied 1672 × 941 image, archived untouched as `reference/10G.8/archive/hollow_acrylic_v2_owner_candidate_1672x941.webp` (sha256 `b1784911…b4c9`). Only the **right-hand pixel column was removed** so the engine's 1671 × 941 native frame, every u800 conversion and every coordinate in this record stay valid. No filter, no resampling, no recolouring; the plate is the owner's pixels |
| Previous acrylic Grove plate | archived byte-for-byte: `reference/10G.8/archive/hollow_acrylic_v1.png` / `.webp`. **Rollback:** copy those two files back over `art/acrylic/hollow.*`, `git revert` the engine edits listed below (or check out their previous versions) |
| Original (first approved) painting | `art/grove/hollow.png`, untouched, still protected by `art/grove/approved.sha256` (checked) |
| One plate resident | `engine/artwork.mjs` still maps `hollow` to the single production file; the archive is not referenced by `artwork.mjs`, `build.py` or `sw.js` (checked). The built page embeds exactly one Grove image (base64 953 KB, was 1,117 KB) and is 164 KB smaller overall |

The older plate used a registration composite that kept the original pixels inside protected polygons (`art/acrylic/register.sh`). That composite cannot apply to a new composition, so the production plate is now the candidate itself. `register.sh` still lists the old `hollow` call; it is not run for this plate (see §6).

## 2. The composition changed, so the animation geometry changed

The repaint is a recomposition, not a re-skin. The creek that ran from the clearing into the pool is now a three-curtain waterfall over mossy lip rocks, the nest is a spiral knot high on the trunk, the hollow is a dark cavity at the trunk base, and the pool sits lower and wider. Everything the engine animates was re-registered to the new pixels. Full machine-readable record: `reference/10G.8/grove_geometry_v2.json`; overlays: `reference/10G.8/overlays/landmarks_v2.jpg`, `animation_v2.jpg`, `compare_old_new.jpg`.

### Landmark correspondence (native px, 1671 × 941)

| Landmark (10G.4A/10G.7 map) | Old | New | Note |
|---|---|---|---|
| Hollow oak knot / nest slot centre | 285, 175 | **425, 210** | spiral knot; the tit rises from its hole |
| Fern attachment | 231, 875 | 231, 875 | unchanged, lands in the lower-left ferns |
| Twig attachment | 938, 94 | 938, 94 | unchanged, at the foot of the limb among leaves |
| Seedling attachment | 592, 772 | 592, 772 | unchanged, leaf-litter floor |
| Bracket fungi attachment | 1167, 449 | **1400, 395** | top of the fallen log (the old spot is now the lip rocks) |
| Owl perch root | 666, 498 | **700, 680** | upper edge of the raised root at the water (old spot is now forest floor) |
| Pond ripple origin | 1060, 569 | **1215, 606** | foot of the central curtain |
| Dive entry to Ancient Spring | 1211, 640 | 1211, 640 | unchanged; open water 35 px below the shore line, in the reflected curtain |

### Pool, waterfall and creek
- **Pool shoreline** (new `grove.pool` and the clip in `woodwater.mjs`): `M665 600 … 670 683Z`, 134,092 px. Measured: 74.6 % of it is water or water reflection (hue test), the fall box is 43 % pale foam against 1.7 % for the pool surface, and the dive entry is inside it.
- **Waterfall:** lip y 478–490, foot y 585–605, x 1100–1310; five curtains (x 1142–1150, 1160–1200, 1200–1245, 1255–1285, 1290–1300); upstream ribbon y 462–472. Re-registered in `channels` (glints), `grove.stream` (current dashes), the `creek` and `pond` water marks in `engine/water.mjs` (also used by rain contact and night plankton light), mouth rings and inlet waves.
- **Floating leaves:** the repaint has no painted floating leaf to lift, so the two drifting oak leaves are now small vector silhouettes (same outlines and drift) on open water. The "repair under the lifted leaf" step was removed with them.
- **Surface glints** are clipped to the pool polygon; sun columns follow the reflected curtain (x ≈ 1205) and the golden reflection at x ≈ 905.

### Wildlife and occlusion (all under the same clip-slot mechanism)
| Actor | Re-registered to |
|---|---|
| Blue tit | knot hole (425, 257 − 19·lift), slot around the hole |
| Squirrel, limb | along the top of the oak limb, `y = 118 − .12 (x − 510)` |
| Squirrel, root | along the raised root, `y = 622 + .27 (x − 474)`, clip follows the root's top edge; cache/burial point uses the same line (`engine/succession.mjs`) |
| Chickadee | perch on the limb top, u800 (268,44)–(297,40) |
| Gray visitor (small visits) | root path re-sloped to the same root edge |
| Owl | perch (700, 680), slot follows the trunk's right silhouette so arrival and departure pass behind the trunk |
| Deer | far meadow strip, path x 890–1100 at y ≈ 428, clipped by the bank in front |
| Frog | bank on the root at (864, 714); landing line y 679 − 12·offset keeps the old leap rise (23 px) so the approved arc and splash timing are unchanged |
| Dragonfly | reed at (1545, 712), dip over the pool below the fall; slot over the pool and right bank |
| Butterfly | open ground and root crossing, y 660–800 |
| Kingfisher / small-visit butterfly | unchanged coordinates; both fall on open pool water |

**Ancient Spring coupling.** `engine/spring-survey.mjs` draws the Grove's deer, frog, dragonfly and butterfly in four shore windows of the Spring through a translate/scale from native Grove coordinates. Those four transforms were re-derived so each sprite keeps its former place in the Spring (verified: renders at the same world times differ from before only by 3–229 px). `reference/10G.4A/spec.py` needles were updated to the new values.

### Botany, canopy, ground
- **Canopy crowns:** the 21 moving crowns were re-sited on sunlit leaf clusters chosen where the engine's own colour test keeps most pixels (the new golden leaves would otherwise be rejected as "sky"); 19 canopy crowns plus 2 shrubs. All lie inside the survey. Disc-shaped sway is visible in a frame-difference render.
- **Understory sprites** (oak sprays, ferns, blades, light spots): the sprays that sat on the old far trunks, the sapling pair and one fern were moved onto the new bank and ground; the rest keep their coordinates because they already land on foliage.
- **Ground ecology** (litter beds, moss/fern pockets, fungi shelves, seedling slots, traces survey): zones and anchors moved onto the leaf-litter floor, the meadow strip and the fern margin; the traces `cut` now excludes the trunk, and the second ground polygon (it covered the new waterfall) was replaced by the meadow strip.
- **Framing:** the "Falls through the leaves" composition point now looks at the fall (575, 235 u800).

## 3. Validation actually run

Renders: `reference/10G.8/renders/` — 1920 × 1080 review frames of the integrated build for **day, sunset, night, rain, spring, summer, autumn, winter, snow**, plus `grove_actors_sheet.jpg` (14 crops: frog on the bank and mid-leap, dragonfly at the reed and dipping, butterfly, deer, owl at night, tit in the knot, squirrel on root and limb, chickadee, gray visitor, kingfisher, small-visit butterfly). `renders/people.json`: **no person in any of the 23 renders**.

Checks: `python3 reference/10G.8/check.py` (61 checks) — plate size, candidate provenance, archive hashes, original untouched, one resident plate, every recorded geometry string present in the engine, old literals gone, 21 crowns inside the survey, pixel measurements above, evidence files present, humans false. Also run and passing after the changes: `reference/10G.4A/check.py` (177), `10G.4B/check.py` (39), `10G.7/check.py` (97), `10G.3C/check.py`.

What the renders show (observed, not asserted by a test): the water marks, glints and rings stay inside the pool; the fall reads as a fall with streaks and foam; the owl stands on the root at the water edge at night; the deer walks the meadow behind the bank; the tit sits in the knot hole; the squirrel runs the root and the limb; frame-difference of two wind samples shows only the crowns, light shafts, pool, fall and attached sprites moving, with the trunk static.

Seasons: the Grove has no seasonal repaint layers (it never did); seasonal and weather behaviour comes from the crowns, ground ecology, water and precipitation passes, all unchanged in code. Mean frame difference winter vs day is 3.0 (3.8 before) and autumn vs day 3.5 (3.8 before): behaviour present, somewhat weaker on the paler new foliage.

Tests (node sweep over 47 files: 292 pass / 10 fail, all failures baseline; re-run after the edits: frog 3/3, dragonfly 5/5, pool 4/4, owl 0/2 baseline; reference checks 10G.8=68, 4A=177, 4B=39, 6=27, 7=97 pass, 3C and 4B.1 pass); `art/animals/{frog,dragonfly,owl}.test.mjs` encode plate coordinates and were updated to the new registration (frog window = the frog slot bbox, reed 1545/712, perch 700/680). Failures that pre-date this work and were left alone: two owl tests (`owl dusk visits…`, `owl enters from cover…`), `engine/clock.test.mjs` pacing-factor test, and `memory.test` / `settlements` / `intelligence` (known baseline).

## 4. Geometry differences the pond approach and Ancient Spring repaints must reflect

Both plates already sit in the same family (pool, waterfall at the right, oak at the left). Required changes to the *briefs* for the next session; the masters stay as they are until repainted.

| Feature | Approved Grove | Pond approach today | Ancient Spring today | Instruction |
|---|---|---|---|---|
| Waterfall | three main curtains plus two slim, lip at 51 % height, foot at 64 %, spans 66–78 % of the width, falling over mossy lip rocks into the pool | falls at 68–91 % of the width, upper right | cascade at about 48–63 % of the width, centre left | pond approach: keep at right, make it the same three-curtain drop over mossy lip rocks. **Spring: move the surface cascade right to about 66–78 % of the width** so the descent stays under the fall |
| Dive entry | 72.5 % across, 68 % down, directly under the foot of the central curtain | the plate the player descends through | surface above the entry | the pond approach's open water must sit under the fall at ≈ 72 % across; Spring surface calm and open there |
| Pool | left shore at 40 % of the width, shore line at 64 % of the height, bottom at ≈ 82 %, golden reflections of the clearing and canopy, no lilies | has lily pads and flowers | has lily pads and roots | lilies belong to the approach and the Spring only (the Grove has none); keep their positions in those plates, but reflect the Grove's golden/jade water and a right-hand reflected curtain column |
| Left bank | huge oak with root crossing the foreground, mossy mound at the shore, orange leaf-litter floor | oak at left | roots at left | same oak language; litter orange, bark orange-umber |
| Far bank | mossy lip boulders at 40–60 % and 90–100 %, fallen log across the upper right, clearing meadow behind | boulders and cascade | boulders at both ends | keep both boulder groups; add no log (it is out of view in these plates) |
| Light | warm light from the centre-back clearing, golden oak leaves overhead, cool jade water | warm light | shafts from above | golden-yellow leaves, jade-teal water with gold reflections, orange litter; stroke scale as the Grove |
| Wildlife | frog on the root at the water edge, dragonfly on a reed at the lower right, owl on the root | n/a | Grove sprites appear in four shore windows (kept in place, §2) | keep the lower-right reed (≈ 92 % across, 76 % down in Grove terms) and a root/moss bank at the left of the shore |

Do not repaint anything the Spring engine draws (lilies/reeds/rushes sprites at fixed anchors, caustics, fish).

## 5. Unresolved or flagged
1. **Sprite style.** `botany.png` specimens (oak sprays, ferns, brackets, seedling, twig) are still the earlier, smoother sprite art. On the impasto plate the sprays read slightly finer than the painted leaves and the animated fern doubles the painted one. They keep working and were re-sited, but a future impasto sprite pass (the 10G.6 woodland library could supply it) would match better. Owner decision.
2. **Floating leaves** are flat vector silhouettes; they read acceptably in the frames but are not painterly.
3. **Frame-edge column:** the candidate was 1672 px wide; one right-hand column was cropped (see §1). If the owner prefers the full width, every coordinate in the engine would need a global scale of 1672/1671; not done.
4. **Light shafts and mist pockets** in `engine/atmosphere.mjs` and `engine/canopy.mjs` (mist pockets, motes) were not re-sited; they sit in the canopy gaps and over the clearing, where the new painting also has gaps, and no artifact was seen in the renders, but they were not separately optimised.
5. `art/acrylic/register.sh` still contains the old `hollow` composite line; running it would overwrite the new plate. Left untouched deliberately; do not run it for `hollow`.
6. The 10G.4A audit's Grove annotations (`spec.py` entries for `hollow`) describe the superseded plate and are skipped by its drift guard; the live values are guarded by `reference/10G.8/check.py`.
7. Pre-existing failing tests listed in §3 were not touched.

## 6. Files changed
Production: `art/acrylic/hollow.{png,webp}`; `art/grove/{layers,woodwater,understory,pool,owl}.mjs`; `art/animals/{frog,dragonfly,visitors}.mjs`; `engine/{water,canopy,ground,continuity,succession,traces,small-visits,navigation,spring-survey}.mjs`.
Tests: `art/animals/{frog,dragonfly,owl}.test.mjs` (coordinates only).
Records and tools: `reference/10G.8/` (archive, geometry, integrate.py, check.py, overlays, renders, render scripts), this file, `reference/production_allowlist.json` (stage `10G.8`), `reference/10G.4A/{check.py,spec.py,registry.json}` (superseded-plate handling, Spring needles, regenerated registry), `reference/10G.7/check.py` (Grove master compared with the archive).
