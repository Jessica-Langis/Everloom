## Scene drawing glitches

Branch: `claude/scene-glitches`, from `claude/shoreline-destinations` (d4de1fd). Local only.

Completed: East sky seam (the eastern painting now takes its blue from the panorama wash); smear above the Homestead roof (cottage cut-out rim trimmed); mirrored band and dashed line at the top of the Sunken Sanctuary (the 9:5 art now fills the frame, a 1% stretch); wide-view sea dashes (tapered crests, broken surf); Spring petals reshaped and softened; Ocean foam kept off standing rocks; smaller splash dots under the falls.

Remaining: two faint thin lines beside the near sail boat in the wide views; present before this work, source not found. Sprite blending, paint styles and season agreement were not in this assignment.

Validation: before and after renders compared by eye; affected tests run. Full suite, a real TV and live motion not checked. Owner visual approval pending.

## Shoreline destinations restored | claude/shoreline-destinations | visual review

Built on claude/impasto-clouds (cloud art) and the horse commit; merge those first. Not pushed.

Recovered art (unchanged, already packaged): Ocean Shoreline is art.shorelineApproach (restored original with 10G.7 selective acrylic relief, built by shorelinePainting); Spring Shoreline is art.pondApproach (pondPainting). art.surfApproach was not made a destination: it is a half-submerged frame made for the retired waterline passage. surfacePassage stays in underwater.mjs, unused by live navigation as before.

engine/shoreline.mjs holds both views and their painter. Water, kelp and foliage move by resampling the painting's own pixels inside surveyed regions; clouds (ocean), rain rings, rainbow, night, sound and saved world weather are shared. No navigation.mjs change: shoreline trips use the ordinary 3.6 s and 6.4 s dissolves. The two views are appended (indices 10, 11). Water views gain `shore`, so the director may enter and leave them from the shoreline or the landscape. Down/Up step landscape, shoreline, water; keys - and = select the shorelines.

Also fixes core.test route encoding, which was ambiguous past ten views. The director reachability test that failed after the horse commit passes with twelve views.

Limits: surveyed regions are hand traced; seasons are a light grade with drifting petals or leaves and snow, not repainted foliage; the ocean cliffs keep their painted gulls still (a distant heron flies instead); no destination persistence exists in the app, so none was added. Ocean polish: the haze beside the large sea stack was a rectangular rock-texture pass in shorelinePainting, now clipped to the rock. Wave, foam, falls and petal rates no longer depend on weather, which moved motion already in progress; a test covers it. Weed patches need no outline clip and foam flecks fill in batches (about 41 ms a frame draw-only, Coast about 47 in the same run; earlier 51 and 44). Coast headlandSurf does not have the rate fault: d05c0cc fixed it, and immersion.test covers it.

Evidence: ../review/shoreline-destinations/.

## Pasture horses no longer turn | claude/shoreline-clouds | visual review

The turn frames (art/details) did not match the walking sheets' colours. Horses now
enter from behind painted scenery, graze on open lawn and leave behind other scenery,
one direction per visit, in the Kingdom and Tournament views. Ecology uses mirrored
positions for right-to-left visits and leaves no trail wear at the hidden ends.
63 targeted tests passed, then all 41 intelligence and settlements tests after the
commit. Tapestry hill herd turns are unchanged. No deployment.

## Shoreline cloud consistency | claude/shoreline-clouds | visual review

Removed the three cloud-sheet stamps (shoreCloud, shoreBand), which covered only
part of the sky. cloudBrushwork in renderer.mjs paints one impasto pass over the
whole bank. Compared camera positions .065 to .86; four other views pixel-identical.
No deployment.

## Shoreline Approach | local visual review

The 10G.7 shoreline mock matches art/journeys/shorelineApproach.webp in RGB. Restored the original foam, sand and reflections with selective acrylic rock, cliff, cloud and surf relief. No wave motion edits. Edge 1920x1080 matched camera positions .065, .22, .37, .56 and .86, seed 17 at 608400 ms. The fully submerged frame, Grove, Spring and Sanctuary matched d78c079. 27 targeted tests passed, 129 previous assets unchanged. No TV or endurance sweep. No deployment.

## Pond Approach | local visual review

The Session 1B 1672 x 941 mock matches art/journeys/pondApproach.webp in RGB. Used as the baseline for pondPainting with registered acrylic accents and oak, boulder and cascade sheet relief. No wave, camera or wildlife changes. Matched Edge frames at u=0, .48 and .94, 1920x1080, seed 17 at 608400 ms. Grove, Spring and Sanctuary matched aa45000. 45 targeted tests passed. All 126 previous embedded images identical. No endurance or TV sweep. No deployment.

## Sunken Sanctuary | local visual review

Used the registered original Impasto Sunken Ruins Underwater via art/depths/ruins.webp. Matched the source PNG to the Art Library archive. Quieted open light shafts and sand while retaining the acrylic rocks, coral and ruins. No water motion changes. Edge 1920x1080 at 608400 ms seed 17, protected samples and six other cameras matched e387f32. 26 targeted tests passed, all 125 prior payloads identical. No endurance or TV sweep. No deployment.

## Ancient Spring | local visual review

Original art/depths/ancientSpring.webp matches the archived pre-acrylic RGB. Used it selectively in the light, understory, pool, tunnel and bed. Kept acrylic rocks, bark, roots, waterfall and continuous open-water beams to avoid old rectangular fish-removal marks. No changes to water motion. Edge 1920x1080 at 608400 ms seed 17, protected samples and five other cameras matched 9a98ea3. 26 targeted tests passed. All 124 prior payloads identical. No full seasonal or endurance sweep. No deployment.

## Tournament Grounds | local visual review

The original Sunlit Medieval Tournament Valley.png matches the Art Library backup. Reviewed Moonlit Medieval Tournament Grounds as a lighting reference. tournamentPainting retains registered acrylic clouds, bark, rocks, roofs, masonry and water. 23 targeted tests passed. Edge 1920x1080 at 608400 ms seed 17. Western, Grove, Kingdom and Homestead frames matched ffc6603. All 123 prior embedded assets identical. No endurance, TV or full seasonal sweep. No deployment.

After the art updates, review all bodies of water. Owner requests more visible wave activity at the foot of the distant Homestead cliffs, beyond the gate. No wave changes this pass.

## Homestead source restoration | local visual review

Replaced the right cutout and both edge treatments with native art/homestead/acrylic/paint.png. Retained registered left eaves, gate and yard. See homesteadMaterials in renderer.mjs for 10G.4B oak rust, fieldstone large and shingle moss relief. Compared Sunlit Cottage Garden by the Bay and Restored Cottage by the Sea. Local Edge daylight and forced rain at 1920x1080, 42 targeted tests, package digest and unchanged unrelated embedded assets checked. No seasonal or TV sweep. Rollback a8558db.

## Homestead right gable | local review

Feathered the replacement backdrop from the eave through ivy to the garden wall. Compared Edge dry and forced rain frames against 3324967. Changes confined to the right gable area. No deployment.

## Homestead follow-up | local visual review

Against 825c604, soften lawn relief and add sparse tapered strokes at decode.
Blend the replacement chimney surround into the underlying sky and foliage.
Edge 1920x1080 matched dry and forced rain frames, seed 17, 608400 ms.
Verified sample masonry and package digest. 37 targeted tests passed.
No seasonal sweep, TV or endurance check. No deployment.

## Forgotten Homestead | codex/grove-brushwork | visual review

Softened selected meadow strokes, pond reflections, foliage and distant slopes.
Kept the original yard asset. Compare against b596c9e. 37 targeted tests
passed before narrowing the foliage selections. Final Edge 1920x1080 check
(seed 17, 608400 ms) matched sampled masonry, shingles, roots, trunks and sky.
Western, Grove and Kingdom frames identical. Package digest verified.
No seasonal or endurance sweep. Local only.

## Forgotten Kingdom and wildlife | codex/grove-brushwork | visual review

32def90 restores UTF-8 in the standalone package and softens selected
Kingdom foliage, mountain slopes and reflections. Preserve impasto brickwork,
roof shingles, bark, rocks, clouds and falls. 34 targeted checks passed before
final feathering. Final Edge comparison at seed 17, 608400 ms matched the
Grove, Homestead and Western frames and sampled castle and bridge regions.

Wildlife follows separately. Homestead deer cross the meadow once with
feeding and resting stops. Grove squirrel uses the painted root from the
hollow with a wider slot and shared paw coordinates for buried nuts.
33 targeted tests passed. Checked ten Edge frames at seed 1, deer block 0
and squirrel block 9. Verified replay controls and embedded artwork identity.
No full endurance, TV or seasonal sweep. No deployment.

## Ancient Grove | codex/grove-brushwork | awaiting visual review

Grove only. Keep impasto bark, roots, rocks, falls, roof shingles and clouds.
At decode, groveBrushwork softens selected foliage and open water before
animation samples are cut. All embedded art is identical to 8b94396.
21 targeted Node checks passed (refinement, whole, water, lighting).
Edge 1920x1080, seed 17, t=608400. Western and Homestead frames identical.
Sampled oak, root, rock and falls regions unchanged. Package digest verified.
No endurance, TV, startup timing or seasonal sweep. No production deployment.

## Remaining acrylic cleanup | codex/remaining-acrylic | awaiting owner review

Based on main at 48cce47. The approval and deployment recorded below cover
the earlier release only. Hold this candidate for visual approval.

- Ancient Grove, Forgotten Kingdom and Tournament Grounds. Retained the
  established silhouettes and restored local leaf, bark, masonry, bridge,
  grass and water detail. The earlier foliage sharpening emphasized tiny
  edges. The first broad pass obscured some leaf veins, so the final blend
  retains more of the approved drawing along veins, forks and painted rims.
- Ancient Spring and Sunken Sanctuary. Restrained root, stone, reef shelf
  and pool work follows existing painted planes. No changes to the moving
  waterline, arch openings, kelp sprites, school masks or occlusion logic.
- Pond, Shoreline and Surf approaches. Selective treatment of reflections,
  trunks, rocks, sand, wave faces, foam and submerged masonry. The shoreline
  still has some finer photographic detail outside the painted areas. Review
  the cliff and wet sand in particular. No full-scene regeneration.
- Run python -X utf8 reference/refinement/finish.py from repo root. The
  script reuses knife.py, material.py, extend.py and library pieces. Eight
  derivative WebPs in art/acrylic/details are routed by engine/artwork.mjs.
  Source paintings, camera, animation, lighting and simulation code unchanged.
  Restore by reverting this branch's cleanup commit.
- Save prior index.html, run python engine/build.py . then
  python engine/keep_embedded.py . PATH_TO_COPY hollow kingdom tournament ancientSpring sunkenSanctuary pondApproach shorelineApproach surfApproach
  Verified 111 other embedded payloads identical. The rebuilt index.html
  (49,899,471 bytes, LF) matches the sw.js SHA-256 declaration
  244cf3b11ec7e9192de33caf7a2c79a98490299ed0d5f692bf7e154dcb3ac623.
- 38 Node tests passed including original-grid and reef registration guards
  in engine/whole.test.mjs and engine/reef.test.mjs. Matched Edge daylight
  renders at 1920 x 1080, seed 1, t=608400. The first default canvas run
  flagged an East PNG hash difference. Rechecked both packages with
  willReadFrequently enabled. Only the eight intended frames changed.
  Western, Whole, East, Coast and Homestead matched, including a direct
  Eastern RGB comparison. No change to their embedded assets.
- 48 additional nonblank render checks across the eight targets at midnight,
  storm, snow, sunset, mist and storm at night. No browser errors. Delivered
  a separate slider gallery with matched JPEG previews. TV playback,
  endurance and exhaustive seasonal coverage were not tested in this pass.


## Acrylic restoration | Approved and live on GitHub Pages

The owner approved all four scenes. [PR #31](https://github.com/Jessica-Langis/Everloom/pull/31)
merged `codex/western-acrylic` into `main` at `62b46f3`. The release includes
Western benchmark `49a2a4a` and extension `520bbb3`.

| Updated scene | Cleanup |
| --- | --- |
| Western Realm | Homestead oaks, Ancient Grove canopy, meadow strokes, masonry and riverbanks |
| Whole Tapestry | Shared panorama paint and the transition into the foreground meadow |
| Eastern Tapestry | Grove overlap, castle and village materials, bridges, river edges and slopes |
| Untamed Coast | Oak branches, cottage roof, mill, stone bridge, reeds and grass across all four seasons |

The Forgotten Homestead close-up remains the unchanged style reference.
The Grove canopy work applies to the landscape views only.

### Release checks on the merged package

- All 164 Edge render checks passed across the four cameras at 1920 x 1080.
  The 41 conditions per camera included 29 evenly spaced samples through a
  full seasonal cycle and rollover. Representative frames were reviewed visually.
- Checked natural midnight, sunrise, daylight, sunset, night lighting, mist,
  rain, storm, mixed precipitation and snow. Storm and snow also ran with
  the night lighting override. No browser errors or failed frame checks.
- All 28 automated tests passed across night, nightwatch, lighting, environment,
  cloud shadows, Whole Tapestry, grass and water. TV playback, frame timing
  and endurance were outside this release check.

### Deployment verification

[GitHub Pages](https://jessica-langis.github.io/Everloom/) served HTTP 200 for
the site root, `index.html` and `sw.js`. Both HTML responses matched the merged
package byte for byte (48,576,820 bytes). The live service worker also matched
the committed file and declared the same HTML SHA-256.

`515c523f3949b30279d3cd9a9b8819994748e8cd6f18cc4247d563b7b1be4096`

## Whole Tapestry, Eastern Tapestry and Untamed Coast | Approved extension

- The old registered drawings retain branch forks, masonry and river edges
  that were hidden by dense material stamps and accented by foliage sharpening.
  The Whole foreground had a second tuft pass over repeated grass sweeps.
  The Coast mill and bridge were also obscured outside the old protection mask.
  Recovered those features with the pinned source drawings and local paint.
- reference/refinement/extend.py writes six derivatives under art/acrylic/survey.
  Run python -X utf8 reference/refinement/extend.py from repo root with git
  history. Uses knife.py, material.py, 10G.4B and 10G.6. No new generation.
  The 884 x 724 eastern continuation starts at x=1288. The Whole plate uses
  the same paint above its own foreground blend. Coast shares stroke plans
  across four 1672 x 941 plates. The historical autumn input is normalized
  from 1671 wide as in the original pipeline. Winter omits leaf sprays.
- engine/artwork.mjs registers the plates. engine/kingdom.mjs joins both
  halves for pans and caches their opaque composite for overview transitions.
  engine/valley-motion.mjs samples moving leaves from the corresponding half.
  Existing season masks, live lighting, routes, wear, water and camera data
  are unchanged. Original artwork remains available. Revert this commit alone
  for the approved Western version.
- Save previous index.html, run python engine/build.py . then python
  engine/keep_embedded.py . PATH_TO_COPY easternPaint whole fold spring autumn winter
  Rebuilt index.html and sw.js. Verified SHA-256 of LF index.html
  515c523f3949b30279d3cd9a9b8819994748e8cd6f18cc4247d563b7b1be4096.
  113 existing embedded payloads identical, five replaced and one added.
- 65 Node checks passed including new engine/whole.test.mjs registration
  and zoom-cache checks, grass, homestead-art, lighting, whitewater,
  panorama-life, refinement, water and continuity. Edge packaged comparison
  using history_review state 0, seed 17 at 2383000. Western and Homestead
  canvas PNGs identical. All three requested views changed. Pan, overview
  zoom and Coast days 4, 8, 12, 17, 24 and 27 rendered without exceptions.
  Three matched full-resolution sliders delivered separately.

## Western Realm acrylic benchmark | Approved baseline at 49a2a4a

Based on 16f2143. The earlier handoff below describes the pre-benchmark state.
The original Coastal Castle Valley painting and registered acrylic PNG contain
clear branch forks, directional grass and distinct stone banks. The registered
8ce4dd3 WebP preserves them. The later knife and close-spaced tuft/leaf passes
obscure those shapes. Strength B increases the contrast of small flecks.
The same defects appear before live lighting or weather. No global lighting
change was justified. The moving crown cutouts did need the new paint source.

- Rebuild with python -X utf8 reference/refinement/western.py from repo root
  with git history available. Uses knife.healed, survey masks, directional
  groups of strokes, 10G.6 oak sprays and 10G.4B bark, tile, timber and stone.
  The new art/acrylic/western.webp starts at native panorama (0,0), 1288 x 724.
  The mill wheel stays clear. The original painting and all shared assets remain.
- engine/artwork.mjs registers the separate layer. engine/kingdom.mjs draws
  it below condition, water, animal, grass and light passes and fades it by
  camera position. engine/valley-motion.mjs matches moving leaf samples.
  Roll back by reverting the benchmark commit. For rebuilds keep a copy of
  index.html before python engine/build.py . and run
  python engine/keep_embedded.py . PATH_TO_COPY westernPaint afterwards.
- Rebuilt index.html and sw.js. SHA-256 of the LF package matches sw.js
  778776157f2c5b9312ea5d29a57e95d8b5ad04552fc8598a3ebdd650d8b93ca6.
  All 117 existing embedded payloads match. 49 Node checks passed across
  refinement, whole, whitewater, grass, lighting, homestead-art and panorama-life.
  Edge packaged history_review state 0, seed 17 at 2383000, 1920 x 1080,
  unframed. Western pixels changed. East, Whole, Coast and Homestead RGBA
  hashes matched the baseline. Matched slider delivered separately.

## Outstanding after 10H.3 refinement (recorded 2026-12-24, not started)

Constraints for any of this work: keep the approved paintings, and keep frame times at or near the
current medians (Coast about 36 ms, Kingdom 27 ms, Sanctuary 22 ms in the capture container).

Artwork (details in MISSING_ART.md):
1. Six-to-eight-frame creel carrier walk with alternating legs.
2. Three-quarter perspective smithy and stable art matching the Kingdom village.
3. Landmark-specific deterioration and reconstruction art.

Engineering:
- Shared foreground occlusion for inhabitants and props. Today only work stations get grass tucked
  over their feet (tuckFeet in engine/worksites.mjs); paintPeople figures get none, and neither is
  hidden by larger foreground plants.
- Placement: fixed stations, guard posts and building supplies are now checked (see below). Walkers
  from paintPeople still pass through them.
- Subtle forge light at night, baked or cheap to draw (no per-frame canvas filters).
- Landmark deterioration and reconstruction drawn from the existing civilization eras, once the art
  exists. No new simulation state.

## Original tapestry and Coast brief (2026-12-25, completed in PR #31)

Owner feedback: the north star is the Homestead scene (art/homestead/acrylic/yard.webp). Coast trees
(gallery/fold.png) look blotchy; the main tapestry (art/acrylic/panorama.webp, whole.webp) looks
wonky and repetitive. See the benchmark diagnosis above.
Constraint: keep the layout. People, animals, water and masks are positioned on the current
paintings. The app now loads sharpened copies from art/sharp (see art/sharp/sharpen.py), so new
paintings need that script re-run or engine/artwork.mjs repointed, then engine/build.py.

## Foliage sharpening (2026-12-25)

Branch: main. The owner chose strength B after before/after previews. art/sharp/sharpen.py writes
sharpened copies of 23 painted layers (vegetation hues only) to art/sharp; engine/artwork.mjs points
at them. Originals are unchanged: repoint artwork.mjs and rebuild to roll back. Sprite animals,
flowers and the underwater plant sprites were not sharpened. The Spring and Sanctuary views were
not screenshot-checked.

## Prop placement checks (2026-12-25)

Branch: main (owner asked for direct pushes). Hens moved from x 168 to 214 (they stood in the house-a
repair supplies) and guard post-a from x 541 to 522 (it stood inside the gate scaffold). A test in
engine/structural.test.mjs fails on overlaps between things that never move, using drawn width for
building supplies. Not covered: walkers passing through stations and supplies (left as is), and
hand-placed household and Homestead props.

## Audit fixes: freeze, double download, loading a copy

Branch claude/eloquent-ride-nkny97. A failed frame no longer stops the animation (engine/main.mjs).
The offline worker reuses the just-downloaded page from the browser cache when its bytes match
(engine/sw.js); private windows with a small cache still download twice. Settings has "Load a
copy"; the replaced world is kept under the `preimport` key. Validated: persistence tests and the
browser test. Not done: the reset control ARCHITECTURE mentions, and audit items 4 to 6.

## 10H.5 · Visual consistency and polish

Base: main 7d44791. Work branch: claude/eloquent-ride-nkny97.

| Area | Change |
|---|---|
| Homestead | Footing, overgrowth, shores and shutter layers added; loss shows when the house is empty, on all four perspectives (art/homestead/wear.py, engine/homestead-art.mjs) |
| Western waterwheel | New twelve-spoke impasto face on the Coast, panorama and tapestry mill (art/medieval/wheel-face.py) |
| Banners | Eleven hand-traced backgrounds rebuilt, so those cloths tear and vanish; five still only fade |
| Kingdom field | The floating field and plough decals are feathered and grounded (art/history/soften_ground.py, already applied: do not run it twice) |
| Dolphin | Arc with painted rise and dive glides |
| Audit | Faint lane ruts; abandoned crossings keep their stone; canopy cloth hollows no longer black squares; soft station shadows |

Protected: bridges stay whole, no humans in the Grove, Spring or Sanctuary, Homestead inhabitants
stay disabled. Deer and stable were inspected and left as they were. Not covered: the audit used
prosperity and abandonment in one season, with a night check of four views. Open observation, not
changed: the Grove's near oak sprigs are crisper than the painting behind them.
Missing artwork: [reference/10H5](reference/10H5/README.md).

## 10H.3 refinement · Sprites into the paint (2026-12-24)

Owner approved merge and publication.

- reference/artwork-library/impasto.py repaints every work-station and planting pose: per-scene
  colour (Kingdom golden, Coast muted olive-gold), brush dabs along the forms, raised paint, broken
  edges, a lit upper-left side. The earlier 22% desaturation and 12% darkening is gone.
- Run time (engine/worksites.mjs): cast shadow away from the sun that lengthens at dusk and fades at
  night, contact shadow, and blades of the plate drawn back over the feet.
- figures.py registers each pose sequence on its planted part (creel carrier drifted up to 14 px).
- Kingdom smithy, stable and hens moved from the meadow and riverbank to the village yard at villager
  scale. Kingdom era props sit on the path verge and yard; the flock moved clear of the oak; two
  Coast carts no longer overlap the field hands.
- Props now have two atlases (props, propsKingdom). No sprite was replaced with new artwork.

Not solved: at normal viewing size Kingdom figures are about 25 px tall, so brush texture mostly
reads as colour and light. Grass tucking does not hide feet behind larger foreground plants. The
creel carrier's four walk poses are close to one another. Night forge casts no glow.

## 10H.3 · Artwork integration (2026-12-24)

Base: main f02a6b5. Work branch: claude/bold-keller-i8vcqq. Per-sheet record:
reference/artwork-library/MATRIX.md. Atlases are rebuilt by planting.py and figures.py there.

| Stream | What changed |
|---|---|
| 10H.3B | 15 wind-moved clumps on the Coast close view (engine/planting.mjs). Oak boughs and clouds not added: existing motion already covers them |
| 10H.3C | Net caster, wading fisher, crate hand, creel carrier on the Coast (engine/worksites.mjs) |
| 10H.3D | Kingdom smithy, stable hands, hen keeper; Coast field hands, shepherd and flock. Migrant, guard and mounted-patrol atlases retained |
| 10H.3E | Era props from the replacement sheets: barricades, overgrown debris, rebuilding materials, mill goods |
| 10H.3F | Zoomed-out sky seam fixed (cloud shadow now reaches the revealed sky). Central-meadow deer seen grounded |

Limits, stated plainly:
- Placement is the Coast and Kingdom close views. The wider views do not show these figures or props.
- Homestead inhabitants stay disabled.
- Reduced motion: only the planting and work stations hold still. The rest of the app has never
  honoured the setting.
- Castle ruins, scaffolded walls, doors and houses are unused: they need matching repaints of the
  approved buildings.
- The small Western waterwheel is unchanged since 10H.2 and still crude at close zoom.
- Placement and scale were judged from captures by the implementer. Owner visual approval is pending.

## Artwork library expansion · first checkpoint (2026-12-24)

Done: all 49 sheets inventoried and classified (reference/artwork-library/MATRIX.md); the Sunken
Sanctuary dolphin restored with a twelve-pose cycle, behind the ruins, at the old rarity (shared slot
with shark and whale).

Checks: 384 tests run, 383 pass (the startup timing test fails as before). Frame times unchanged.

Not done: no civilization, vegetation or overlay artwork is integrated. The "Pending" rows in the
matrix need a sited placement, frame registration and grounding checks each.

## 10H.2 · Branch reconciliation and final corrections (2026-12-24)

Base: main d6d8e5d. Work branch: claude/bold-keller-i8vcqq. No branch was deleted.

| Branch | Unique change | Class | Reason |
|---|---|---|---|
| codex/western-waterwheel | 2ded560 moving mill wheel, Western/Whole | SUPERSEDED | main already turns that wheel (`fold.mill`) |
| codex/spectator-motion | 2ded560 (same commit) | SUPERSEDED | as above |
| codex/spectator-motion | 6e5f2fa seated figures stir, Tournament | KEEP | ported to engine/valley-motion.mjs |
| codex/spectator-motion | 6e5f2fa same, Kingdom | REJECT | its points fall on grass and fence marks, not figures |
| work | eadbbf6, 8d2d23b paused early 10H attempt | SUPERSEDED / REJECT | older art; would undo the lowered steeple |
| work | standing-stone note in 10G.4A/landmarks.json | KEEP | ported |
| claude/checkpoint-policy | 4482933 checkpoint rules for AGENTS.md, CLAUDE.md | NEEDS REVIEW | changes standing agent rules; owner decision, not merged |

Corrections: the Coast wheel draws the painted face again (the 10H.1 timber rebuild blurred it);
the small Western mill wheel takes clean spokes from the closer Coast painting; the Sanctuary
reef arch now sits on the sand (at 44% it read as a ghost frame); the East cloud clip follows the
oak crowns instead of cutting straight across them; both underwater backdrops are composed once
per canvas size (pixel-identical).

Performance (headless software rendering, median of 60 frames, both run orders):
Ancient Spring 22.1–24.2 ms → 16.3–16.6 ms. Sunken Sanctuary day 30.7–33.0 ms → 24.2–24.8 ms.
Costs one extra canvas-sized buffer per underwater view. Night was not benchmarked separately.

Startup test: `first observe` fails its 100 ms limit. The commit that added the test (38b4b13)
takes 204–250 ms cold in this container, the same as today, so this is environment-dependent,
not a regression. Repeat calls take about 2 ms. The threshold is unchanged.

Checks: no deer route or hill-herd sample falls on painted water (seeds 0–5). Deer seen grounded
in eight groups; the central-meadow capture showed none and was not re-shot.

Tests: 384 run, 383 pass (engine 353/354, other 30/30); the one failure is the startup test above.

Open: owner acceptance; TV check; dolphin artwork; checkpoint-policy decision.
Next: the supplemental artwork library assignment (four uploaded packages, not yet opened).

## 10A · Artwork preparation only

From 10B (a9054c5) plus 10C. Read [the asset map](art/evolution/README.md) and the [10C ledger](art/ARCHITECTURE.md#10c--natural-reclamation-ledger). Reclamation cells are in the history atlas and bound in engine/historical-art.mjs. 10D.1 (guards and castle activity) is done, see [10_PROGRESS.md](10_PROGRESS.md). 10D.2 is next. Two oversized legacy Merchant archives remain unverified.

# Assignment 7E — Field wildlife

Based on main 5fb7059 with 7D. Review branch codex/assignment-7e. No merge or deployment.

- The 96-pose atlas in art/field replaces the primary rabbit, hare and fox stamps. See art/field/README.md for the source archive, frame map and offline preparation. The original digging paw and gate and verge occlusion remain. Color adjustments affect individual stamps only.
- Homestead uses the existing hareLife rabbit track. A deterministic presentation choice per 330-second block gives a single adult, adult pair, adult with one kit or adult with two kits. Companions sample that same plan independently through the last landing. They do not add simulated residents or new visits. The rounder wild rabbit sheet supplies kit poses at reduced scale. The dedicated leveret sheet follows the panorama young flag.
- Gate frames 2 and 3 both lower the head to investigate. Gate visits remain independent of rabbit presence. The separate cabin hillside painter enlarges deer 20% about their footing and displays the first four stable identities from the older 3–6 animal plan. The 7D planner, its four-deer limit and 48-animal panorama cap are unchanged. Butterfly size, dragonfly wing visibility and firefly size received small local adjustments.
- Syntax checks and 34 focused wildlife checks passed. Offline Chromium exercised family poses, alarm and sprint, fox scent, panorama hares, leverets, foxes and deer, and Kingdom startup. All 79 previous embedded assets matched main. The added WebP matches the extracted file. Page and service worker digest c91a68e08efcf832e9ab149eee4fb042cd3586db3499f8df7e13c595290bb358. Owner TV acceptance remains open.

# Assignment 7D — Wildlife behavior

Based on main 54e204d including 7C. Branch `claude/assignment-7d`. No merge or deployment. Planner changes only; no artwork, painter, camera, renderer, lighting, UI, save or ecology change. All embedded image sources are untouched.

- **Homestead fox** (`art/fox/visit.mjs`): visits now vary. Most reach the gate, go alert and sniff. Some then explore a second spot along the fence, some hesitate, withdraw and return to the first scent, some simply pass. Entry and exit stay behind the post ends and the painter's fence-gap clip, so the fox cannot cross the fence. Appearance chance, dusk and night gating and the from/to contract used by continuity are unchanged. Fox visits are independent of rabbits.
- **Homestead rabbit** (`engine/hare-life.mjs`): the alarm now triggers as the fox approaches (lane 175–285) and an exposed rabbit retreats to the best cover on the side away from the fox, falling back to the old choice only when no such site exists. No pursuit or hunt.
- **Panorama herds** (`engine/panorama-life.mjs`, shared by Western, Eastern and Whole Tapestry, so positions agree across overlapping views): deer groups of 1, 2, 3 or 4; members start and finish each move on their own clocks (a waiting member stands alert, an early arrival grazes); one sentinel deer looks up more often; each member has its own graze/look rhythm; second grazing stops are likelier for groups of three or more, so groups travel, graze and resume; juveniles keep closer behind an adult. Every member still completes its departure beyond cover (tested).
- **Hares** in the panorama: solitary 60%, pairs 27%, families of three 13% with juveniles at the existing .68 scale. Foxes in the panorama pause at a second stop more often.
- **Everyday wildlife**: finch parties gain 8 points of chance (second flight type 8) with occasional singles or pairs; swallow parties may be singles. Daylight, weather and season gates and protected areas are unchanged.

Tests: 138 Node tests, 137 pass. The one failure, "manual selection holds indefinitely and resumed visits cover all depths", is the inherited frozen-scene manual-resume failure, identical on main. New tests cover fox variety and lane bounds, rabbit retreat direction, herd sizes, stagger, juveniles, sentinels and departures. One fixture moved: the `encounterAt('homestead',1,…)` expiry probe went from 38149 to 38152 because the longer fox investigation is still in progress at 38149. The assertion (`bonus === 0` once the encounter has ended) is unchanged. The 48-animal bound test forced the largest groups down to four deer and three hares. No browser checks were run for 7D.

Package: `python3 engine/build.py` output index.html SHA-256 2f4dfa237cf679f5cb0382d6db0db9bd630e9a3d20d2d0734329ab581db31815 (30210778 bytes). sw.js carries that digest (sw.js file SHA-256 f853160ae1f624fdb8d615ef442a34205a07213ef3beea11c4a4aaa2e080d2a1). Owner visual acceptance pending.

Deferred: director awareness for herd and fox/rabbit events (a lingering hook changed pinned director scenarios, so it needs its own pass), butterfly/dragonfly/insect activity, Homestead rabbit pairs and families, panorama fox/rabbit interaction.

# 7C visual corrections

Based on main 45f9c7a. The moving opaque banks previously covered the sky feather. All three panorama views now composite them beneath one color-matched join that tapers above the skyline. Sanctuary uses traveling caustic highlights and ray movement over fixed artwork. A small feathered water sample covers the painted school below the former strip effect. Chimney puffs rise before drifting. Grove chickadee, kingfisher and owl use local canopy and weather color adjustments before the night wash.

Changed modules passed syntax checks. Offline Chromium sampled all three panorama views and both directions between each pair with borders on and off, plus Sanctuary, Grove birds and mill views. All 79 embedded images match main. Package and worker SHA-256 match at 05a2aa29460320b2d02dc75c948b0d599fa9dc84b822228b44a57d93a17718ca. Owner acceptance pending.

# Assignment 7C — Immersion and presentation

Based on main 8bf4956 including 7B. Review branch codex/assignment-7c only. No merge or deployment.

- Both dives now follow the live land dissolve in reverse on ascent. The old approach plates remain packaged. Equal-width pans keep an exact 800-unit span so rounding cannot briefly activate the overview margins. Opaque sky banks and cabin crowns use bounded crops of the original panorama.
- The mills use projected paddles and fixed bearings. Check the Kingdom right wheel, Tournament left wheel and the tiny Western bridge wheel for residual baked edges. Check the bridge currents, Spring central channel, Sanctuary kelp over the turtle and surface refraction. The palomino uses a lighter five-cell frontal pivot. There is no isolated rear sequence.
- Larger hill groups are daytime visitors. The second feeding point stays inside the route. Smaller finch flocks leave capacity for deer and bird pairs. No new simulation, director code, save format or dependencies. Previous and Next wrap. Keyboard controls retain the existing order. Titles and named buttons are gone.

Syntax checks passed. Offline Chromium rendered all ten destinations and sampled the pan and both dives in both directions with borders off. All 79 embedded images match main. Module inclusion, WebP lengths and service worker digest verified. SHA-256 e1da024af57cb7560f79a3767f4f769990698596ad7f1308afac56d4e9b3aad9.

All 14 focused panorama and encounter checks passed after tuning. The inherited frozen-scene manual-resume check still reaches nine of ten destinations on both main and 7C. The long unattended test was stopped. Owner visual acceptance remains open. See BACKLOG.md for art and 7D follow-up.

# Assignment 7B — Wildlife animation and living habitats

Branch `codex/assignment-7b` starts at `08d3cd5`, the checked main head containing 7A and `a5351ea`. No merge or deployment. The repository supplied all artwork. Both external archives exceeded the transfer limit. See BACKLOG.md for the prioritized artwork list.

## Motion and occlusion

- Panorama ground visitors emerge through a clipped silhouette in the existing grass or terrain. Longer departures let the last follower reach cover. Foot positions now use the same lane while moving and feeding. Height follows the lane depth and the hare accounts for its doubled cel scale.
- Horses keep their heading while feeding, raise their heads and turn through the frontal detail frames before reversing. Both walk and grazing sheets face right. The close pasture pivot uses coat-specific sizing and offsets the follower gait. The castle and central lists remain protected.
- Swallows follow horizontal velocity. Herons and kingfishers use returning wing beats. Through-flights now cross the frame at full scale, hawks enter from above and kingfishers skim between banks. Landing herons approach from the nearer frame edge, turn while planted and leave by that edge. Foragers keep a stable heading through feeding and turn once on a return trip. Both pasture scales share the same measured detail-sheet height and hoof line. Fish break the waterline and leave a stationary ring at each contact.
- Sanctuary shoals pass behind larger visitors. The turtle crosses in either direction at a steady pace with a returning stroke and stable shell scale. The turtle crosses beyond the viewport without an interior polygon clip. It passes in front of the central kelp and behind two cached side-stalk masks. Run `python art/depths/prepare.py --mattes` to reproduce the six derived cutouts from the original WebPs. The existing rooted bands use separate sway rates and 40% more tip travel on long blades. Lighting, bed and border assets are unchanged.

## Activity and cost

Eligible chance changes only, in percentage points. Panorama foreground meadows, oak edges and far ridge gain five. Dry finch parties and fish rises gain six before environmental multipliers. Small visits at Coast, Grove, Homestead, Kingdom and panorama gain ten. The shared rail bird gains six at the edge of Tournament and Kingdom. Spring trout gain six and Sanctuary turtles seven. The Coast, Grove, Homestead and Kingdom use another 14 percentage points of previously idle opportunities for a crow, butterfly, sparrow and finch respectively. Tournament uses a separate seasonal butterfly visit confined to the left flower verge. Group size limits are unchanged. All existing daylight, weather and season restrictions remain. The final ground chance and plant frequency adjustments were made during the suite run.

The panorama still caps drawing at 48 animals and six new cels per frame. On a cold cache the painter reserves first builds for articulated species, then reuses an available pose of that species or draws a simple atlas frame directly. A fallback can briefly hold a pose or omit a contact shadow. Clipping replaces two foreground redraws. Horse transitions and turtle strokes use the shared pose buffer. Sanctuary adds two small foreground draws with masks computed at painter creation. No frame-rate claim. No director, save, UI or ecology changes.

## Verification

The offline Chromium smoke test loaded the standalone page with subrequests blocked. A temporary test hook in memory exercised panorama wildlife, both pasture scales, grazing and turning, and turtle passes in both directions. All 79 embedded WebP lengths and the service worker digest matched. The rebuilt index is 30,069,786 bytes with SHA-256 `eb0af199e4f2408c909e3d69afd63840de07fb0c721ea26ee595fb8d68a778b3`.

The follow-up passed 30 focused Node tests across panorama, continuity, encounters, water and wildlife clips. Chromium also exercised the five close-up routes and drew all ten visitors in a cold-cache sample with six cel builds.

The initial complete Node run passed 133 of 135 tests. Both failures reproduced independently on clean `08d3cd5`. Ground arrivals now taper from full eligibility at rain intensity .35 to 35% at .75. Active encounters finish normally. The targeted quiet-period and group-exit tests passed after this change. Across the regression sample of 5,148 daylight observations, the overview had 57 observations with at most one encounter, up from 37 on main. Mean encounters increased from 7.60 to 7.70.

The remaining failure is the existing manual-resume assertion in engine/core.test.mjs. The director visits nine of ten destinations in 500 ticks under a frozen scene. Director work remains out of scope. PC and television visual acceptance is open, especially for approximate foliage masks, crossing speeds on extended flights and pose changes between different horse sheets.

---

# Assignment 7A — The Living Landscape

Branch `claude/assignment-7a` from main b73c273. Not merged, not deployed. Owner visual, PC and TV acceptance is open. **No rendering has been visually verified in this assignment** (see "Unverified" below).

**What it adds.** Independent wildlife encounters across the three panorama views: Western Realm (`tapestry`), Eastern Tapestry (`east`) and Whole Tapestry (`overview`). They all read one plan set in panorama units (1350 × 450). The same animal is therefore in the same place at the same world time in all three views.

- `engine/panorama-life.mjs` (new, pure, Node-testable): habitat survey, protected areas, planners, poses, director interest.
- `engine/panorama-wildlife.mjs` (new): painter. It articulates each pose once with the existing painters into a small cached cel, then draws reductions.
- `engine/kingdom.mjs`: one call in the panorama branch, after the existing visitors and before the moving meadow and foreground grass, so grass blades overlap the animals. The night wash and fog still draw over the animals.
- `engine/moonlight.mjs`: four panorama firefly clusters (mill meadow, central meadow, lake shore, woodland edge) reuse the existing firefly code and its gating.
- `engine/destinations.mjs`, `engine/encounters.mjs`: director awareness (below).
- `engine/horses.mjs`: `horseCells` is now exported. No values changed.
- `art/flight/flight.webp` (new, 384 × 288, 91 KB lossless) and `art/flight/prepare.py`: the only imported artwork.
  - Source: "Medieval Bird Flight Sprite Sheet.png" from the owner's World.zip reference library, already cut out.
  - Six species rows (swallow, crow, barn owl, hawk, sparrow, goldfinch) in 64 × 48 cells.
  - One scale per species, so wingbeats do not pulse in size.
  - Registered in `engine/artwork.mjs` and `art/inventory.tsv`. No archive or unused image is committed.

**Habitat zones (17 ground routes, panorama units).** Route ends lie in cover, and animals fade in and out there.

| Area | Zones | Species |
|---|---|---|
| Coast and estuary | west-estuary, west-marsh | heron |
| Grassland | mill-meadow, central-meadow | hare, fox, deer |
| Hills and far fields | west-hills, far-ridge, east-fields | deer groups (1–5), fox |
| Woodland edges | grove-edge (deer leaving the upper wood), east-woods | deer, fox |
| Established oaks | west-oak, mid-oak | squirrel |
| Tall foreground grass | west-foreground, mid-foreground, east-foreground | hare, fox (the painting's own grass is re-laid over their feet) |
| Lake and river | east-island, east-shore | heron, deer drinking, fox |
| Pasture | east-pasture, beside the haystacks | bay and chestnut horses, 2–3 |

**Water and sky.**

- Fish rising, with a leap and rings, on the lake, estuary and tributary.
- A rare distant whale off the western headland: surfacing and blows.
- Kingfisher dashes along the river and lake.
- Herons travelling between coast, estuary, river and lake.
- Swallow parties hawking over meadows: warm season, day, dry.
- Crows over hills and cliff tops.
- Sparrow or goldfinch parties of 3–9 with bounding flight.
- A soaring hawk circling and drifting at five sky sites.
- A barn owl quartering the meadows at night.

**Behaviour.**

- Arrive from cover, feed, sometimes relocate, then depart. Departures go 60 % onward and 40 % back the way they came. There are occasional bursts (hares 30 %, deer 14 %).
- Group members keep fixed spacing and lanes.
- While feeding, each member shuffles on its own clock and alternates graze, look and rest independently. There is no synchronized pacing.
- Speeds and sizes scale with `perspective(y)` and a per-zone depth correction, relative to the existing hillside herd.
- Herons land and leave by air, and fish with a strike ring.

**Environmental gating (§10).**

- Daylight, through `visibleNight`: diurnal species withdraw through dusk, foxes rise at night, owls appear only in darkness, horses leave at dusk.
- Rain, through `rainfall`.
- Season, through the meadow phase: swallows only in summer, fewer hares and squirrels in winter.
- Assignments 6A and 6B are untouched. No new route feeds continuity, so there is no extra footprint, trail-wear or grazing pressure (a test pins this). No review bookmarks moved.

**Geographic continuity (§8).**

- All three panorama views share every encounter, coordinate for coordinate (tested).
- The existing hillside herd, rail-bird crossing and panorama butterfly are unchanged. New zones avoid them.
- I did not map new encounters into the Coast, Kingdom or Tournament close views. Their paintings have no surveyed correspondence to the panorama, and inventing one would break §8.

**Protected medieval spaces (§6).** Seven boxes keep ground wildlife out: the tournament lists, pavilions and spectator field; the tournament approach lane; the castle and its hill; both villages and bridges; the mill and its lane; and the valley cottage. Birds may overfly. Tests check routes and sampled animals against them. The Tournament close view gains nothing. The horses stay in the pasture east of the lists.

**Director awareness (§11), bounded.**

- `panoramaInterest` adds at most 0.12, comparable to the existing herd term, and is zero for a single ordinary encounter.
- Interest comes from 2 or more simultaneous encounters, a visible deer group moving, the hawk, heron flights, the whale and large flocks.
- `encounterAt` gives holds to the whale, hawk, heron flights, near deer groups and large flocks. Simultaneity raises the bonus but never extends a hold by itself.
- There is no tracking camera and no camera redesign. The existing owl-visit and all-depths director tests still pass unchanged.

**Activity and bounds (§5, §12).** Over three simulated days on seeds 1, 7 and 42:

- Whole panorama: about 5.8 simultaneous encounters by day and 3.3 by night.
- West half: about 3.1. East half: about 2.8.
- Quiet periods with 0–1 encounters still occur.
- Peak: 15 encounters and 37 animals.

The hard caps are 30 engines with one encounter each, at most 9 animals per encounter and 48 drawn animals.

**Performance.**

- Per frame the work is 30 cached `sample()` look-ups plus one `drawImage` per visible animal.
- Plans are computed once per block per engine. There is no per-frame history and no all-world simulation.
- About 110 cels (under 3 MB) are built on demand, at most 6 per frame. A not-yet-built pose skips that frame.
- Each foreground-grass animal costs two extra `drawImage` strips.
- Risk for 6D: up to about 48 extra `drawImage` calls per panorama frame, and a burst of cel builds on the first visit. Not benchmarked.

**Validation.**

- Node suite: 134/134 passed in one run after implementation (two pinned director tests failed earlier and were fixed in the encounter weighting, not in the tests).
- New `engine/panorama-life.test.mjs` (9 tests) covers:
  - habitat eligibility and route adherence;
  - protected areas;
  - day, night and season gating;
  - simultaneous encounters with quiet spells and an even spread across the painting;
  - bounded counts;
  - shared coordinates across the three views;
  - determinism and reconstruction after absences of up to 400 days;
  - no ecology coupling.
- Node stub-canvas smoke: about 37,000 painter frames across 3 seeds and every species and action, with no runtime errors (no pixels checked).
- Packaged build: `engine/build.py`, then `engine/keep_embedded.py … flight`. Every previously embedded image is byte-identical to main. Only `flight` is new and identical to `art/flight/flight.webp`. The bundle parses (`node --check`). index.html SHA-256 `bd9539214677aa942507b613b03f169367ad866fb66303d803e948d5b2c2d3f3`, matching `sw.js`.

**Unverified (owner review on PC and TV).** A headless Chromium startup probe was started twice and did not report before the owner asked to stop browser testing. **No screenshot, frame timing or in-browser error check exists for this branch.** In particular, check:

- sprite registration and facing, especially heron, fox and squirrel cels and the horse grazing flip;
- that animals sit on the painted ground at each route, with believable sizes;
- the foreground grass strip, which may show as a faint rectangle;
- whale clipping at the waterline;
- firefly cluster placement;
- flock legibility at overview scale;
- frame cost on the TV.

# Ocean journey correction

Based on 5697ad4. Coast ↔ Sanctuary uses a reversible 7.4-second zoom through the surveyed entry, shallows, surf and ruins. Soft openings blend the adjacent paintings. Only the waterline mask rises. Foam and nearby foliage have small depth offsets. Spring retains its existing path. Syntax, packaged build and worker digest passed. Owner visual review remains open for alignment and momentum in both directions.

# Adaptive border colors

Daylight now uses cached warm gold embroidery and blends into the existing emerald night treatment through the shared shade curve. Ancient Spring uses moss, muted turquoise and gold. Sunken Sanctuary uses teal, ocean blue and sea green. Border masks, dimensions and settings are unchanged. Syntax, build and worker digest passed. Owner visual review pending.

# Untamed Coast ↔ Sunken Sanctuary

Based on Spring commit 237c8db. The 7.4-second route uses the same entry anchor and transition buffer in both directions. The shoreline leads through a moving clipped crest into surfApproach and the live Sanctuary. Golden-Hour Coastal Sea Arch.png was the only PNG in the supplied ZIP and serves as Shoreline Approach. Only shorelineApproach.webp was added to production.

Module syntax, packaged build and worker digest passed. Owner visual review remains open for waterline timing, foam, arch alignment and reverse travel.

# Ancient Spring immersion

Based on main bfce800. Grove ↔ Ancient Spring now takes eight seconds in either direction. The existing pondApproach and live Spring share the transition buffer. The painted waterline rises as the camera descends. Waterfall ripples, surface refraction and shaft motion accompany a daylight-filtered glimmer in the tunnel. No new assets or simulation changes.

Both edited modules passed node --check. The packaged build and worker digest passed. Owner visual review remains open for shoreline blending, wave visibility and tunnel intensity.

# Assignment 6C — Visible History

Branch `claude/assignment-6c` from main ba1caa5 (contains 6B bfe2691). Not merged, not deployed. Owner visual, TV and performance acceptance is still open. Simulation, memory and ecology values are unchanged: no simulation file was edited.

**Delivered (rendering only):**

- **Sunken Sanctuary static turtle (P0).** Removed with a localized, reproducible repair (`art/depths/repair_turtle.py`): it covers the turtle with nearby open water, matches the tone to the surrounding ring and leaves the animated turtles untouched. The original plate is kept at `art/depths/originals/sunkenSanctuary.pre-6c.webp` as the repair input and rollback. Re-encoding at quality 95 shifts pixels outside the patch slightly (mean 1.8/255, PSNR 39 dB). Lossless would add about 2.3 MB to the package.
- **Whole Tapestry water (P0)** (`engine/panorama-water.mjs`): tapestry, east and Key 8 overview.
  - Western sea swell and surf.
  - Downstream currents on the estuary and stream.
  - Still-lake ripple rings and glints.
  - Falls and rapids.
  
  Each region is masked by the painting's own water pigment, so shorelines, banks and bridges never move. Motion is a pure function of world time and refreshes at most 30 times a second.
- **Storm-responsive vegetation (P0).** `windDrive(weather)` in `engine/weather.mjs` maps the 5B synoptic wind to a gust multiplier: calm about 0.75, rain 1.0, storm up to 1.6. The existing grass, canopy, flowers, Homestead (`study/paint.js`) and Grove shelter wind reuse it. Trunks and roots stay anchored by the existing painters.
- **Memory and ecology traces (P0/P1)** (`engine/traces.mjs`). Reads `memoryFor` and `ecologyFor` only and repeats no environmental calculation. Appears in tapestry, east, overview, coast, homestead, grove, kingdom and tournament:
  - uneven ground wetness and sheen;
  - puddles in the painted hollows that fill, freeze and show rain rings or a calm wrinkle, extending the Homestead hollow puddle;
  - patchy snow that thins under shelter, with slush while melting, on ground and the cottage roof only;
  - water-level edges (wet banks when high, exposed bank when low) that read the same level in every view of a water body;
  - litter and storm wood by decomposition stage, with fungi on wood and enrichment;
  - acorns;
  - trails, with mud and trampled snow;
  - grazing and foraging marks;
  - footprints by species stride and pattern, ageing, rain-softened and snow-filled, drawn only behind the animal;
  - Homestead reclamation at small scale.
- **Homestead reclamation and development (P0/P1)**, in `engine/ground.mjs` and `traces.mjs`:
  - ivy fullness only along the existing ivy routes;
  - moss on the lower roof courses, wall foot, doorstep and garden wall top;
  - grass at the lane edges, reduced by the doe trail's intensity;
  - seedling slots that grow to small shrubs in the existing pockets;
  - multi-year moss, fern and fungi development within the pockets.
  
  Durable values come from `continuityDurable(seed, minute)`, so the cached ground stays deterministic. Cover is bounded by `architectureVisible`.
- **Packaging.**
  - `engine/build.py` encodes to a seekable temp file. Piping FFmpeg's WebP output wrote RIFF size 0 for large images; that was the root cause of the earlier splice workaround. Any invalid container now stops the build.
  - `engine/keep_embedded.py` copies the committed artwork bytes back for unchanged images, because libwebp versions differ across machines, and rewrites the worker digest.
  - Package: index.html SHA-256 `9c52b1e43cdb310930daeb511c325316afaaced7e80fec20c0e81e26b53f2a06`, matching `sw.js`. Only the `sunkenSanctuary` image differs from main's embedded artwork, and it is byte-identical to the repaired file.

**Performance design:**

- Surveys, masks and water regions are prepared once per painting as generators. They run in idle slices of about 8 ms, never inside a frame. A layer appears once it is ready, a moment after the first arrival at a view.
- Everything except prints and puddle ripples is painted into one combined surface per painting (2 px per unit, at most two kept). It is rebuilt in idle slices only when quantised memory, water levels or the world minute change.
- Frames only blit the occupied bands of that surface.

**Validation run:**

- Node suite: 125/125 passed in one final run, including the new `engine/visible-history.test.mjs` (wind mapping, water geometry).
- `engine/browser_test.py`: fixed a stale step (Save a copy now lives in Settings). It passed 3/3 in a scratch Python Playwright environment against the same code packaged with freshly encoded artwork. It was not re-run after restoring the committed artwork bytes, which changes only image data.
- Worker digest verified.

**Known limitations (for 6D):**

- **Per-frame cost.** Headless software rendering at 1920 × 1080 is still slower than main: roughly +15–25 ms in tapestry, overview and east; +10–20 ms in homestead, kingdom and tournament; +5–10 ms in coast and grove; no change in spring and sanctuary. Measurements are noisy (about ±10–15 ms) and none were taken on GPU or TV hardware. Benchmarking stopped at the owner's request; TV and PC measurement is open.
- **History layers lag.** They appear about a second after the first visit to a view, and can lag a slowly changing value by one idle rebuild.
- **Navigation test.** `engine/navigation_test.py` still fails "Missing layer" on main and on this branch. The tapestry→grove route intentionally skips the near layer while its reveal is 0, so the test's assertion predates that route. Correction deferred to 6D.
- **Not implemented.** Berries and seedheads (forage), seasonal expression tints (fern bronze, ivy flush, winter tint), nest cues, and all P2 items. Thunder remains deferred.
- **Provisional appearance.** The look of snow, puddles, prints and trails is provisional pending owner review.

# Assignment 6B — Ecological Continuity

Branch `claude/assignment-6b` from main 013d94c, which contains Assignment 6A (8595b37). This assignment changes simulation and the rendering contract only. It makes no artwork, rendering-system, animation, UI, camera, director, destination, species, plan-schedule or save-format changes, and it is not deployed.

**Continuity** (`engine/continuity.mjs`, new) gives every scene `environment.ecology` through `ecologyAt(seed,t)`. Views read it with `ecologyFor(ecology,view)`. The full contract, ranges, coordinates and update rates are in `engine/ENVIRONMENT.md` under "Ecological continuity".

Delivered:

- **Footprints (P0, temporary).** Each print is a real pass from the existing plans: doe, fawn and buck, hare, gate fox, hill herd, pasture horses and Kingdom bank visitors. Prints form only in mud, damp ground or lying snow; horses also leave faint scuffs on dry ground.
  - Each print carries direction, species stride, print and body size, surface, depth, age, legibility, rain or snow since, concealment and polylines per view.
  - Prints fade with time (slower when frozen), with rain and snowfall, with melt for snow prints, and with overprinting by later passes. All are gone by 24 h.
  - At most 8 per route are kept, from 9 candidates per lane.
- **Trails (P0, seasonal).** Wear builds on the existing routes and on the existing hare edges in `habitat.mjs`. It recovers in growth hours, so recovery is fast in a moist summer and paused under snow, with a slower clock decay and a 28-day fade.
  - Outputs: intensity (capped at 0.8), remaining vegetation, wetness-scaled disturbance, trampled snow, traffic and recovery.
  - The existing doe-lane `wear` and its drawing are unchanged.
- **Grazing and forage (P0).** Pressure comes from actual graze stops: the doe glade, hare food sites, pasture bins and the bank. It regrows in growth hours, and density never falls below 0.45. Horses never stop on the near pasture, so it stays ungrazed.
  - Seasonal grass, seeds, berries, acorns on the tree and on the ground per habitat.
  - Fresh graze and dig marks from the last 6 hours.
- **Vegetation (P0).** Seasonal expression multipliers (moss, fern and fern bronze, fungi, seedlings, shrub leaf, ivy flush and tint, ground cover) come from the 28-day record of moisture, warmth, frost and snow, and differ per habitat.
  - Durable multi-year development uses capped curves.
  - Seedling slots in the five existing ground pockets per Homestead and Grove grow to small shrubs at most. Nothing becomes a tree.
- **Homestead reclamation (P0, durable).** It starts at day 56, after both existing milestones are complete for every seed. Stages run from reclaiming to softening, established and mature.
  - Ivy density stays within the existing routes. Moss grows on roof, wall and steps, and grass returns at yard margins.
  - Each year has seeded vigour, so years differ slightly.
  - `architectureVisible` never drops below 0.88.
  - Ivy, tiles, growth and roof milestones are unchanged; tests pin them.
- **Decomposition (P1).** It consumes 6A `debris` and `litter` and adds no second debris system. Outputs: wood and leaf decay stage, current rate, fungi on part-decayed wood, and the local enrichment that follows decay.
- **Nesting (P1).** The existing Homestead chickadee calendar now also returns its stage times. Outputs: stage and progress, occupancy, weather-reduced activity, fledging, vacancy and yearly reuse. The Grove tit stages are provisional metadata.
- **Habitat fidelity and seasonal movement (P1).** Metadata only: visits per day over 3 and 28 days per stable identity, a trend, and resting-place use. I changed no plans, because this preserves the 5B scheduling and the owner's review bookmarks. Plans also cannot read memory without defeating its single-entry cache.
- **Geographic consistency.** Kingdom and Tournament share the same pasture objects, with coordinates for each. Grove and Ancient Spring share a habitat. Every view that shows the cottage gets the same reclamation object.

**Reused, not duplicated.**

- 6A memory now exports `memoryRecord(seed,t)`, the hourly record its slow pass already computed. Memory values are bit-identical to main.
- Existing plans and route geometry. Small exports keep the arithmetic identical: `yardStep`, `paddocks` and `hoofPoint`, `herdGround` (extracted from the herd pose), `bankGround`, and the nest calendar's `build`, `sit` and `feed` times.
- Bit-identical to main across 24,060 samples: memory, succession, nest stage, and the herd, bank, doe and horse poses.

**Persistence.** No save change and no migration; the v1 save is unchanged.

- Temporary and seasonal state is reconstructed from seed and age. Tests show continuous viewing and returning after 2 hours to 2 years give deep-equal results, including recovered saves.
- Durable state is a closed-form function of seed and age under frozen v1 rules (`continuityVersion` 1). Weather, memory and wildlife rules never enter it. Pinned tests protect it.
- A future rule change must keep v1 values for ages already reached.
- An unbounded event ledger was not needed.

**Engineering decisions and assumptions.**

- Surfaces are read from memory's hourly coarse soil. Mud means soil ≥ 0.7, damp means ≥ 0.48, snow means ≥ 1 cm.
- Wear and grazing scales were set from loads surveyed on seeds 1, 7 and 42. Busy lanes swing between about 0.3 and 0.7 through the year.
- Trails and grazing use one sampled plan block per hour (every second hour for the costlier hare planner). Footprints use every block.
- Results are quantised to 0.5 s; this aligns with memory's windows, so the shared cache is never thrashed. Seasonal blends use 15 s steps.
- Hour-boundary changes in seasonal fields come from memory's own record shift and are of the same order as 6A's boundary jumps.
- All calibration is provisional pending owner review once Codex draws it.

**Performance.** Measured on this container:

| | Ecology (Node) | Ecology (Chromium 156) | Memory (Chromium) |
|---|---|---|---|
| Cold reconstruction | ≈80 ms | ≈70 ms | ≈37 ms |
| Each new world hour | ≈8–12 ms | ≈9 ms | ≈1.7 ms |
| Per frame | ≈0.01 ms | ≈0.008 ms | |

Costs do not grow with absence. Caches are bounded: about 6,300 plan blocks, about 5,000 hourly samples and one result.

The hourly spike is the main increase over 6A's budget. It is about 9 ms once per world hour, under one frame, and negligible on average. If TV pacing shows it, the seasonal pass can be spread across frames.

**Build.** I used the 5B and 6A splice workaround, because this container's FFmpeg 6.1.1 writes zero-size RIFF WebP when piped.

- I ran `engine/build.py` (now including `continuity.mjs`), restored the committed embedded-artwork line byte-for-byte and recomputed the worker digest.
- The same procedure applied to main reproduces main's `index.html` and `sw.js` exactly.
- index.html SHA-256 is `1cd73b1405149b95235a6493f2edfdc78c8a8f85f9b02852bc1d36ce7fe209cf`, matching `sw.js`.

**Validation.**

- `node --test engine/*.test.mjs art/*/*.test.mjs`: 123/123 passed. That is the 112 existing tests, unchanged, plus 11 in `engine/continuity.test.mjs`, covering:
  - tracks tied to actual plan actions and to surface conditions;
  - fading under time, rain, snow and overprinting;
  - trail accumulation, bounds, seasonal swing and recovery across a quiet pasture interval;
  - grazing tied to real stops, regrowth and minimum density;
  - seasonal ferns, fungi, forage and nest stages;
  - bounded growth, decay and reclamation to about 110 years, with architecture kept legible;
  - pinned durable values;
  - parent and nested consistency;
  - continuous and offline equivalence and recovered saves;
  - invalid input;
  - bounded cost and caches.
- Thresholds were set from measurement. No existing test was changed or weakened.
- Python browser suites, run with Playwright 1.63 installed in a scratch virtualenv:
  - `engine/environment_browser_test.py`, `engine/succession_browser_test.py` and `engine/standalone_test.py` passed against the package.
  - `engine/navigation_test.py` fails with "Missing layer" both on this package and on main's, so the failure predates this branch.
  - `engine/browser_test.py` was not re-run (known timeout on main).
- A Chromium run of the served package reached the tapestry with no page errors; only the favicon returned 404.
- No visual, TV or endurance acceptance was done.

# Assignment 6A — Environmental Memory

Branch `claude/assignment-6a` from main 506fbb0, which contains 5A, 5B and 5C. This assignment changes simulation only. It makes no artwork, rendering-system, animation, UI, camera, director, destination, species or save-format changes, and it is not deployed.

**Memory** (`engine/memory.mjs`, new) gives every scene `environment.memory`. It is a deterministic record of recent weather consequences for six habitats: the four existing sites, the Kingdom valley and the highlands. It also tracks five connected water stores.

- Temporary memory: soil moisture and saturation, puddles that form, persist and drain, puddle ice, frost and thaw.
- Seasonal memory: snowpack accumulation and melt, leaf litter, storm debris, and brook, pool, river, valley and spring levels.
- Recovery measures how far each site has come back from its last soaking or flooding.
- Upstream influence: the Grove brook feeds the coast river three hours later, and highland melt reaches the valley river four hours later.

The full rendering contract, units and destination mapping are in `engine/ENVIRONMENT.md` under "Environmental memory".

**How it is computed.** Two bounded forward passes run over cached weather inputs:

- Every 240-second window over the last 3 days.
- Every world hour over the last 28 days (one seasonal year).

Values interpolate within each window and hour. Measured boundary jumps are at most 0.0004. A new hour costs about 1.2 ms and a cold reconstruction about 55 ms, whatever the absence. Caches are pruned to the lookback.

I lengthened the hourly lookback from 14 to 28 days. With 14 days, leaf litter, which barely decays in cold weather, jumped up to 0.012 when old hours left the window.

**Calibration fix found by the new tests.** The first snow calibration piled 2.6 m on the highlands and 90 cm at the Homestead. I reduced snowfall to 5 cm per unit of precipitation and halved melt rates. Melt-water yields were scaled so water balance and level centring are unchanged (re-surveyed). Deep-winter maxima are now about 75 cm on the highlands and 18 cm at the Homestead.

**Already wired** (existing inputs only):

- Site and valley `frost` now come from memory instead of the instantaneous `ice*(.4+.6*damp)`. Frost now forms on clear cold nights and lasts until sun, warmth or rain clears it.
- The Homestead hollow puddle (`runoff`) also reads remembered standing water.
- `airTemperature` is now the single temperature formula, unchanged.

All other fields await Codex rendering (see BACKLOG).

**Persistence and compatibility.** The v1 save `{version, seed, age, through}` is unchanged; no migration.

- Memory is reconstructed from seed and age. Returning after days, months or years gives exactly the same result as watching continuously; tests cover this, and recovered saves too.
- Durable milestones keep their age-based rules: ivy, roof, tiles, growth and succession. Tests pin them to values recorded on main.
- `memoryAt` falls back to the birth state for invalid or pre-birth times and to seed 0 for invalid seeds.
- As with earlier weather work, frost and the Homestead puddle may look different on the first load of this version.

**Build.** I used the 5B splice workaround:

- This container's FFmpeg 6.1.1 writes a zero-size RIFF WebP when piped.
- I ran `engine/build.py` (now including `memory.mjs`), restored the committed embedded-artwork line byte-for-byte (verified identical) and recomputed the worker digest.
- index.html SHA-256 is `6c8ea1add84b1de92282fdb35cfc25597fc338cdf99bb3a6337f654de5a0a072`, matching `sw.js`.

**Validation.**

- `node --test engine/*.test.mjs art/*/*.test.mjs`: 112/112 passed. That is the 98 existing tests, unchanged, plus 14 in `engine/memory.test.mjs`, covering:
  - ranges and invalid input;
  - rain wetting the ground and dry spells drying it;
  - puddle lifecycles, including draining after 12 dry hours;
  - recovery;
  - snow and frost by temperature and season;
  - litter and debris seasons and decay;
  - water response to rain;
  - nested-destination consistency;
  - boundary continuity;
  - deterministic reconstruction after 2 days to 5 years offline, and recovered saves;
  - bounded cost and caches;
  - durable milestones and the v1 save.
- Thresholds were set from measured behaviour; none were loosened to pass. My first drafts wrongly assumed long rain-free gaps, and wrongly assumed that freezing precipitation wets the soil.
- Python browser suites:
  - `engine/environment_browser_test.py`, `engine/succession_browser_test.py` and `engine/standalone_test.py` passed against the packaged page.
  - `engine/browser_test.py` times out waiting for an element to become visible, and fails the same way on unmodified main.
  - `engine/navigation_test.py` has a known "Missing layer" failure on main; it was not re-run.
- A Chromium smoke run of the package showed no page errors.
- No visual, TV or endurance acceptance was done.

# Assignment 5B — Environmental Intelligence

Branch `claude/assignment-5b` from main 1040202, which contains 5A and 5C (c4d7605). Simulation and director only. No artwork, rendering, camera, UI, geography or save-format changes. No deployment.

**Weather** (`engine/weather.mjs`, new). One synoptic air mass computed from the seed and world time. It has no stored state. Moisture drifts on irregular two-hour and forty-minute noise, passing through clear, cloudy, overcast, rain and storm states. Spells last from minutes to hours. The season biases moisture: wetter in autumn and winter, drier in early summer. Storms are separate episodes that build, mature and decay over 40–70 minutes. Each three-hour epoch has at most one storm, and an epoch never follows another storm epoch, so calm always follows. The season sets the storm chance, which is higher in summer and autumn. Cloud cover rises ahead of a storm and clears after it.

**Weather consumers.** `rainfall.mjs` keeps its four-minute shower windows, but the air mass now decides whether showers form and how strong and long they are. Storm showers overlap windows to give sustained rain. Wildlife plans, ground history and sound follow automatically. Across 28 days and five seeds:

- Rain falls about 9% of the time, compared with roughly every second window before.
- Dry spells reach 12–17 hours.
- There are 14–23 storms per 28 days.

`environment.mjs` adds `weather` and per-site `cover`, `visibility` and regional fog. Fog is strongest on the coast and in the Grove hollow, and the valley pools mist. Wind is scaled by the air mass: 0.8× when calm, up to about 1.5× in storms, capped. The inland valley samples the same air 18 seconds later, as before, so adjacent destinations never contradict each other. `night.mjs` takes its mean cloud from cover. Without a weather input it falls back to the old mean.

**Sky events** (`engine/phenomena.mjs`, new). `world.observe` now fills the optional `scene.sky` inputs `lightning`, `rainbow`, `doubleRainbow` and `halo` from the conditions actually present:

- **Lightning:** only in a mature storm with rain. At most one strike per 17-second slot, with flashes at least 9 seconds apart.
- **Rainbows:** the trailing edge of a passing shower, with daylight, a low or moderate sun and broken cloud. About 22% of qualifying showers produce one, more often in spring and summer. A quarter of those have a fading secondary bow.
- **Lunar halos:** a bright, high moon behind thin cloud, more likely as a front approaches. At most every other night.
- **Aurora, meteors and fireflies.** Aurora keeps its year-round chance and gains extra winter chance. Meteor showers add late-summer and early-winter windows. Both may span consecutive nights. Fireflies now need early-summer, calm, humid nights.

No new effects were added for unsupported phenomena.

**Director** (`engine/director.mjs`, `engine/framing.mjs`, new):

- Scores visible sky events and maturing storms (bounded at 0.24). Grove and underwater views have no open sky.
- Holds up to 18 seconds for an event already in view, using the existing single-extension rule.
- Stays longer when the moment is beautiful, up to 1.5× the arrival hold.
- Varies arrival holds by 1–1.22×. The launch hold is unchanged.
- Balances neglected and over-watched destinations by up to ±0.07, and gives related paintings a small 0.03 journey bonus.
- In automatic mode only, chooses among the existing 5C framings on arrival, and may change framing after 30 seconds of a continued stay. The choice uses wind, bloom, wetness, low sun, heron strike, pool life, butterflies, recent framings and observation style. Sky events or wildlife at an unknown position keep the original view.

`observer.framing()` returns a one-shot index (0 or one-based). `main.mjs` passes it only when `scene.composition` is absent, so "Next framing" and manual viewing are unaffected. All state is session-local and bounded: four framings per destination.

**Wildlife.** Grove dragonflies fly at season phase 0.2–0.72 and butterflies at 0.12–0.78; both shelter in rain above 0.3. Frogs are mostly dormant in midwinter. Meadow butterflies also wait for spring. Poses and routes are unchanged.

**Saves.** The v1 save is unchanged and no migration is needed. As in earlier weather work, reconstructed history differs on the first load of this version: showers, damp ground and rain-gated visits are recomputed under the new rules. The owner's seed-1 Owl · Grove review bookmark moved from 672916 to 2918988 (`engine/night_review.py`) because the old moment is now an overcast night. The TV.md moonlight crop at 730800 may measure slightly differently under the new cloud cover.

**Build.** I spliced the package because this container's FFmpeg 6.1.1 encoded a WebP with a zero RIFF size when piped, and it re-encoded 33 images differently. I ran `engine/build.py`, then restored the committed embedded-artwork line byte-for-byte and recomputed the worker digest. Applied to main, this reproduces main's `index.html` and `sw.js` exactly. Running `python3 engine/build.py .` with the FFmpeg used for main should give the same output. index.html SHA-256 `077b9d67a96ddcdf37740582a4abb474e32ae61dcfc5bb0124a8aa17cd7a10b6`.

**Validation.**

- `node --test engine/*.test.mjs art/*/*.test.mjs`: 98/98 passed. That is 85 existing tests plus 13 in `engine/intelligence.test.mjs`, covering weather continuity and states, storm spacing, seasons, geographic consistency, lightning, rainbow and halo eligibility and cooldowns, invalid inputs, framing validity, one-shot automatic-only framing, a two-day unattended session and save reproducibility.
- I changed existing tests:
  - Two director tests already failed on main and were stale. One predated the Contemplative hold; the other expected routes into hidden worlds, which the approved rules forbid. I rewrote both without loosening what they check.
  - Three seed-specific weather moments were re-surveyed.
  - The shower-boundary tolerance moved from 1e-4 to 1e-3 over 0.002 seconds, because storm showers now overlap window boundaries.
- In Chromium the packaged build ran manual navigation through all ten views and an automatic run with the clock at 900×, with no page errors. `engine/environment_browser_test.py` passed.
- `engine/navigation_test.py` fails with "Missing layer" on both this build and unmodified main. That is a renderer-probe issue predating this branch and is left for Codex.
- I did no visual, TV, offline-restart or endurance acceptance.

# Assignment 5C — The Finishing Touches

Built on 78c8f42. Fifteen framing presets across seven destinations use the existing live scene before the fixed border. Automatic arrivals cycle presets and the original view. Manual arrivals start wide. Next framing cycles locally. The three panorama views retain their existing geographic framing.

Claude may set scene.composition to 0 for the original or a one-based index from compositions[views[depth].id] in engine/navigation.mjs. Omit for the default rotation. Supply a choice on arrival or when it changes. No director, event, clock or world storage changes. Assignment 5 weather inputs below still apply.

Capture saves the next settled painting as a 1920 × 1080 PNG before embroidery and controls. Settings groups observation style, borders, optional titles (off by default), sound and save export. Titles use everloom.titles in local storage. Observe hides controls immediately.

Changed modules passed node --check. python3 engine/build.py . rebuilt the pair. Digest verified and packaged HTML reached its first tapestry frame in Chromium via set_content. No UI, visual, offline or endurance acceptance performed.

# Assignment 5 — The Art of Immersion

Development branch `codex/assignment-5` starts at 706bae6, the latest merged Assignment 4 baseline. All earlier remote topic branches were already integrated. No deployment or changes to simulation, history or destination definitions.

The panorama extension uses Golden Clouds Over Snowy Peaks-1.png from the coastal atlas archive. The committed westernSky.webp also supplies the cached cloud cutouts. Regenerate with art/journeys/prepare.py against the external library. No composite sheets added. The coast uses six surveyed surf sites. Kingdom foliage, seasonal accents and weather use existing site and wind inputs. Horse, heron and marine pose changes use existing cells.

Claude can supply optional envelopes on scene.sky in the range 0–1 for lightning (brief flash), rainbow and halo (moonlight dependent), plus a doubleRainbow boolean. Absent values disable these effects. Existing shower, aurora and firefly inputs remain intact.

Changed module syntax, package build, worker digest and first tapestry frame passed. Chromium loaded the packaged HTML via set_content because direct file navigation was blocked. Local file startup, offline recovery, TV performance, UI and visual acceptance are unverified. Rebuild the pair with `python3 engine/build.py .`.

# Everloom — Life in the Details

## Assignment 4 owner review

Based on 7dee798, the merge of 9555edf. Keys 6 and 7 share the existing seeded horse plan. Check the visible side of the tent, loaded hooves, paired spacing, board-derived pivots and changes between side and head-down poses. Only palominos have a separate trot and reclining sequence. Key 6 also has the repaired heron rock, a timed strike and an open-spoke wheel over stationary sampled stone and water. Check the transition from the short walking poses to the detailed wader.

Watch for gray squirrels at the Grove and Homestead, Grove chickadees, kingfishers on Coast, Grove and Kingdom passes, shore crabs and meadow flights. Spring small visitors share a single excursion. Large ocean visitors share the previous dolphin opportunity. Director holds read the same event plans. No new destinations, clock, save or camera changes.

The 1536 × 1024 Living Canvas board remains in Shared/Reference Boards outside Git. art/details/prepare.py extracts two lossless WebP atlases with Pillow, NumPy and SciPy offline. art/journeys/prepare.py supplies the revised bank patch. Production builds need only the checked-in assets. art/inventory.tsv was refreshed, including the two earlier packages.

Ten targeted Node checks passed. Chromium opened the packaged ten-view build over localhost and source checks exercised the new poses and visit slots at 1920 × 1080. Worker digest matches index.html. Only the favicon returned 404. TV, offline restart and endurance review remain open. No deployment.

## Earlier checkpoint — Living Canvas & Geographic Continuity

## Assignment 3 owner review

Eleven targeted checks passed. Chromium opened the packaged ten-view build. Source rendering sampled both directions of the Grove, Spring and Sanctuary routes at 1920 × 1080, plus Kingdom, tournament and overview. Owner TV review, offline restart and endurance testing remain open.

Based on 9b32232. Key 1 is now Western Realm (ID tapestry). Inspect the whole sky on 8, the river and wader on 6 and tent cover, strides and village smoke on 7. No changes to saves, lighting cycle, destinations or framing. The older checkpoints below describe prior builds.

Try 1 → 4 and return for the ten-second ridge approach. Try Down and Up at Grove and Coast for the reversible fourteen-second pond and ocean journeys. Both intermediate paintings are transient. Sound remains opt-in. Inspect the surface angles, stationary hems and timing in daylight and darkness.

The Kingdom and tournament share a delayed weather front. A scheduled meadow bird can reach the tournament rail. Excursions remain seed and time based. The Spring adds a spotted fish and a view of the Grove deer. The Sanctuary adds occasional dolphins, spotted fish, octopuses and crabs.

Production uses ten WebPs in art/journeys. Optional re-extraction uses prepare.py, Pillow and the sibling library. The supplied motion sheets are references. The runtime reuses the existing water and grass systems. Build with python3 engine/build.py . and keep index.html and sw.js together.

## Earlier checkpoint — Beyond the Visible

## Level 4 owner review

Based on 82b62e2. Use Down at Ancient Grove (4) or Untamed Coast (2), then Up to return. The menu, 9 and 0 also open Ancient Spring and Sunken Sanctuary. Parent trips take 9.6 seconds. The director discovers them from their parents only, with a six-minute return cooldown. Underwater sound follows the existing opt-in control.

The split-level Spring uses the surveyed pond, animated lily and reed cutouts, Grove visitors and two sizes of the painted silver fish. Sanctuary uses the measured ruins, reef and open-water lanes. Both share excursion plans, depth shading, moving caustics, particles, currents and adaptive embroidery. No save, ecology, Master Tapestry or clock changes.

The 23 WebPs in art/depths are production inputs. Run python3 engine/build.py . without the library. Only re-extraction with art/depths/prepare.py needs Pillow and the approved sibling library. The supplied boards include miscounted or joined frames. The two rails come from the paintings. No original sheets are bundled.

Four targeted core checks passed, including discovery, dwell and recovery. Chromium opened the matched index.html and sw.js build over localhost. Module checks sampled both parent trips halfway and on arrival in both directions, day and night, with unchanged world data. Direct file navigation was blocked by browser policy. No deployment, endurance run or TV acceptance. See BACKLOG.md for review areas.

## Immersion candidate

Seven targeted checks passed. Chromium opened the packaged tapestry, overview, Coast, Kingdom and tournament without script errors. Sampled horse and western bank routes returned to cover coordinates. Full visual and endurance testing deferred.

Built on the artwork cleanup branch. Key 8 keeps the panorama survey and extends sky and meadow with cached, overlapping samples of the production painting. Embroidered Valley Tapestry Panorama was visible inline as a composition guide. Its actual pixels are not in the library here. Check repetition and joins, particularly where the meadow meets the river. Borders stay viewport-fixed. Coast and Homestead share garland, both Kingdom views use slim rails from the existing heraldic textile. The old maritime strip is archived via art/export_library.py.

Keys 6–7 share longer horse visits and pavilion cover. Check turns, hoof contact, the western riverbank, cloth pins, river masks and wind at TV scale. Observation style is a local preference. Contemplative is the default. Master views share a soft 25% settled-time target, with extra weight for key 8. No world format or clock changes. Target-device performance and visual acceptance remain open.

## Artwork cleanup

From 368b8e8, 43 production images remain tracked. The [library guide](art/LIBRARY.md) describes how to populate the sibling directory with the 61 archived originals and studies. An isolated build without Git or the library reproduced index.html and sw.js byte for byte. Runtime, save format and deployment files are unchanged.


Based on merged 0947b87. Review the root index.html. The matched sw.js is required for hosted updates. No deployment. The earlier Night World notes below are historical.

Keys 1 and 5 pan between western and eastern stops. Key 8 fits the full panorama. Keys 2–4 cover the coast and its two close views. Keys 6 and 7 cover Golden Valley and the tournament meadow. M opens controls. Borders is a local preference. A resumes observation. See [TV review](engine/TV.md).

## Kingdom life

Keys 6 and 7 share seeded horse visits on two surveyed rail paths. Palominos graze, rest, watch and travel in pairs. Bay and chestnut horses use their available travel poses. The director scores these visits, rail birds and seasonal butterflies. No new save fields or destinations.

The local medieval sheets supply curtain folds and chimney smoke via art/medieval/prepare.sh. New effects run before seasonal and night shading, with lamp pools after darkening. Key 7 turns only the recessed mill spokes. Keep the earlier wheel transparency task deferred.

85 fast tests passed. The root build opened keys 5–7 in Chromium without script errors. Owner visual acceptance pending. Matched HTML and worker digest 5ed105bdeaf3d479c42beddf9991461dbd9d50d7164c4c49d6f867493c884c59.

## Kingdom motion

Keys 5–7 use native painting coordinates and cached 12-pose strips for flags, standards and rooted foliage. The flag guide supplies fold shading. Short river runs reuse the water atlas. Check pole alignment, reed tips, bridge heraldry and riverbanks in wind and at dusk on the TV.

## Tournament flags

Key 7. Removed the extra blue grandstand and lion rail sprites. The original ten painted pennants and eight hanging standards now follow the shared wind using cached local cloth samples in engine/valley-motion.mjs. Check free edges and the heavier banners on the TV. Original painting unchanged.

85 fast tests passed. Chromium day and night samples and isolated motion checks covered all 18 fabrics, the two cleared spots and a fixed tower pole. HTML and worker digest b88fdaf1646f34d44edbbb00283199e7ab32f578cd9c0a5887a8bf18b26cbbad.

## Whole tapestry frame fit

Key 8 now fits the hem to the painting throughout the zoom. The top and bottom rails keep their thickness. Soft sky and ground colours fill the remaining screen outside the native-aspect panorama. The previous emblem removal is included. Verify the surround on the TV with borders on and off. All 85 tests passed. Chromium checks covered day, night, intermediate spans and borderless viewing. Packaged HTML and worker digest 00024ac972e529a00f63f5496778c98668d029565a2c6cb602f307bf96738003.

## Previous emerald night borders

All six scenes use the shared threadPalette in engine/moonlight.mjs. The master hem is continuous without a medallion or decorative stars. Landscape sky, daytime artwork, border controls and saves remain unchanged. The external library was empty in this workspace. The written palette guided the change. Compare against the approved mockups and check muted embroidery at TV distance.

85 Node tests passed. Chromium checks covered eight views at noon, dusk, midnight and dawn, including hidden borders and the clear opening. Packaged daytime and nighttime samples covered the master and Golden Valley. HTML and worker SHA-256 match at 255182fe4418acfa9bce3892ef5d23c173fed9d1ac208d1bedb81d0273ad7b65.

## Artwork and motion

- Source inventory in art/inventory.tsv. engine/artwork.mjs maps runtime inputs. Both different Fantasy Tapestry transition sheets are retained. Duplicate studies and previously tracked paintings are stored once. Moonlit paintings, day studies and the ornate transition guide inform light placement only.
- Run sh art/medieval/prepare.sh to regenerate the coastal strip and light atlas. The clothing, mill and smoke studies guide local painted masks and procedural plumes. The same heraldic frame covers both Kingdom views. Golden Valley is cropped inside its painted trim, so some peripheral detail is lost.
- engine/valley-motion.mjs covers sails, wheel, smoke, fabric, foliage and illuminated windows, tents and river. The Homestead stays abandoned. engine/horses.mjs shares scheduled visits between the two views. Inspect changes into paired or stationary poses, hoof contact, foreground cover, illuminated fixtures and corner seams. The painted heron remains fixed. See BACKLOG.md.

## Golden Valley foreground and motion correction

The original Golden Valley PNG remains intact. The runtime feathers Meadow-repair.png, a generated restoration from a 480 × 480 crop at (0,422), over the deer and fox only. Two unmounted flag overlays were removed. Water now follows the separate falls. Cached leaf masks cover the willows and overhead oak. The wheel uses the unoccluded upper rim and spoke texture with a stationary bearing and pier.

85 tests passed. Chromium opened the packaged Kingdom over local HTTP. Isolated frame differences confirmed motion in the foliage, falls and wheel with no changes in the sampled pier and ridge. Check the meadow blend, leaf edges, water speed and wheel at TV scale. The foreground correction build SHA-256 was 1f1bad8045675bc953c6396b31886f5e1d99deaeb27c2e14306530b179d88b56.

## Previous engineering verification

85 Node tests passed, including expanded registration and routing. Two builds produced byte-identical HTML and workers. HTML SHA-256 bf2e3a41b1a32c9ce26770f3eb78ed512492f6f2faad944663679f34a3c44122. Chromium source smoke covered eight views with representative daylight and midnight samples. A local upgrade from the previous worker verified packaged navigation, offline reload, seed continuity, nondecreasing age and retained border preference. Close all old tabs and allow activation before reopening. Immediate reopening can serve the previous version. TV, long-duration and target performance acceptance are pending.

# Night World TV candidate · 2026-12-14

Owner authorized publication of the verified build based on afc0ebc on 2026-12-14. Read AGENTS.md, README.md and [TV instructions](engine/TV.md). [Night World](engine/NIGHT.md) retains baseline measurements. Those earlier captures, counts and timing results predate this candidate.

## Current build

- index.html SHA-256 `65c2d804b613eae5c1d79957f4c5af37e2714f2f6f470ac02a5803ef167b7329`. The matching sw.js must travel with any hosted build. Rebuild with `python3 engine/build.py .`. Preserve both files and the source revisions as a unit. No change to the v1 save contract or persistent history.
- Owner package in the cloud's shared downloads under Everloom/Everloom-TV-65c2d804.zip. Everloom-TV.html is byte-identical to the root application. Night-Review.html uses the same painter without production startup, storage or the director. Regenerate using `python3 engine/night_review.py index.html /tmp/tv/Night-Review.html`. The separate study opens in moonlight. Never substitute the study for the application.
- engine/moonlight.mjs retains the approved paintings, adaptive hem, geography, masks and animation. Night terrain and vegetation keep more original color and detail. The new local light treatment follows ridges, roots, roofs and water. No renderer replacement or resolution change.
- engine/night.mjs exposes visible phase and night intensity. Owl, fox, pond and meadow logic screens existing ecological opportunities. Fireflies also depend on visible darkness. No ecological time acceleration. The revised #glance in engine/environment_review.py restores the actual owl and frog overlap. Existing album and route approvals remain intact.
- Diagnostics are off at launch. D starts or toggles the overlay. Recording continues while hidden. E exports JSON. Shift+D discards the log. No world or save content is exported by diagnostics. See engine/diagnostics.mjs, engine/main.mjs, engine/build.py and engine/TV.md.

## Validation and next steps

All 84 Node tests passed, preserving the 80-test baseline and adding four tests for light eligibility, measured intervals and bounded diagnostics. All eight browser suites passed on Chromium 156, including environment, succession, all 14 tapestry layer checks and audio. The owner ZIP passed integrity and byte checks.

All 12 directed routes, exact arrivals and interruption continuity passed. Hosted Chromium checks passed shared history, controls, offline reload, 12-day absence, export, backup recovery, worker mismatch rejection and replacement, and newer-save protection. The standalone check passed with external requests blocked. A real diagnostics download covered 101 frames including Tapestry → Coast with the overlay hidden. The 28-day seed-1 audit found 0 of 57 owl and 8 of 204 fox visits starting in full daylight. The three one-year model replays passed. Separate day, dusk, night and event captures were taken at 1920 × 1080. See engine/TV.md for crop measurements and repeatable checks.

Owner acceptance remains open for shadow detail, silver light balance, reflection motion, wildlife visibility, adaptive border and dusk/dawn on the 85-inch television. Collect target-PC JSON across settled scenes, normal and redirected trips, a full lighting cycle and longer sessions. Do not infer target-PC performance from cloud timings. Eight-hour and 24-hour release soaks remain open. Keep unrelated work in BACKLOG.md. Do not expand geography or publish without explicit direction.

## Assignment 8 · Living Kingdom review

Milestones 8A–8D live on the work branch. The atlas has 191 distinct frames. See [source inventory](art/people/README.md) and [architecture](ARCHITECTURE.md#living-kingdom--assignment-8). The production build is generated with `python engine/build.py .`. Keep index.html and sw.js together.

Owner review remains open for walking cadence, small figure visibility, tool registration, depth and the tournament pass. Some painted actions have few poses. Spectators rise slightly at the pass. Conversations use a paired merchant/customer sequence. Entrances and exits use short opacity ramps at route limits. There are no live sailors because the shore has no verified landing, no castle staff without a suitable route, and no active repairs, raids or resettlement. Future art priorities are isolated smith poses, mounted idle and turning, and clean historical sequences. Extended performance, device review and deployment remain outside this targeted pass.

Targeted evidence for this build covers atlas alpha, bounds, exact duplicate rejection and visual contact-sheet review, population assertions, 23 existing checks in environment, night, panorama-life and wildlife-clip, Chromium standalone startup over intercepted local HTTP with external assets blocked, one render of each module view and a focused pass inspection after adjusting the meeting point away from a pennant. Direct file navigation was blocked by this browser's administrator settings. No extended browser run or release approval is implied.

## Assignment 8E · Shore, chimney and spectator animation

See [environment inventory](engine/ENVIRONMENT.md#assignment-8e--ships-and-hearths) and [pose limitations](art/people/README.md#assignment-8e--tournament-gallery). Two new roster entries inspect the stair aisle and adjust a standard. Six standing spectators use the side galleries. A separate 46-seat layer uses the central calendar and occupancy policy, with two banks of three rows, a clear stair, canopy posts and a front rail cutout. The cached layer refreshes at five samples per second. Crowd placement is deterministic by world seed and visible day. There is no new save state.

A 110-second arrival and 95-second departure surround the scheduled entertainment. Bench occupancy targets 61–89% in playable jousting conditions, with a larger second bout. Daylight between events has a few seated visitors. Night, severe storms and abandonment suppress added activity. Base artwork remains intact. Only the competitors use the two jousting lanes.

For a targeted check run `node --test engine/sea-motion.test.mjs engine/population.test.mjs`. Seed 45 with meadow phase 0.3 and calm weather exercises arrivals at 2050, reactions at 2117.5, departures at 2190 and the second joust at 3316 world seconds. Review the Western Realm and whole panorama at the same time to compare ship registration.

## Assignment 9A · Architectural aging

Based on published 8E at 37f0804. See ARCHITECTURE.md for the clocks, migration, maintenance, limitations and reserved lifecycle, and art/ARCHITECTURE.md for the 21 landmarks and missing variations. Only the Homestead has registered aging artwork. The weather sample repeats after one seasonal year. Review pending. No 9B implementation.

Five focused Node tests passed. Chromium verified v1 migration, selectors across tabs, offline advancement, backup recovery and update integrity. Final packaged startup passed via local HTTP interception with subrequests blocked. Direct file URLs were blocked by browser policy. HTML and worker digest matched. The broader suite was not a clean pass. The director's fixed 500-tick visit test reached nine of ten views, reproduced on untouched 8E. No director change was made.

## Assignment 9B · Settlement histories

Based on 9A at 8ede3f2. See [ARCHITECTURE.md](ARCHITECTURE.md#assignment-9b--settlement-histories). Added `engine/settlements.mjs`, era policies in `population.mjs`, the civilization-clock history in `world.mjs`, Time & History preview and an optional Observe caption in `main.mjs` and `index.html`. No artwork, geography, 28-day seasonal cycle or save version changed. Saves stay at version 2.

Tests actually run: nine new settlement tests pass, and the 9A, core, continuity and persistence tests were rerun. The full Node suite ran to completion once at an intermediate commit with 124 of 127 passing. The two new failures came from the long-absence summary and the step cap, and both were fixed. The final targeted set (settlements, core, structures, environment, memory, succession, population, sea-motion) passes 64 of 65, with only the known director test failing. The full suite was not rerun after those fixes. Chromium over local HTTP verified startup without page errors, the preview, the caption, reload persistence of the history and the IndexedDB record. The Python browser suite was not run because Playwright for Python is not installed here.

Unresolved. The director's fixed 500-tick visit test still reaches nine of ten views. It also fails on untouched 8E and 9A, and no director change was made. It needs separate investigation. Owner review is open for pacing feel and frequency of unrest, the Homestead's early rediscovery, and the preview wording. Raid, departure and construction animation and architectural variation art remain future work.

Runtime and performance notes for 9B. The full Node suite takes several minutes in this container. I did not time a clean 9A baseline, so I cannot attribute its total runtime precisely, and the director test that reaches nine of ten views is not a 9B issue. What 9B adds: the nine settlement tests take about 5 s together, because they replay many seeded multi-year histories. A frame with no transition costs about 9 µs. The first advance after a very long absence costs about 43 ms, and each resumed catch-up frame costs up to about 27 ms. A 10-year Historical Preview costs about 0.7 s, and the preview runs synchronously on click. Open concerns: the preview could stall a slow television PC for longer than 0.7 s, so measure it on the target PC. Offline catch-up of more than 512 civilization days spreads over several frames. Cloud timings are not target-PC evidence.

## Assignment 9C · Visible decline

See [ARCHITECTURE.md](ARCHITECTURE.md#assignment-9c--visible-decline) and the [missing artwork list](art/ARCHITECTURE.md#assignment-9c--missing-decline-artwork). Changes are in `settlements.mjs`, `population.mjs`, `grandstand.mjs`, `valley-motion.mjs`, `tapestry.mjs`, `coast-motion.mjs` and `world.mjs`. No artwork, save format or control was added. Saves stay at version 2. The Homestead and other settlements no longer reach return, restoration or renaissance until 9D.

Owner review is open for how quickly crowds thin, how often events are cancelled, hearths going cold and mills stopping, none of which have been judged visually. Visual verification was not done. The deferred art is in the inventory.

## Assignment 9D · Return, reconstruction and recovery

See [ARCHITECTURE.md](ARCHITECTURE.md#assignment-9d--return-reconstruction-and-recovery) and the [missing reconstruction art](art/ARCHITECTURE.md#assignment-9d--missing-reconstruction-artwork). Saves stay at version 2 with three additive per-settlement fractions. `lifecycle.resettlement` is true. Changes are in `settlements.mjs`, `panorama-life.mjs`, `panorama-wildlife.mjs`, `valley-motion.mjs`, `coast-motion.mjs`, `tapestry.mjs`, `main.mjs` and the tests.

Owner review is open for the pace of return and rebuilding, how soon the Fold is resettled (about five weeks after a new save at Natural speed), wheel cross-fades, wildlife thinning near active settlements, and which buildings stay ruins. No visual verification was done. The director test known failure is unchanged. No construction crews or architectural variants exist.

## Assignment 9E · Generational continuity

See [ARCHITECTURE.md](ARCHITECTURE.md#assignment-9e--generational-continuity) and the [visual-state interface](art/ARCHITECTURE.md#assignment-9e--visual-state-interface-for-9f). Saves stay at version 2 with additive `pending`, `annals`, `tally`, `ruins`, `repairs`, `built` and `remnant` fields; older saves load. Changes are in `settlements.mjs`, `structures.mjs`, `world.mjs`, `main.mjs`, `build.py` and the tests. No artwork was added or changed.

Owner review is open for the caption wording, how the far-absence catch-up looks while it resolves over many frames, and whether 41 retained milestones suffices. The known director test failure is unchanged and was not rerun beyond the targeted set.

## Repository reconciliation (after 10C)

Main contains 10A and 10B (PRs 27 and 28) and now 10C. All other remote branches were reviewed against main. Ancestors of main (nothing to merge): claude/assignment-7a, claude/kind-cori-2lgwq8, claude/sweet-mccarthy-266ctu, codex/ancient-spring-immersion, codex/art-library, codex/immersion, codex/sanctuary-immersion, codex/tournament-flags. codex/western-waterwheel is already in main by patch equivalence (git cherry). codex/spectator-motion holds one unique commit (6e5f2fa, staggered spectators in Kingdom and Tournament close views), written before 8E on a pre-9F base. It is superseded by the 8E 46-seat spectator layer and the 9F valley-motion rewrite. Merging would revert 183 lines of newer valley-motion, so it was not merged. No branches were deleted. The package rebuilt byte-identically (SHA-256 dcc44406…), because main's 7C merge changed no tracked content beyond 10B. Known failure, not investigated: `engine/browser_test.py` fails at its `#time select` assertion. 10D is unstarted.


## 10D.1 handoff

Added `engine/animation.mjs` (cell lookup across `people` and `guards` atlases, `drawCell`, `stridePhase`, `frameAt`, `groupAt`), `engine/guards.mjs` (posts, `patrols`, `riders` incl. messenger, `attendants`, `heralds`, `garrison`), `art/people/guards.webp` and `guard-cells.mjs`. population.mjs routes five new routines (`post`, `patrol`, `ride`, `gate`, `herald`) through the existing roster, budgets (Kingdom 7 to 12), clips and exposure; roster IDs are unique. Surveys are on the 800 x 450 plate: gate posts (541,139) and (563,138), attendant (552,139.5), wall walk along `wallTop(x)=147-(x-468)*.125` with feet 3 behind the parapet and clipped below it, road and bridge route shared with the villager (bridge clip), lists herald (246,316) to (296,312) in the Tournament. Rejected frames: sprint (seam .45), frontal mounted stills, fused-to-gate guards, archers, runners. Package index.html SHA-256 is in sw.js; rebuilt with `engine/build.py` then `keep_embedded.py … guards` (no existing image changed).

Known: `engine/continuity.test.mjs` tests 47 and 53 fail identically on 47be945 (not caused here). `engine/browser_test.py` not run. Not seen: patrol on the wall in motion, night, rain, restoration eras. The wall patrol and gate figures are about 5 units tall and need a TV-distance check. Heralds do not yet lead jousts in the Kingdom view. Continuation: 10D.2 (migration, departures, returning settlers, transport) reuses `animation.mjs` and the roster pattern; cart anchors use wheel contact (bottom edge) with `groupAt` offsets.


## 10D.2 handoff

`engine/migration.mjs` holds `flows` (identity, variant, kind, direction, speed, period, threshold) and rates by kind from the existing `life` and era. `migrant()` is a pure function of world seconds, so views and reloads agree. population.mjs routes routine `migrate` with its own cap of three (`travellers`) outside the shrinking crowd budget, bypasses `presence()`, and uses the gate-walk clip for `party-*`. Panorama budget 5 to 8. Directions are recorded in the file header. Not done or not seen: Kingdom-view and Coast departures (all traffic is on the panorama causeway; the Coast fold has no route), night, rain, return-era frames in motion, wagon wheel and stride sync (cadence is distance driven, not wheel measured). Migrant figures are about 4 px tall at overview scale. The 10D.1 guards were not changed; their tests still pass. Continuation: 10D.3 everyday civilization, occupations, nobility and spectators. See the owner's source archive list in BACKLOG.md; none was extracted.


## 10D.3 handoff

New modules: `engine/scale.mjs` (proportions and the Tournament ground-plane model), `engine/routines.mjs` (`routine()` plus `ordinary` presence), `engine/village.mjs` (specs; `everyday()` handles market days via the calendar event). population.mjs routes routine `routine`, applies `sizeOf(animation)` when painting, and adds the spectator `adjust` lean. Kingdom budget 12, Coast 2, Panorama 8 (migrants have their own cap of 3). Paired routines share `key` and `lag` so partners keep the same day clock. VIS-001: root cause was the old atlas framing every cell, mounted or not, to 64-66 units; knights were drawn as tall as an adult. Now 1.35x of the adult at the same depth. VIS-002: not supported by door geometry in the Kingdom lane (door 16 native px gives about 7 plate units, matching the lane); the gate figures were raised to 6.5 from the arch height. Other Kingdom walkers left unchanged. Not done: blacksmith (blocked), carpenter and mason routines (10E), stable hands and stock (art mixes animals), shepherd variety, indoor absence is implicit (absent outside the window), night life. The castle ledge figures are tiny at default zoom. Continuation: 10E construction and restoration; 10F audit of proportions in all views (spectator stand heights 9-10 against model 10.3-11.1 were left).


## 10E handoff

`engine/works.mjs` holds three things: `works` (clearance specs), `crews` (site workers and carriers) and `sites` (building, plate positions, props). Everything is a pure function of world time and `scene.buildings`, so views and reloads agree and nothing is saved. `activity()` reads pending `c.work` (progress from new `scene.structureHour` and `c.base.hour`), or ordinary upkeep for dwellings in prosperity, unrest and renaissance. Presence reuses `routine()` from 10D.3; roster routine is `works` with its own cap (`crewCap`). `paintProps` draws equipment before people and is not daylight-gated (equipment stays overnight); bridge workers (`span-*`) use the existing bridge clip. Atlas cells come from sheets 12, 13, 15 and 16 of the committed 10E atlas; worker scale is taken from a standing reference per sheet, props by height in adults (see `integrate_10e.py`, which extends the 10D.1 packer with a numeric `ref`). `works.mjs` and `works-cells.mjs` were added to `engine/build.py`'s module list. Package rebuilt, index.html SHA-256 `f75b0ff4d9f6e4e71b96f88de104485c6bc3257d53ffde87233e039bfcd72d00` (in sw.js).

Known: placements are unreviewed in the live engine; scaffolds and ladders are drawn over painted houses and may need nudging. The deer painted into the Kingdom foreground overlaps x 95-135 near the lane, so sites avoid it. Panorama, Coast, Tournament and Homestead have no crews (workers would be 4 px tall or need surveys); existing 10C history props still show there. Not done: carriers have no empty return walk (they fade at the store), blacksmith (baked forge), stone-hoist and wall-top roofers (baked scenery), night and rain frames. `engine/works_review.py` needs `inhabitants` added to the `population.mjs` export list in `build.py` before it runs. Continuation: 10F audits scale and cadence; 10G is the shared civilization timeline and HIST-001.

# Assignment 10G.0 — Vision alignment and architectural audit

Documentation only. Added [10G_AUDIT.md](10G_AUDIT.md) and updated DECISIONS, BUILD_PLAN, ACCEPTANCE, BACKLOG, 10_PROGRESS and VISION. No runtime code, art, save schema or dependency changed.

Verified today: full `engine/*.test.mjs` is 218 tests, 216 pass, 2 fail. Continuity failure: cold long-absence load leaves structures stale (128-step catch-up) and `ecologyAt` multiplies Homestead reclamation by structure wear, so ivy is .698 until the queue drains and .0039 after; a real first-paint pop. Core failure: the frozen-scene fixture never visits `sunkenSanctuary` (9 of 10 views); likely fixture staleness, unconfirmed. Unit eras diverge in 79 of 144 sampled points, so the "one timeline" work is genuinely needed.

Next: owner reviews the audit and answers Q1–Q6 (DECISIONS). 10G.1 is briefed in the audit and **not started**. Attached sprite zips were only listed, not extracted or vetted.

# Assignment 10G.1 — Centralized civilization and save continuity

Files: `engine/settlements.mjs` (realms, `follow`, `unifyRealms`, `localEra`/`arrival`, `realmEra`, validation for history version 2), `engine/world.mjs` (`owed`, `settle`, `advanceBy`), `engine/history.mjs` (settle before save, one-time `premigration` copy), `engine/main.mjs` (frame loop holds while history is owed), new `engine/realm.test.mjs` (12 tests), edited `settlements.test.mjs` (4 expectations that encoded the old Homestead abandonment) and `continuity.test.mjs` (cold arrival now settles, as the app does; assertions unchanged). Package rebuilt (`build.py`, `keep_embedded.py`: embedded art byte-identical).

Behavior: all districts report one era; the Mill Village decides; Homestead local ruin, health, remnants and progress stay its own. Divergent saves migrate to the Village era with local records intact; migration is deterministic and idempotent and leaves age, clocks and structures untouched.

Tests run (targeted, by owner direction): settlements, memory, structures, realm, continuity, population, village, works, historical-art, visible-history, scale, migration, guards, animation, core, diagnostics, atmosphere, encounters, environment, field-animals, grass, night, panorama-life, resident, sea-motion, succession, water, wildlife-clip. All pass except `core.test.mjs` "manual selection holds indefinitely" (Sanctuary fixture, known and unchanged). `intelligence.test.mjs` (about 7 minutes alone) and the Python browser suites were not run; two full-suite runs earlier in the session showed only the known failure plus the memory pin that this change then superseded. Browser (Chromium, served over HTTP): fresh start, a 2-year-old divergent v1 save, and a reload ended with the same shared era, empty pending queue, a stored `premigration` and no console errors. No visual review, performance profiling or night/rain checks.

Limitations: speed, seasons and clocks are untouched (10G.2); the Director still ignores history (10G.3); the Homestead is established in state but has no restored overlays, window light or smoke art, and still draws its painted ruin states (10G.4); a new world's Homestead no longer decays in its first days (intended; the old masks remain only for legacy saves); the `core.test.mjs` Sanctuary failure is unchanged (10G.3); a migrated save whose Homestead was abandoned restores from its saved health at once; builds older than 10G.1 cannot read version 2 history. Package: index.html SHA-256 `b8f674b0a5b3aa3f3d4f41702eeae6d39cff12c8b62d2a0dc858d0bcf2fb3d8d` (34660796 bytes), embedded art byte-identical to the previous package. Do not start 10G.2 until the owner approves.

# Assignment 10G.2 — Unified world clock and historical pacing

Done: one world speed (1/4/8/16/32, default 4) for daylight, seasons, weather, aging and civilization; animation untouched; calendar 6 real hours per day, 7 days per season, 28 days per year at 4×; save v3 with deterministic v2 migration and `premigration-2`; offline time advances calendar and environment only; lifecycle about 30 active days with seeded variation and guaranteed collapse. Environment and Architecture selects replaced by one World speed select. Developer previews unchanged.

Tests run (targeted, all passing unless noted): clock (new, 7), continuity, environment, memory, succession, village, night, population, encounters, structures, realm, historical-art, visible-history, migration, guards, works, field-animals, panorama-life, core (25 of 26; the Sanctuary fixture failure is pre-existing, 10G.3), settlements (every test run singly; the file as a whole is slow, about 10 minutes). Browser (Chromium): fresh start version 3 speed 4; a v2 save migrated with calendar continuity, `premigration-2` kept, no duplicate progression on reload, no page errors.

Not run (deferred): `intelligence.test.mjs` (about 7 minutes) and the Python browser suites (`browser_test.py` still fails at its time selector). Remaining tests not touched by this change were not re-run. Run all of them before the next release.

Limitations: the day is now six real hours (was four), a visible change; wildlife modules still gate on a real 24-hour clock, so their dusk and dawn no longer line up with the world's light (tracks in `ecologyAt` use world time at non-default speeds); the first collapse of a new world arrives after 8–14 active days; the moon jumps once on migration; legacy 14400 constants remain in `clock_endurance.mjs`; the Director still ignores history (10G.3). Package: index.html SHA-256 `0875036e97df3e7fc2c94d7fa1b5bbdb538239b4d0434c14434b992ead1ddf47` (34670283 bytes), embedded art byte-identical. 10G.3 not started.

# Assignment 10G.2.1 — corrections

Wildlife dawn, dusk and night follow the world light (`hourOfDay`); footprints are placed by physical passes and weather in world time (`ecologyAt` `now`); the lunar phase is continuous through migration (`calendar.lunar`) and runs on the 28-world-day month; `clock_endurance.mjs` and the oak-recruit noon use the 21,600 s day. Tests: `clock.test.mjs` (10, three new), plus continuity, environment, succession, night, resident, encounters, memory, population, village, migration, wildlife-clip, field-animals, panorama-life; `clock_endurance.mjs` passes (112 checkpoints, three seeds). Not re-run: settlements (unchanged since 10G.2), `intelligence` and the Python browser suites (deferred to the 10G closeout).

## 10G.3 handoff
`events.mjs` + `events.test.mjs` (8 tests); `scene.events` set in `world.observe`; Director consumes via `eventPull`. Re-verified: realm, visible-history, continuity, environment, migration, structures, succession, memory, clock, encounters, core (26/26).

## 10G closeout
- Increments: 44e0eaf (10G.2.1), 8263d98 (10G.3), d243d45 (10G.4), b76deab (10G.5), plus closeout docs/package.
- Closeout validation: `intelligence.test.mjs` 13 tests; the one failure was a stale key list (save v3 `speed`), fixed deliberately, now 13/13 on the targeted rerun. `browser_test.py` passes in full (selectors updated for 10G.5; shows v3 migration, one speed select, no border/angle/style/chronicle/caption controls, offline, recovery, future-save protection, service worker update). `succession_browser_test.py` runs clean. `environment_browser_test.py` FAILS (`atmosphere motion 1,8`): it uses hard-coded timestamps probably obsolete since the 10G.2 clock change; NOT confirmed, not fixed. Python browser tests need a Playwright venv and a `chromium` on PATH.
- Startup delay from catch-up/migration was not separately profiled; Chromium startup took the usual few seconds with no console errors.
- Not run: settlements suite (about 10 min) after 10G.2.1+; full multi-year simulations (owner excluded).
- Owner visual review needed: Homestead hearth (all views), simplified controls, 4x day length.
- Suggested 10F start: repainted established Homestead plate and Coast/Panorama hearth anchors, then performance and tuning of event lead/coverage constants.

## 10F.1 handoff — visual calibration and Golden Age
Increments: 1fdc519 (scale/cadence audit), the artwork vetting and register commit, the coast lane commit, the lighting commit, then docs/package.
- **Scale (inc 1):** `calibration.test.mjs` encodes the ground-plane audit. Result: no route needed changing. Tournament walkers fit `tournamentAdult(y)` (ratio .62-1.3, children/elders intentionally smaller), mounted knights read 1.2-1.75x the adult, children <= .75 of adult, haul-wagon stride 1.8 body heights vs rear-wheel circumference about 1.88 (within 10 percent), so cadence is already wheel-consistent. VIS-001 and VIS-002: nothing further changed; both remain **owner-to-confirm** (no live joust frame was captured; the Kingdom gate guards look correct at the arch).
- **Architecture (inc 2):** the owner's established-plate and component-sheet references were vetted and **not integrated** (they do not register with the approved plate; see `art/candidates/homestead/README.md`). `MISSING_ART.md` is the consolidated register.
- **Activity (inc 3):** the coast mill hand now walks back in the afternoon (`mill-hand-home`), so the lane has two-way traffic. Daytime averages in prosperity: Kingdom about 5.8 people, Tapestry about 2.1, Tournament 1.4 off-event, Coast about 1, Homestead 0-1. Counts were not raised on purpose; richer activity belongs to 10F.2.
- **Lighting (inc 4):** `hearth.mjs` `litShare/windowLit` now gate the Kingdom, Tournament and Panorama window glows, reflections, lamp pools and tournament torches by settlement occupancy (village, keep), thinning one window at a time and returning in the same order. Before this, abandoned villages and keeps still glowed at night. Coast chimney anchor re-surveyed to (1201,461).
- **Tests:** calibration 6, hearth 4, historical-art 19, sea-motion 2, panorama-life 12, core 26, village 9, population 1 pass; `browser_test.py` passes on the rebuilt package. Not rerun: settlements, intelligence, endurance (10F.4), `environment_browser_test.py` (known failing, stale timestamps).
- **Not done / owner review:** night guards (the population gate `hour<6||hour>19.5` removes everyone, guards included, at night); Panorama chimney smoke and the Coast cottage window not verified visually; TV-distance review of all scale decisions; coast maritime workers (no art).

## 10F.2 handoff — civilization lifecycle and purposeful activity
Commits (branch to main): 10F.2A `evolution.test.mjs`; 10F.2B lit windows thin through raid and fall (`litShare` is now linear over occupancy .08-.92); 10F.2C rediscovery travellers (`traveller-bridge`, `traveller-lane`), reclamation read against `reclaimSpan` (.3) plus `lifecycle.test.mjs`; 10F.2D `productive.test.mjs`; 10F.2E market-day merchant direction; 10F.2F `communityEvents` (fairs, jousts, festivals) in `events.mjs` feeding the Director, and a build fix exporting `calendar` from the population scope.
- **Finding, not defect:** most lifecycle behaviours already existed from 10D/10E/10G: departures with pack animals, abandonment silence, construction crews and props tied to `c.work`, wildlife return, per-cycle reset of reclamation (verified: reclaim returns to 0 each prosperity). 10F.2 mainly verified them with scenario tests and fixed gaps.
- **Gaps fixed:** abandoned and falling villages kept glowing (10F.1); the valley had no rediscovery visitors; reclamation never reached the thresholds that draw overgrowth at approved pacing (peak about .24 vs a .5 threshold), so abandonment looked like prosperity; festivals were not Director events; merchant traffic ignored market days. A packaging bug (calendar not in scope) was caught in the browser, not by node tests; keep checking the built app after touching `build.py` exports.
- **Superseded tests:** `historical-art.test.mjs` reclaim thresholds rescaled to the .3 span (recorded in the test).
- **Deferred:** see MISSING_ART.md items 9-19 (night watch is a contract decision). Not implemented: unrest defences, exodus in Kingdom view, generational variety beyond `inherited` states.
- **Tests run:** lifecycle 8, evolution 5, productive 5, events 9, calibration 6, hearth 4, historical-art 19, core 26, clock 10, population 1, village 9, works 12, migration 10, structures 5, continuity 12; browser smoke of the rebuilt package. environment and settlements: see report. Not run: intelligence, endurance (10F.4).
- **Owner review:** subtle eras at approved pacing (overgrowth, reclamation strength), market-day traffic, new visitors on the bridge and lane, festival Director behaviour.

## 10F.3 handoff — era differentiation (existing art only)
- Audit: a per-era signature (lit windows, residents, trade, festivals, unrest, closed gate, reclaim, departures, visitors, generation) is distinct for all eight eras; `differentiation.test.mjs` asserts this.
- Fixed: a successful raid (fall) left at most one weathered face per building, so the fall was invisible in the plates. It now adds up to two lighter hits per building (`settlements.mjs reconcile`); a repelled raid keeps its single hit. Marks stay at weathered or neglected, no ruin, existing atlas faces only.
- Fixed: at the start of a return every face of the new generation switched to the `inherited` overlay in one frame. The overlay now eases in with the settlers' occupancy (`historical-art.mjs settle`). Prior saves unaffected; no saved state changed.
- Not fixable without art (see MISSING_ART 20-22): banners fly in every era, no breach faces for Kingdom/Panorama, no distinct second-generation architecture.
- Tests run: differentiation 3, historical-art 19, settlements 28, lifecycle 8, evolution 5, events 9, calibration 6, hearth 4, works 12, migration 10, structures 5, continuity 12, clock 10, core 26; browser smoke below. Not run: intelligence, endurance. No new screenshots this phase.
- Owner review: how strongly the fall should read in the paintings (damage constants are engineering defaults).

## 10F.3B handoff — environmental immersion and cinematography
Commits (branch to main): 10F.3B.0-1 roadmap and environmental test; .2 sky and wind; .3 water; .4 Ancient Spring; .6 Director; .7 night watch. 10F.3B.5 changed no code (see below).
- **Diagnosis (10F.3B.1).** `environment_browser_test.py` atmosphere motion 1,8 was a stale fixture, not an animation regression. The pinned timestamps date from the 14,400 s day; under the unified 21,600 s day they land at night (hour 2.0 and 20.8), where beams and shade correctly vanish. Atmosphere code has not changed since 9A. With four timestamps re-pinned to morning daylight (light above .55) the changes are 35k-155k pixels against the unchanged 5k threshold. Assertions are untouched.
- **Clouds and weather (.2).** `study/weather.js` fronts keep their 38 s mean but each front starts up to 6 s early or late and has its own breadth (360-540); every consumer reads the same centre so shade, rays, grass and canopy agree. Whole Tapestry clouds now travel as two banks (the lower slower, half a tile out of phase, crossfaded) with slow wind swells. `tapestry_test.py` cloud drift now searches 6-38 px shifts because the speed intentionally swells (about 0.4-2.5 px/s); `environment_browser_test.py` finds the cloud wrap with `frontEnd`.
- **Vegetation (.2).** Each oak crown gets an independent slow roll (own period, scaled by wind and gusts). Not done: foreground trunks, branches, shrubs and coastal foliage (no isolated layers, MISSING_ART 24).
- **Water (.3).** Whole Tapestry swell speed, brightness and length follow a sea state (wind, storm, rain); the far headland throws irregular spray bursts and foam, more often and higher in rough water. The Untamed Coast headland surf interval now wanders and follows the same sea state, with occasional lulls. Freshwater (rivers, brooks, estuary, falls, Grove surfaces) was reviewed and left unchanged: flow already follows the surveyed channels and no hydrological change is allowed.
- **Ancient Spring and Sanctuary (.4).** Seen from below, the upper 44 units of the bed refract in thin sliding slices that fade with depth; an undulating surface sheen and slow shaft shimmer were added. The existing `surfacePassage` (shoreline approach, wavelet crossing, bubbles, wash) and navigation easing were reviewed and left as they were; stills of the passage show the approach, but the whole trip was not recorded.
- **Sunken Sanctuary seaweed and turtle (.5).** Reviewed only. Animated kelp, reef grass and fans are painted after the fish, so the turtle passes behind them; each plant has its own phase and rate and sways with the current. Kelp baked into the bed cannot occlude (MISSING_ART 25). No code change.
- **Director (.6).** A development that has begun in view (tiers 1 and 2) is watched for its coverage time before the stay is reconsidered. Measured on seed 2 the camera used to leave a raid after 37 s of a 70 s need and tier-2 developments after 34-45 s; now 44-69 s. Manual control still overrides. Arrival before events, framing and wildlife timing were left as they were.
- **Night watch (.7).** `population.mjs`: `nightWatch` and `watchLevel`. Only post and wall-patrol guards at the Kingdom stay out after dark, in occupied eras: limited in prosperity and renaissance, full in unrest, 70% with lapses in fall, 50% with lapses in raid, rebuilt with residents in return and restoration, none in abandonment and rediscovery. No other inhabitant, no other view and no protected place. `nightwatch.test.mjs` replaces the "no people at night" contract with this exception.
- **Latent defect fixed.** The 10F.2C traveller specs read `life.visitors` without a life object; the guards suite (not in the 10F.2 test list) caught it. Real scenes always carry life.
- **Known failing, not from this work:** `tapestry_test.py` "weather" (border pixels, 2.19 M) fails identically on the f410bc0 package, probably since the 10G.5 border change; not investigated further.
- **Tests run:** nightwatch 4, events 10, guards 11, village 9, lifecycle 8, population 1, productive 5, evolution 5, historical-art 19, calibration 6, hearth 4, core 26, clock 10, sea-motion 2, water 2, environment 4; `environment_browser_test.py` and the main browser smoke on the final package; `tapestry_test.py` all keys except weather. Not run: intelligence, settlements, endurance (10F.4).
- **Owner review:** cloud layering and speed swells, spray strength, the oak roll, the undersurface refraction, night watch visibility (guards are about 7 px tall).

## 10F.4 performance and reliability (engineering complete; owner acceptance pending)
Cloud-shadow fill bounded (measured 2–7 ms/frame software gain, pixel-identical); persistence tests added (`persistence.test.mjs`); service-worker `data-revision` race fixed in `browser_test.py` (waits for activation; one further unexplained failure in 7 runs remains undiagnosed); Tapestry weather fixture updated for lit, borderless scene; historical endurance (5 simulated years × 3 seeds) clean. Test categories and commands, results and limits: `PERFORMANCE.md`. Not done/deferred: wall-clock browser memory session, multi-day stability, TV hardware measurement. Next: 10F.5 (MISSING_ART.md preserved).

## 10F.5A • Human scale and perspective correction

Based on main 48241d7. VIS-001 and VIS-002 corrected pending owner visual acceptance. [Measurements and comparisons](reference/10F.5A/README.md) supersede the 10F.1 inference from route ratios. Adult walk art spans 63–64 of 64 rows. Small ground references, extra elder shrinkage and inconsistent legacy composite framing explain the defect. Whole Tapestry projects the old causeway adult to only 6.4 pixels.

Engine changes cover scale, animation, population, guards, routines, migration, works and grandstand. See [calibration notes](art/people/README.md). Body height follows each painting. Feet and equipment retain their anchors. A spectator prefix also clipped the entire standard bearer. The clip now follows occupation and the bearer stands left of the grazing track. The Homestead clip now includes the lane endpoint. No changes to population budgets, saves, progression, wildlife or paintings.

108 checks passed from engine with `node --test {scale,animation,calibration,population,guards,migration,village,works,events,nightwatch,hearth,historical-art,clock}.test.mjs`. The initial root-level run failed a relative file lookup in clock.test.mjs. The packaged Chromium browser_test.py passed in a disposable subpath including navigation, offline update and save recovery. No endurance or broader audit rerun.

Built index.html and sw.js together. Local FFmpeg re-encoded 18 PNG layers differently, so retain the complete 48241d7 embedded image map when bundling this code-only release. All 86 assets match. HTML SHA-256 b88fe0d74d719eb141307c77146ffc8e7506866f0f6f1b6dd202b656e77c51da. Existing three-frame wagons cannot articulate individual spokes. No active sprite replacement required. Stop at 10F.5A.

## 10F.5A.1 • Restore Prosperity

From main 91042a9. The secondary action sits beside Save a copy in engine/index.html. A native modal defaults to Cancel. engine/main.mjs isolates navigation shortcuts while open and swaps the world only on transaction completion. Camera, Director, sound and preferences stay live. No application restart or synthetic event.

engine/world.mjs resolves outstanding simulation time first. engine/settlements.mjs reuses the established health profile, occupancy, work progress and upkeep for every member, renews shared deadlines and seeded fate from the current civilization cursor, and records the intervention in the normal 24-entry rolling chronicle. Annals, lifetime tallies, generations, past cycles and ruins remain. Residents return immediately even after a raid. No pending migration, crisis or repair state is carried forward. Scheduled events and household lighting still depend on time, weather and eligibility.

engine/structures.mjs restores non-remnants to established condition and occupancy, clears orders and rebases wear without changing exposure, material or ancestry. engine/works.mjs keeps newly pristine houses from immediately hiring the same crew for routine upkeep. Surface reclamation recedes on repaired architecture. Natural vegetation, memory, wildlife, water, climate and clocks continue. Baked Homestead damage remains deferred to 10F.5B. No art or population calibration changes.

engine/history.mjs checks the latest current record inside the serialized checkpoint. It writes and reads back the fully advanced original under preprosperity, validates it with recover, then verifies the replacement the same way. An abort rolls back all writes. The rolling backup starts at that same original. Later autosaves leave preprosperity and both premigration keys alone. For manual recovery with the app closed, validate preprosperity with recover(raw,null) and copy the raw value to current in the history store. The next successful restoration replaces this dedicated snapshot. Session-only storage cannot confirm a restoration.

From engine, node --test --test-concurrency=1 {prosperity,persistence,structures,productive,hearth,works,events}.test.mjs passed 53 of 54 including all 12 prosperity checks. Only persistence.test.mjs first observe missed its 100 ms budget (124 ms). Isolated comparison also exceeded budget on 91042a9 (187 ms) and on this branch (250 ms). No threshold change or attribution of cause. python engine/prosperity_browser_test.py PACKAGE_DIR passed against the disposable Chromium profile with keyboard, touch, mouse, cancellation, damaged backup readback, aborted current write, restoration, reload and recovery. No intelligence or endurance runs. Bundle using the 91042a9 embedded map to preserve all 86 assets, as in 10F.5A. Stop here.

## 10F.5B • The Living Homestead
**Files.** `art/homestead/` (sources, generators, webp layers, `layers.mjs`, `household-cells.mjs`, README), `engine/homestead-art.mjs` (profile, alphas, paint), `engine/household.mjs` (13 routines), `engine/works.mjs` (Homestead sites, crews, household-atlas props), `engine/hearth.mjs` (anchors), `engine/renderer.mjs`, `engine/kingdom.mjs`, `study/paint.js` (hooks), `engine/historical-art.mjs` (face skip), `engine/animation.mjs`, `engine/artwork.mjs`, `engine/build.py`, `engine/homestead_review.py` (isolated developer fixtures), tests in `engine/homestead-art.test.mjs`.

**Behaviour.** Wear thresholds fade in continuously per part (roof tone .92→.55, moss, three opening sizes, masonry stain/moss/cracks/breach, chimney, windows, door, gate). Repair adds fresh tile or stone with `c.work` progress; conditions rise with the work so wear recedes. Restore Prosperity needs no art code: conditions return to 1. Household and crews use the existing routine, era and weather rules; none during abandonment, rediscovery, raid, fall or at night. Hearth anchors re-surveyed for Homestead, Coast and Panorama.

**Tests run.** `homestead-art` 15/15; animation, scale, works, village, population, hearth, historical-art (20), prosperity (12), structures, events all pass; persistence 5/6, the failure is the startup-time budget test, a timing assertion that also failed before this work. Not run (per instruction): intelligence, endurance, settlements. One production build; a smoke load with no page errors; 15 reference captures in `reference/10F.5B/` taken from isolated fixtures (`engine/homestead_review.py`), no saved history touched.

**Not verified.** Seasonal and weather behaviour over the cut-out edge (Coast uses seasonal blends of the old plate, so a faint edge can show off peak colours), panorama chimney smoke placement, canopy crowns over the roof, the individual household activities other than sweeping and the crews (scan-free fixtures were not captured), mobile framing.

**Rollback.** `homesteadArt.active=false`.

## 10F.5B.1 · Spatial continuity

Started at d7e9f75. Renderer changes in d05c0cc. The [review set](reference/10F.5B.1/) records fixtures, scope, audit findings and deferred work. Owner acceptance remains open.

homestead-art caches small feathered repairs from the original projection and reveals the existing breaches as roof condition falls. The yard retains its complete wear atlas. historical-art skips redundant mill roof and sound stone overlays. hearth, renderer, kingdom and valley-motion register lights, smoke and wheel use against native pixels and local occupation. destinations aligns the Fold approach around the chimney while keeping the frame covered. navigation corrects a stream label. No changes to saves, restoration logic, time, director, people, caps or scene membership.

coast-motion had divided physical age by a weather-dependent period. The camera delta is capped separately, visibility resets its previous frame, and the water samples physical seconds on entry and resume. A pause may skip unseen action. No missed frames are replayed. The breaker phase now uses bounded modulation and positive wrapping. Weather changes impact strength. Legacy tapestry spray lifetime, droplet count and saltwater thread phase no longer jump with sea state.

36 targeted Node checks passed across immersion, homestead-art, prosperity, structures, scale, sea-motion, core and water. The four immersion checks also passed after mask refinement. One production build used engine/build.py with the existing d7e9f75 embedded image dictionary in place of re-encoding. The index SHA-256 matches sw.js. Focused Chromium validation covered seeded scenes, transitions, surf, packaged startup, confirmed Restore Prosperity and travel to Coast without page errors. No endurance runs. Restore the d7e9f75 source and package together for a full rollback. The old art switch alone does not revert lamp transforms or wave timing.

## Assignment 10H.4 — structural civilization overhaul

Branch `claude/eloquent-ride-nkny97`. The owner authorized merge and publication without further visual approval.

### What changed
- Placement: `engine/placement.mjs` (occluders, water, footprint reservations).
- Landmarks and condition: `engine/landmarks.mjs` (masks per view and structure ID), `engine/condition.mjs` (pure reading of existing history and settlement life; no new saved state), `engine/structure-art.mjs` (cached overlays, rebuilt only when a structure's state changes; wall and garden edges feathered).
- Banners: `engine/banners.mjs` fades, tears, removes and returns the painted cloths. Backgrounds behind them come from `reference/10H4/banners.py` (run before `materials.py`).
- People: eight-pose creel carrier and a mill sack carrier on the Coast road; the miller stops when trade stops or the mill is empty or its wheel broken. Field hands moved off the oak trunk.
- Night: `forgeLight` in `engine/worksites.mjs` (glow, sparks in working hours, embers later; none when the village is empty).

### Condition mapping
Prosperity shows the approved painting. Unrest and fall add weathering, damage and boarded openings; abandonment adds ivy, roof holes, rubble, overgrown gardens and faded or missing cloth; return and restoration show scaffolds, new timber and stone, turned soil and returning banners. Older mends stay visible in later generations. "Decline" and "reconstruction" are not separate eras: unrest/fall and return cover them.

### Validation
- Full suite 400/400 on 2026-12-24 (baseline 390/390); the startup timing test passed here, threshold unchanged.
- Captures: `reference/10H4/review/lifecycle-east.jpg`, `lifecycle-west.jpg` (six eras per view) and `coast-walkers.gif`. Night was checked on the Kingdom view only; seasons were not varied systematically.
- Frame time (headless software Chromium, 1920x1080, median ms, baseline a117139 → now): prosperity views within 1.1 ms; abandonment Kingdom 24.9 → 26.4, Tournament 21.1 → 24.9, others within 2 ms. One-off overlay build raises the first ruined frame by up to 45 ms (Tournament 25 → 70, Kingdom 59 → 98).

### Known limitations
- The Homestead cottage changes only subtly (ivy, roof moss); its approved art was not retuned.
- Some banners (no clean background behind them) only fade; they never tear or vanish.
- Bridges weather and crack but are never impassable: routing cannot represent a broken crossing.
- A historical ground decal above the Kingdom tournament field can look like it floats; it is identical in the previous release.
- Not done: Western waterwheel refinement, central-meadow deer verification. Homestead inhabitants remain disabled.
- Dolphin, blacksmith and stable sheets were not integrated (see the artwork matrix).

## Impasto cloud replacement (branch claude/impasto-clouds)

All clouds now come from the owner's impasto collection sheet. See
[reference/clouds/README.md](reference/clouds/README.md) for the pipeline, coverage,
retired systems and limitations. Sky module: `engine/sky.mjs`; tests:
`engine/sky.test.mjs`. `index.html` was patched module by module from 59324c2,
because a fresh `build.py` run re-encodes unrelated assets differently.
Not pushed or deployed; awaiting owner visual review.

## Shared season colour

Branch `claude/shared-seasons`, from main at 34a9762. Local commit only.

- `engine/woodland.mjs`: `seasonStep` (four quarter steps per turn), `leafTones`, `toneLeaves`. Leaf-like pixels move to the season's hue and saturation; rock, water, roofs and blossom are left alone.
- `engine/renderer.mjs` tones each land painting as it loads; `engine/main.mjs` opens the world first and reloads the paintings behind the picture when the step changes.
- Cost on the development PC: startup about 1.7 s longer. Not measured on a TV, and the in-session repaint was not watched live.
- Limits: only the Coast has bare winter trees; elsewhere winter is pale leaves. Flowers stay in bloom all year. New seasonal artwork (10F.6) is still needed for both.
- Tests: `season.test.mjs` with shoreline, sky, immersion, water, core, whole, homestead-art and panorama-life: 80 pass. Full suite not run.

## Immersion pass

Branch `claude/immersive-scenes`, from main at 814f4a9. Local only.

Done:
- `engine/breeze.mjs`, `art/wind/` (packed from the library's nature and oak sheets, with `prepare.py` and source hashes).
- Coast workers take the local ground light; pad-like shrubs and the Grove seedling removed; Grove twig darkened.
- Winter fades violet and pink blossom and drops flowering clumps.
- Clouds scattered less evenly. Quiet-day stands slightly fuller (still under the 15% rule).
- Menu: stays 6 to 8 s, arrows wrap, black bars answer taps, Observe keeps the menu, fullscreen error clears, larger touch targets.

Open:
- Library people, sheep, heron and horse sheets were not swapped in. Only the Coast workers were relit.
- Stands stay sparse on ordinary days by the approved rule. Coast deer are still faint.
- No bare winter trees outside the Coast. Painting styles still differ between views. Weather still barely shows in the Grove and springs.
- The thin lines beside the sailboat and the Sanctuary arc were not looked for again.
- "Shadow structures": no further block or seam was identified in the day renders checked.
- Menu icons are unchanged.
- Not checked: live motion, TV performance, full test suite.

## Library figures

Branch `claude/immersive-scenes`. Local only.

- `art/figures/` rebuilds the fishers, creel carrier, shepherd and flock, and heron atlases from the owner's library sheets (`prepare.py`, source hashes in `sources.json`). Each pose keeps the old footing and size. The repainted atlases stay in `art/worksites/` and `art/journeys/` for rollback.
- The Kingdom heron's leg slice in `engine/kingdom-life.mjs` was refitted.
- Not swapped: field workers, mill carrier, smith and stable hands (the library sheets found for them have painted backgrounds or a different drawing style, or were not identified). Crowd, guard and migrant figures already come from the library.
- Tests: works, worksites, shoreline, panorama-life, population, historical-art related: 57 pass. Live motion and TV not checked.

## Deer, stands, menu, seasons, weather and shoreline brushwork

Branch `claude/immersive-scenes`. Owner request, 2026-12-26.

- Menu: no icons, small text strip at the lower left (`engine/index.html`, `engine/main.mjs`).
- Tournament stands: ordinary days are now well attended (rule changed by the owner; `grandstand.mjs`, `population.test.mjs`).
- Coast hill deer: larger, darker and drawn from finer frames (`art/doe/herd.mjs`).
- Winter: leaves inside listed broadleaf crowns become frosted twigs taken from the Coast winter painting (`woodland.mjs`, `crowns`). The old leaf outlines remain. Spent blossom dries to straw.
- Weather in the Grove and springs: dimmer light, drops, rings and mist (`shelter.mjs`).
- Shorelines: the ocean and spring shoreline paintings are repainted in strokes with the paint relief of the approved Kingdom painting (`art/style/`). Originals are kept. Not yet visually approved.
- Removed the round shrub entries left in `planting.mjs`, which had made one planting test fail.
- Not checked: live motion, TV performance, the full test suite.

## Impasto skies and oak foliage — codex/impasto-skies-and-oaks
Local changes on top of unfinished scene edits. Build clears registered skies and secondary plates with the existing washes before bundling. Runtime uses the impasto atlas. Art Library/New/Painterly Oak Foliage Sprite Sheet-1.png supplies crown texture, with the existing oak bark tile on exposed trunks. Grove wind samples the painted crowns. Original paintings unchanged.
Checked all 12 views in Chromium and inspected exposed skies with the atlas disabled. Visual approval and long-run performance remain open. The existing whole.test.mjs path assertion expects the former acrylic pond path. No deployment.

### Combined release review
Compared the claude/world-polish worktree with the original local files. Kept the shared scene, weather, menu and crowd edits, and adopted the updated shoreline path test with dimension checks intact. All 19 focused tests passed, including the former pond path failure. The staged HTML hash matches the offline worker. Publication requested by the owner.

## Seasonal art and surf | codex/seasonal-art-and-surf
Fixed winter sky contamination, stale seasonal colors, foliage and bank blending, impasto cloud spacing and nighttime sun masking. Ocean and spring use independent moving water layers from reference/10G.4B/library/water and art/depths. Keep the foreground and underlying painting stationary.
Reviewed 72 release captures across 12 scenes (four seasons, daylight and winter night), plus both motion previews. 24 focused tests passed. Long-run performance not verified for this build. Some frosted tree crowns retain their source painting silhouettes.

## Winter crowns | codex/winter-branches
Reused the bare cell of the 10G.6 Impasto Oak Branches and Leaves sheet and the existing Coast winter wood. Matched the panorama, halves and overview, exposed close branches, adjusted willow crowns and protected cloud occlusion. Seasonal changes are confined to the painting load. No source paintings or saves changed.
Reviewed 60 release renders (12 views in all seasons and winter night). 25 focused tests passed. The comparison viewer includes the previous winter release. Small background foliage remains in the original paintings, especially in enclosed woods. Long simulations and device performance were not tested for this pass.

## Autumn leaf drift | codex/autumn-leaf-drift
Loose leaves no longer cross the whole screen or jump when the wind changes: each falls near its own starting point and fades before reseeding, on a clock the weather cannot speed up. Autumn carries 10 instead of 18 (`engine/breeze.mjs`). World speed (1x to 32x) does not change leaf motion. Rebuilt with `engine/build.py`. 26 focused tests passed; live motion and TV not watched.

## Shorelines out of the rotation | claude/remove-shores
The Ocean and Spring Shoreline scenes are no longer destinations: not visited automatically, not reachable by Previous/Next, arrows or the `-` and `=` keys. Ten scenes remain in their old positions. The painter, artwork and `shorelineViews()` stay in `engine/shoreline.mjs` for a later repaint. The Ancient Spring is now entered only from the Grove, so its first-visit pull in `director.mjs` was raised to keep it within fifteen minutes. 69 focused tests passed. The unused shoreline art is still embedded in `index.html`.

## Coast material review
Local branch codex/coast-materials from 04250da. Reused oak foliage, bark, breeze grass, fieldstone and moss shingle sheets at painting load on the four Coast plates. Rebuilt index.html and sw.js. Composition, source paintings and simulation code unchanged.
Checked all four base plates and compared native 1920 x 1080 daylight renders at seed 0. The earlier 1600 x 900 Coast audit capture cropped the right and bottom. See review/Coast-materials-2026-12-27 in the parent project. 49 tests passed across core, season, seasonal-art, breeze, grass, refinement and structures. Full motion and endurance testing outstanding. Awaiting owner visual review. No deployment.

## Active scene art first pass
Local codex/active-scene-art from 39ff5ce. Enabled existing Homestead people and work props, placed six Coast plants, registered brick, road and timber tiles, adjusted surface relief and selected sprite interiors. Skipped decoding old distant cottage, eastern sky and standalone reef alternatives. Original assets retained. No changes to simulation or rotation.
Built once and rendered all ten active views at 1920x1080 in a temporary Chrome harness. Both hidden destinations excluded. Conditional poses, repair states, motion and seasons left for owner review. No deployment.

## Tournament, seasons and restoration
Local branch codex/tournament-seasons-restoration from 4e1269c. Repack the seated crowd and galloping knights with art/tournament/pack_lists.py using the sibling art library. Updated character and animal finishes, seasonal ground accents, landmark materials and repair wear. Retained Chestnut's strip and existing routes and timings. Quick browser capture of ten views including staged joust completed. Full seasonal and restoration transitions await visual review. No deployment.

## Session 1 / stability — codex/stability-assets
Batch 1 from 3c1c96b. #1 residents visible, local suppression covered. #7/8 renderer replacement is atomic with a 30-second retry delay, optional bed and rider fallback, build validates keys and decoded WebP (Python Pillow required). #51 ecology reads capture the original calendar and inputs, memoized per observation. No save, clock or shoreline changes.
25 focused tests passed plus delayed ecology regression. Three cold 400-day observations 45/45/44 ms, first ecology reads 104/104/105 ms extra. This is deferral, not a full frame speedup. Browser sampled ten views across spring, winter, spring and missing bloom. Failure retry reviewed in code only. No full suite or deployment.

## Session 1 / asset management — codex/stability-assets
Batch 2 follows e7dc2d0. #4/41 bounded reuse of 16 finished sprite sheets, 13 unused public image strings omitted. #5 excluded, no shoreline work. #6/46–49 see ART_RELEASE.md and CSV for sources, reproduction and remaining per-cell limits. Tournament repack byte-identical. Standalone 62,894,571 to 61,502,142 bytes. Worker digest matched. All 30 sampled frame signatures matched Batch 1 in isolated Chrome across spring/winter/spring. Decode calls 153/154/153 to 150/135/134. Single run including ten draws per load, 11.36/12.89/9.79 s to 10.69/10.66/8.98 s. No sustained memory or device claim. Missing bloom fallback passed. Full suite and device checks deferred. No publication.

## Session 2 / batch 3 — codex/visual-continuity
From 3a15e9d. Shared gate timber and canopy exclusions for old and active repairs. Survey-space texture pitch and clean manual mask overlap on shared landmarks. No change to condition, clock, geometry, shoreline or save data. 35 targeted tests passed and standalone rebuilt. Full visual comparison follows in batch 5. Repeated and replacement repairs still need owner inspection.

## Session 2 / batch 4 — codex/visual-continuity
Added two grounded poses per team from the same knight source, preserved stride phases, adjusted team dye, pivot and lance clipping. Varied seated reactions and replaced population oval shadows with tapered contacts. No event, motion, population or save changes. Kept existing household props, horse coats and Coast stations pending evidence. 19 focused tests passed including stop/charge/turn selection. Standalone rebuilt. Final captures follow in batch 5.

## Session 2 / batch 5 — codex/visual-continuity
Varied seasonal accents, feathered dormant yard pigment masks and reduced submerged masonry relief. Close inspection found household sprites floating above the painted ground. Aligned only the render anchors for residents and household equipment. No route, schedule, save, shoreline or landscape layout changes. Existing wildlife, flock and fishing cycles retained pending motion review.

Full Node run started before the last ground correction, 396/396 passed without skips. After correction 51/51 focused tests passed including the new grounding test. Rebuilt standalone and checked ten active views at days 4, 8, 17 and 24, five staged joust frames and household poses. Isolated Chrome confirmed keyboard Grove/Home, sound toggle and worker reload with the app server unavailable. Synthetic repairs and lighting captures were taken before the final foot adjustment. No hardware endurance, complete rare-event playback, audible fidelity or uninterrupted seasonal transition review. Not deployed.

## Living world 1 — codex/living-world
Observer style preference is device-only. Contemplative remains default. Active Kingdom processions now use performer visibility gates independently of gallery seats. Existing markets and Historian milestones gain small scoring weights. No calendar, manual navigation, save or shoreline changes. 18 focused tests passed. Browser check follows batch 3.

## Living world 2 — codex/living-world
Connected existing habitat expression, forage, storm and trail recovery to cached ground pockets, moss, ferns, shrubs, fungi, weathered ivy, berries, acorns, seed heads, debris and grazed areas. No new art or simulation changes. 18 focused tests passed. Browser check follows batch 3.

## Living world 3 — codex/living-world
Bounded recent bedding marks use existing visits, use shares, trend and rain decay. Reused hollow lining, provisional Grove tit nest lining, resident tints and fledgling plumage use existing visits only. Grove foam and Ancient Spring wet edge/refraction respond to memory levels. Existing downstream runoff and melt routing retained. Naturalist weights incoming Sanctuary encounters. No shore destinations, bank geometry, save schema, animal or event schedule changes.
51 focused tests passed, then 7 resident/encounter tests after final tint changes (overlap). Chrome rendered ten views and high/low water fixtures. Observer menu, Naturalist persistence, keyboard, sound toggle and offline reload checked before final tint adjustments. No full suite, long-duration or complete breeding-cycle check. No publication.

## Living world 4 — codex/community-history
Local provisions and packing stages at existing settlement sites, food-dependent recultivation, security supplies and celebration reactions. Reused existing props and seats without changing actor counts or clocks. First-generation crop overlay was rejected by existing historical coverage and removed. All 31 targeted checks pass and standalone rebuilt. Browser review follows batch 5.

## Living world 5 - codex/community-history
Existing mounted patrol art, warm tinted for one late raid crossing when conditions allow. Recovery supplies, generation-specific repair placement and stronger Renaissance festival reactions. Retained existing exodus, return and damage systems. Settings Chronicle reads the current settlements and saved realm entries only. No save or simulation changes.
401 full suite checks passed plus separate 3-test community run including new milestone coverage. Fixed missing source template controls and rebuilt. Isolated Chrome passed ten active views, staged raid and reconstruction, Chronicle, navigation, preferences, sound and offline reload. No publication. Visual review of natural transitions remains with owner.

## Discoverability 1 - codex/discoverability
Strengthened painted grazing, bedding, seasonal grass, brook foam and Spring refraction without moving banks. Focused checks passed (visible-history whitewater). Standalone rebuilt. Full regression and long-term visual review deferred.

## Discoverability 2 - codex/discoverability
Existing cargo staged at market, quay, yard and the shared East produce route. No change to trade or population schedules. Focused checks passed (community-art population). Standalone rebuilt. Full regression and long-term visual review deferred.

## Discoverability 3 - codex/discoverability
Reused nest lining, resident palettes and visitor frames. Grove nesting remains provisional. No new encounters or animation changes. Focused checks passed (sea-motion wildlife-clip field-animals). Standalone rebuilt. Full regression and long-term visual review deferred.

## Discoverability 4 - codex/discoverability
Reused existing cargo anchors, migrant poses and seats. Stronger guard supplies on anticipated raids. Retained existing damage, recovery, generation repairs and abandonment. Focused checks passed (community-art migration guards population). Standalone rebuilt. Full regression and long-term visual review deferred.

## Discoverability 5 - codex/discovery-history
Automatic scoring accounts for event expiry during travel, fresh milestones for Historian, unseen active events for Curious and incoming encounters for Naturalist. Chronicle shows generations, surviving remnants and recorded realm totals. No changes to manual navigation, simulation, save format or shoreline scenes.
Final validation for 4 and 5 passed 405/405 tests. Isolated browser checked ten active views, preferences, Chronicle, navigation, audio toggle and offline reload. Staged five historical states across five views and compared a scheduled Tournament celebration with Renaissance reactions. Natural long-term transitions remain for owner review.
Deferred sheets, no generation: opposing forces, displaced and returning families, festivals and Renaissance, agricultural stages, wildlife lifecycles, trade and scarcity, marine lifecycles.

## Archive actors 1 - codex/archived-actors
Replaced tinted guard artwork only on the existing incursion. Source checksums and pivots in art/people/archive_actors.py. Focused checks passed (animation guards). Standalone rebuilt. Full regression and long-term visual review deferred.

## Archive actors 2 - codex/archived-actors
Departure art only. Retained return-family cells, pack traffic and all original movement. Focused checks passed (migration population calibration). Standalone rebuilt. Full regression and long-term visual review deferred.

## Archive actors 3 - codex/archived-actors
Four source poses in the existing flute slot for Renaissance celebrations only. Retained seating and existing fabrics because duplicate spectators and opaque heraldry add no clean replacement. Focused checks passed (animation population events). Standalone rebuilt. Full regression and long-term visual review deferred.

## Archive actors 4 - codex/archive-seasons
Harvest appearance follows the seasonal seedhead pulse on recultivated fields. Filled crates use existing supply and market windows. Repack with art/history/archive_harvest.py. Focused checks passed (community-art historical-art). Standalone rebuilt. Full regression and long-term visual review deferred.

## Archive actors 5 - codex/archive-seasons
Reused the compact chickadee cell for the perched fledgling and tipped existing reef fish during scheduled forage dips only. No new visits, age states, routes, save changes or shoreline edits.
Batches 4 and 5 validated with 412 engine and bird tests. All ten active views rendered in isolated Chrome. Confirmed market crates and fledgling perch plus staged ripe and cut fields. Checked Chronicle, observer preference, navigation, sound toggle and offline reload. Compared visible pixels in 77 original history cells against 328e797. Long-run aesthetic review deferred.
Optional future art: measured Renaissance canopy trim and true juvenile plumage. Marine juvenile art should wait for lifecycle state. No mandatory generation.

## Renaissance grandstand - codex/renaissance-canopy
Packed seven fittings from Everloom Art Library/New/Everloom-Renaissance-Trim.png using art/tournament/pack_trim.py. Draw only during Renaissance celebrations on the intact Tournament gallery. No scheduling, save, scene layout or shoreline changes. Unused sheet pieces remain in the library.
23 focused tests passed. Rebuilt standalone and compared isolated Chrome frames at the same celebration (seed 0, second 27480, staged Renaissance). All 13 draws occurred and differences were confined to the eave. No full suite or natural long-run review.

## Juvenile chickadee - codex/juvenile-chickadee
Packed the 12 supplied poses with art/bird/pack_juvenile.py. Only Homestead fledglings use the new cells, with painted toes, brief pre-flight crouch and rail landing. Existing adult-based fallback retained. No route, timing, save or shoreline changes.
Nine focused tests passed. Isolated browser check of seed 0 from second 950433 sampled 367 frames at 30 Hz, all 12 cells seen. Inspected 12 Homestead snapshots. Standalone rebuilt. Full regression not run.

## Marine cohorts 1 - codex/marine-cohorts
Added a read-only seasonal growth helper. No scene uses it yet. Captured baseline for 18,698 scheduled Sanctuary visits. Focused checks passed (marine-age). No new artwork, save data or shoreline edits. Full regression deferred.

## Marine cohorts 2 - codex/marine-cohorts
Reused all adult swim and glide frames. A seasonal subset of pairs has a smaller trailing calf closer to the adult. No new visits. Focused checks passed (marine-age refinement encounters). No new artwork, save data or shoreline edits. Full regression deferred.

## Marine cohorts 3 - codex/marine-cohorts
Both Sanctuary reef lanes now mix sizes in eligible schools. Turtles and rays remain solo. Seasonal age is a visual approximation derived at visit start. No new art, persistent individual identities, scheduler, camera or shoreline changes.
22 focused checks passed. Matched the baseline digest of 18,698 planned visits across seeds 0, 1 and 17 (1,000 blocks per school per seed). Isolated Chrome rendered sampled Sanctuary visits including dolphin pair, both reef lanes, turtle and ray. No full suite or long-term playback run.

## Dolphin calf - codex/marine-cohorts
Packed the 14 library frames using art/depths/pack_calf.py. Only eligible trailing juveniles use the calf strip. The existing path peaks below the adult glide threshold, so the calf uses a lower artwork blend threshold. No movement, encounter, save or shoreline changes.
18 focused tests passed. Chrome sampled 900 times in seed 0 block 1192, all 14 calf cells drawn. Checked three Sanctuary frames. Same schedule digest over 18,698 visits across three seeds. Standalone rebuilt. Full regression deferred.

## Juvenile sea turtle - codex/marine-cohorts
Packed eight existing library frames with art/depths/pack_juvenile_turtle.py. Sanctuary juveniles keep their existing size, path and stroke clock. Adult strip remains the fallback. No changes to schedules, saves or shorelines.
18 focused checks passed. Browser sampled 600 points each for adult and juvenile crossings, all eight poses per age. The before/after schedule digest matched across 18,698 visits. Standalone rebuilt. Full suite deferred.

## Audit follow-up 1 - codex/marine-cohorts
Shared the seasonal verge selection and corrected adult pose selection without changing routes. Refreshed six asset records. Marine tests 5/5 and standalone build passed. Remaining cell classification and snow review outstanding.

## Audit follow-up 2 - codex/marine-cohorts
Halved the increment for woodland and condition paint. Preserved routes, visits and coat choices. 43 focused tests passed and rebuilt. Chrome sampled Chestnut stops, Grove visits, high and low brook, Coast flock and casting cells. Retain those sheets. Full scene motion, travel and carrier handoffs need eyes on playback.

## Audit follow-up 3 - codex/marine-cohorts
Pinned the hammering stance, bench and shadow to one existing cell. Raised the Kingdom bank bird from .45 to .51 scale without moving the perch or changing the rail bird. Focused people, works, continuity and scale checks passed. Chrome drew ten active views and four staged bench poses. Verify bird identity and full motion at display size. No alternate paintings selected.

## Audit follow-up 4 - codex/marine-cohorts
Rebuild the renderer under the frame retry guard after context restoration. Reuse only the four immutable verge sources during seasonal swaps. Documented roles or source selections for 118 entries and added a registry consistency check. No storage, simulation or encounter changes. Automatic review blocked remote publication. All four checkpoints remain local.
Validation: 414/414 engine tests passed excluding shoreline.test.mjs. 157 artwork records matched. HTML digest matched sw.js. Isolated Chrome recovered after synthetic context loss and a failed restoration, navigated Grove and Home, toggled audio and reloaded offline. A synthetic 400-day world serialized identically after all ten active views. Observation 61 ms, through first draw 1015 ms including readback under load with art ready. Two more seasonal swaps reused all four sources. Real device performance, prolonged memory use, full pose visibility, original archive reconciliation, actual interrupted storage writes, service worker rollback and visual acceptance remain unverified. No deployment.

## Audit follow-up 5A - codex/marine-cohorts
Reused matching gardener poses, a beam carry and rebuild gate in existing slots. Household schedules and save state unchanged. Bench remains fixed. Deferred laundry and unrelated chores. Focused appearance, Homestead and works checks plus build passed. Full playback pending.

## Audit follow-up 5B - codex/marine-cohorts
Kept creel route and eight movement steps, rendering a four-pose basket alternative on alternate days. Fixed lookout stance by seed rather than walking in place. Weathered cart in overgrown slot. Ten checks passed and rebuilt. Full playback pending.

## Audit follow-up 5C - codex/marine-cohorts
Existing unrest post, return supplies and restoration carrier get alternative frames. Kept mounted and messenger walks moving, and retained masonry courses to preserve wall geometry. No scheduling, save or shoreline edits. 54 focused tests passed, staged station checks, standalone syntax and worker digest verified. Full playback pending. Local commits only.

## Audit follow-up 5D - codex/marine-cohorts
Extracted four grooming poses and mill sacks and barrel with art/worksites/pack_trades.py from the two existing library references. Preserved original sprites as fallbacks, carrier walk, timing, positions and saves. No new tasks for loading or leading. Shorelines excluded. 13 focused tests passed, 158 registrations verified, standalone digest matched. Chrome sampled all six cells during Coast and Kingdom checks. Long playback not assessed. Remote main still at 771537f when checked, so based on 7038e7c to retain 5A-C. Local commit only.

## Audit follow-up 5E - codex/marine-cohorts
Origin main 70f9be2 matched the 5D tree. Chronicle reports civilization days, recorded generations, permanent ruins and abandonment totals. Reused existing panorama harvest cargo, celebration garlands, Grove nest lining, Spring pad response and juvenile ray and reef fish contrast. No new routes, schedules, save fields, artwork or shoreline changes.
422/422 non-shoreline tests passed and 158 registered sources verified. Standalone digest matched. Chrome sampled ten active views, two water levels and staged Chronicle history without mutating the world. Recovery, keyboard navigation, audio toggle and offline reload passed. Long visual review pending. Local only.

## Audit follow-up 6A - codex/marine-cohorts
Refreshed from main f08dde6. Used a masked generated insert for kingdom.banner5 with an optional fallback. See reference/10H5/kingdom-arch-banner for registration and prompt. Nine tests and 159 artwork registrations passed, standalone rebuilt, Chrome staged the bridge and sampled eight settlement eras. No schedule, save or shoreline edits. Local only.

## Audit follow-up 6B - codex/marine-cohorts
Refreshed the four panorama references and registered scanline masks against the eastern overlay. Use local seasonal hill and canopy pixels behind the existing animated cloth. No generated panorama artwork, schedule, shoreline or save changes. 39 focused tests passed including persistence. Chrome staged 20 panorama cloth states and reviewed removed cloth and bridge. All 159 registrations and service worker digest matched. Full regression and extended playback not run. Local only.

## Batch 6C - codex/marine-cohorts
Added masked optional Homestead and Coast overlays from the registered worn cottage renders. Visible only during abandonment or rediscovery for unoccupied, non-remnant cottages. Component condition and repairs control opacity. No simulation, persistence or shoreline changes. Built from d982b7b (remote main was still f08dde6). 27 focused checks and 161 release records verified. Standalone digest matched. Chrome staged both extremes in each view. Prosperous captures matched the prior images pixel for pixel. Full lifecycle playback not tested. Local commit.

## P0 safety fixes | claude/p0-safety
From the 2026-12-28 audit. A device clock set back no longer freezes the world (`progress` takes the new time as the present, rewinding nothing). A failed save is retried by `keeper` in `history.mjs`, carries the world watched meanwhile, and shows "Everloom is not saving" after two failures. Saves now open across content changes: `adoptStructures` and `adoptHistory` fill new buildings, parts and settlements and set removed ones aside in `retired`. The `founding` lists are frozen: do not add new content to them. Damage to founding content is still rejected. New tests are in `engine/safety.test.mjs`. No save version change.

## 9A | codex/marine-cohorts
Stable yard baskets and shorter keep dissolve at unchanged travel duration. Nine targeted tests passed. Headless playback covered Coast to Homestead and Eastern Castle through Kingdom to Tournament. Hardware pacing untested. Vacancy review follows.

## 9B | codex/marine-cohorts
Adjusted vacant structure masks in panorama and Kingdom plus vacant Tournament cloth. Occupied comparisons unchanged. All 22 targeted tests and worker hash check passed. Reviewed staged reconstruction, vacancy, celebration, joust, winter and weather frames and three forward trips in headless Chrome. Overview remains subtle at fit size. Device pacing and organic long-term progression untested.

## 10A | codex/marine-cohorts
Reduced calf haze during growth and added soft contact shadows for Sanctuary crab and octopus. Seven water and marine tests passed. Compared staged daylight encounters in Chrome. Natural encounter timing unmodified and not remeasured.

## 10B | codex/marine-cohorts
Cooled vacant keep and village faces on the shared panorama only. Compared staged vacant and occupied views, including Kingdom and Tournament controls. Overview remains subtle at full fit. 28 targeted tests passed and worker digest matched. No transition changes. No long-run simulation test.

## 11A | codex/marine-cohorts
Coast miller settles beside the barrel. Existing unloading cell supplies the sack during the same visit and rest cycle. No new state. 15 targeted tests passed and matched six-second Chrome sequences reviewed. The sack is small at full scale. Follow-up across scenes should compare independently timed props and actors, plus lighting overrides versus schedules. No other routes changed.

## 11B | codex/marine-cohorts
Local orders deplete stock without duplicate milestone piles. Roof work selects beam art. 24 tests passed and 8 staged yard frames reviewed. No timeline or save changes.

## 11C | codex/marine-cohorts
Reused the forge and stable sheets. 13 tests passed and sampled active and night playback in Chrome. Smoke and banked light remain separate from strikes. No schedule changes.

## 11D | codex/marine-cohorts
Live acts own bookings. Distinct slots identify repeated jousts. Camera respects weather and spectators follow attendance. At 32x longer acts finish their visual fades within the existing slot. Fixed packaged attendance export. 91 combined tests passed. Chrome sampled 4x and 32x plus rain, rendered all ten active views and build digest verified. Device pacing untested.

## 11E | codex/marine-cohorts
Coast and panorama share the Coast wheel clock and rest phase. Trade checks use mill activity and existing wheel safety threshold. 18 targeted tests passed. Reviewed matched mill frames including idle and handoff. No save or visit clock changes.

## 11F | codex/marine-cohorts
Eastern pan weather follows camera position. Both pasture views share joust emphasis on unchanged tracks. Fair and joust viewing credit requires the live act in Tournament. 58 checks passed, packaged build digest verified, all ten views rendered, sampled rainy pan and paired horse playback. No long-duration director test.

## 12A | codex/marine-cohorts
Audited Kingdom and Fold in seed 7. Only the cottage had excess starting wear. Unoccupied legacy saves retain seeded loss. Six structure checks passed including split save replay. Existing orders and history kept.

## 12B | codex/marine-cohorts
Settlers can arrive and work without showing ordinary household routines. Guards and through traffic retained. Physical thresholds use roof .65, masonry .55, foundation .45, door .4. 30 checks passed.

## 12C | codex/marine-cohorts
New essential home orders take 12 architecture hours, other essential jobs 48. Active orders and queue cursors preserved. Early order and bounded long absence tests passed. Replayed seed 7 through renaissance.

## 12D | codex/marine-cohorts
Shared original work start across policy changes. No hearth in unusable homes. Regional Fold supply cues use local jobs. 67 focused tests passed. Reviewed 18 packaged frames with seasonal base held fixed. Seed 7 reloads retained age at nine checkpoints. Full multi-generation suite separate.

## 12E | codex/marine-cohorts
Tie household routines to usable shelter in Homestead and Kingdom. Basic chores resume before leisure, and neighbours need both homes. Existing schedules and population simulation remain in place. No save or shoreline changes.
61 focused tests passed. Rebuilt index and verified service worker digest. Synthetic seeds 2, 4, 7, 9 showed first Kingdom routines 0 to 72 simulated hours after the first usable shelter. Eligibility does not guarantee immediate appearance. No visual playback check.

## 12F | codex/marine-cohorts
Kingdom bridge and lane walks bypass only regional travel eligibility. Household readiness, schedules, caps and save data remain unchanged. 26 focused tests passed. First bridge activity in seeds 2, 4, 7, 9 appeared after 0, 0, 25, 40 simulated minutes respectively. Rebuilt bundle. No shoreline changes.

## 12G | codex/marine-cohorts
Lane walker follows the exposed path east of the blossom with the original travel duration. Lane and bridge walkers use larger, higher contrast existing sprites. No population, save or shoreline changes. 16 focused tests passed. Checked three lane frames and one bridge frame against 12F in seed 7.

## 13A | codex/marine-cohorts
Shared wheel health, occupancy and trade check for both mill hand routes and existing worksite deliveries. Rebuilt. Consolidated playback follows 13C.

## 13B | codex/marine-cohorts
Use local house orders instead of duplicate regional supplies. Hold village trade until a home is usable. Pause garden tasks during garden repairs. Rebuilt and passed 61 focused tests across 13A and 13B.

## 13C | codex/marine-cohorts
Shared meeting rolls, synchronized paths, two-slot admission, clear sightlines and far-side bridge messenger. 61 focused tests passed. Fixed bundled mill declaration initialization in 13A. Chrome seed 7 replay checked Coast mill on/off, Homestead abandonment through return, Kingdom meetings, restoration and bridge passes. Synthetic garden work blocked gardening while feeding continued. Bundle digest verified. No save, shoreline or cap changes.

## 14A | codex/marine-cohorts
Scheduled grain loads reuse the mill sack and existing crate anchors. Reconstructed from current conditions, daily carrier rolls and the first eligible eastbound freight within twelve slots, not a persisted inventory. Eight community tests passed. Seed 7, hour 48, offsets 600/730/800 showed quay load, departure and market arrival in Chrome.

## 14B | codex/marine-cohorts
Pause repaired wheels, shaft and sails. Extend bench activity within existing limits for open Kingdom jobs, consume local timber and tiles. Match the chestnut to the groom and bay to the hay station by coat. Each painted pair fades together. Seed 7 Chrome playback checked stable visits and synthetic repair progress. 64 focused tests passed and bundle digest verified. No save, cap or shoreline changes.

## 15A | codex/marine-cohorts
Western chimney uses yard air. Daily routines fade before shelter thresholds, trade stock packs down, and both pasture scales and director use inland exposure. Existing rain, runoff, snow memory and visit schedules retained. 14 tests passed. Chrome sampled three controlled rain strengths at seed 7 second 85.

## 15B | codex/marine-cohorts
Seeded household wake and bedtime schedules agree across valley views. Trade displays taper at opening and closing. Castle watch handoff uses one slot per guard. 79 focused tests passed. Checked eight seed 7 Chrome frames from 18:00 to 07:00 and verified bundle digest. No save, population limit or shoreline changes.

## 16A | codex/marine-cohorts
Use local founding or return annals for two seasonal roles. Day 8 starts adult garden work, day 20 elder rest, the next generation resets the cycle. Visual cohorts only, not individual biographies. Controlled seed 7 summer playback at days 2, 12 and 24 plus return test passed. No save schema change.

## 16B | codex/marine-cohorts
Renaissance trim and attendants follow audience arrival and departure. Existing stall follows eligible jousts and celebrations without adding market days. Controlled seed 7 Chrome playback covered five event phases. 112 tests passed, then the additional cancellation regression passed with the community suite. Digest verified. No save or cap changes.

## 17A | codex/marine-cohorts
Grove uses the existing juvenile sheet on selected flight blocks for four days after fledging. Yard kits grow seasonally and browsers react to nearby residents. Panorama browsers watch for predators and graze in quiet abandoned meadows. 31 focused tests passed. Chrome seed 7 verified Grove and yard frames. Panorama played but the hare was difficult to distinguish in grass. Bundle digest verified. No scheduler, save or shoreline changes.

## 18A | codex/marine-cohorts
Live device local hours 07:00 to before 19:00 gate mounted events and their camera cues. Simulations pass the local hour to observe explicitly. Non-fair days alternate solo and paired sessions hourly from 08:30 through 17:30 world time. Formal rounds at 08:30, 11:30, 13:30 and 16:30. Existing weather, season, festival and population gates retained. 46 tests and seed 7 Chrome samples including local closing time passed. No save or shoreline changes.
