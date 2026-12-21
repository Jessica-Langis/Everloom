# G · Root Hollow · Production art v1

![Static plate](hollow.png)

Both PNGs are original image generation outputs. The first adapts the archived Ancient Grove composition A.png using B.png for the far bank. Detail varies from A. The second uses hollow.png as the pigment and botanical reference. Keep both lossless sources and both original studies. The native 1671 × 941 frame fits inside the viewing area without stretching.

Run `python art/grove/review.py /tmp/grove` with Chromium and Python Playwright to build the standalone still and layer review and check bounds and restoration. No changes to the live renderer or saved world.

The manifest and painter in layers.mjs keep the oak, original foliage, timber, original lighting and reflections fixed. Only the additional transparent specimens pivot or change size. Use shelter and local wind at their attachments. Growth and decay here control a seedling and a fungal fruiting body. Larger timber changes require new registered replacements. Shade, stream glints and inlet ripples are separate illustrative passes. Leave most of the pool quiet.

Actors are optional drawing callbacks clipped to habitat windows. Use the hollow for nesting, limb and roots for squirrels, damp margin for frogs, bank for butterflies, open water for dragonflies and the distant gap for deer. Masks are preliminary. Future species work needs foot contacts, concealment and perches tested against actual poses. Keep absence valid and let world conditions drive visits. No encounter schedule, animated animals or time simulation in this art review.

The owner approved this visual foundation. The review build checks the approved image hashes. Root-Hollow-Motion.html separately samples coastal weather for a sheltered fern, seedling, oak spray and shade. The inlet carries glints and occasional spreading rings. Rings approximate water disturbances pending simulation events. No wildlife or navigation is enabled. The study pauses for reduced motion.

Grove-Visitors.html is an independent wildlife proof. visitors.png is a generated transparent pose sheet referenced to hollow.png. turn.png is a generated front pose referenced to visitors.png. Both are approved for the first wildlife study at 32c45ba. Review bookmarks use seed 13. Free observation selects a fresh seed. The two species reuse the excursion planner with separate salts. The bird stays within the hollow. Squirrel travel is limited to two short paths with a painted turn and simple contact shadow. The two paths are separate sightings. Habitat masks do not yet model every leaf. The test captures native-scale crops for review.

Grove-Pool.html adds the approved pool study visitors from pool.png, generated against hollow.png. Each species samples independent world-time excursions. Seed 13 provides bookmarks. Free observation draws a new seed. Dragonfly dips cause a separate ring from the inlet. The butterfly and distant doe retain single painted poses, with projected butterfly wing motion and a grass screen for the doe. The frog uses the separate strip below.

## Grove environment pass

Run `python art/grove/review.py /tmp/wood` for a wildlife-free Root-Hollow-Motion.html and a separate Grove-Pool.html with visitors. The environment review checks independent movement, exclusion regions and restoration at native resolution, including equality over the two floating leaves with and without other effects.

woodwater.mjs uses short stream runs, broken light and shade in the reflected canopy, inlet rings and two native leaf silhouettes. The water immediately above each supplies a fixed repair within the silhouette and its two-pixel fringe. Leaves trace bounded eddies. Occasional shedding uses the world seed and time, including quiet intervals. The motion of the reflections is suggested by highlights and dark troughs. No painted shore or reflection is resampled during travel.

understory.mjs attaches selected small atlas specimens at separate pivots. Sedges use fixed roots and flexible tips. Localized pools of light respond to the coastal front. The original static trees and grasses remain underneath. Use the environment's only field to isolate brook, surface, drift, wind, light or fall for inspection.

## Bullfrog at the near root

From the repository root run `node art/animals/pack-frog.mjs` with FFmpeg on the path. Ten hand-traced outlines isolate the resting, crouching, launching, airborne and swimming poses from the supplied American Bullfrog Animation Sheet.png. The original bank and water on that sheet stay out of the scene. Only frog.png is added to the embedded assets. The protected pool.png still contains the original frog.

The existing excursion decides absence, duration, offset, direction and whether the frog enters the water. A visit can stay on the root, leap into the pond and swim away, or swim in and leap to the root. There is one near-bank route. The eye anchors the arc and the waterline conceals the dive. The wake follows the swimmer while the splash rings expand from a fixed point. These are local painter effects. The frog does not change pond flow or saved history.

Run `node --test art/grove/pool.test.mjs art/grove/frog.test.mjs` for timing and contact checks. In the packaged environment review, use #jump, #swim, #bank and #rest. Select the same bookmark to replay, and toggle Detail to compare with normal scale. Grove-Pool.html has separate seed 13 bookmarks. Check the foot contact, return and water entry visually. Poses are discrete and the submerged body is approximate. Owner acceptance remains open.

Two paired 120-interval headless Chromium 156 samples at 1080p from seed 1, age 481 seconds gave 33.3 ms median and 33.4 ms p95 both here and at ed0afd2. Maxima were 100.0 and 83.4 ms here versus 66.6 and 33.4 ms previously. A separate 190-interval diagnostic recorded a 117 ms interval even with frog painting disabled in the same build. The longest measured synchronous frog call took 0.4 ms, excluding deferred raster work. The source of the stalls is unresolved. Target PC and sustained performance remain open.

## Dragonfly at the reed

Run `node art/animals/pack-dragonfly.mjs` at the repository root with FFmpeg. The profile from Rest 1 and two wings from Detail 1 of Dragonfly Animation Sheet in Nature.png form dragonfly.png. The two wing pairs pivot separately, with translucent strokes and a reduced apparent beat to limit flicker. The original pool.png is unchanged.

The existing weather and world-time plan still controls visits, midpoint and dip probability. One route links the left root to the right edge, with a stop on the near reed. Direction now uses the existing reverse flag. The head touches the pond only on dip visits. Two short ripples remain at that point. These are painted approximations.

Use #reed, #touch, #hover and #return in the packaged environment review. Run `node --test art/grove/dragonfly.test.mjs` for timing and path checks. The Grove browser review sweeps the wings through 672 positions around water contact. Owner acceptance remains open.

## Great horned owl at dusk

The supplied Great Horned Owl Animation Sheet.png contains opaque backgrounds. Run `node art/animals/pack-owl.mjs` with FFmpeg to isolate the torso, head angles, eyelids, takeoff, flight and landing components in owl.png. The eyes and talons have independent registration points. In flight the far wing, body and near wing draw in depth order. The first and last poses disappear behind the trunk and beyond the right edge. No changes to the oak or lighting are needed.

The current review uses one path to the raised root at (666, 498). Ecological opportunities run from 19:01 to 04:30, with reduced chances after 21:30. The visible sky must also stay at or above 0.35 night intensity for the longest possible visit. The delay after the daytime residents shelter keeps their excursions intact. Each nine-minute window has a seed-dependent chance of a visit, filtered by rainfall at departure. A stay lasts 21–39 seconds including travel. The owl can look toward a visiting frog. The frog and other residents keep their own schedules. The director applies the existing Grove interest rule. The owl does not force a camera change.

Run `node --test art/grove/owl.test.mjs` for dusk timing, resident overlap, landing and seek checks. Use #owl, #watch, #glance and #flight in the packaged environment review. The flight bookmark opens at normal scale. The revised #glance bookmark uses seed 1, age 558254 seconds, with both frog and owl present in darkness. The independent Grove-Pool.html uses a different seed. The landing and launch still use discrete painted poses. Calls, hunting and additional perches are outside this pass. Visual acceptance remains open.

Short 1080p headless Chromium 156 checks used 120 frame intervals after warmup, seed 1. At age 41262 seconds, the combined build measured 16.7 / 33.4 / 50.0 ms median / p95 / max compared with 33.3 / 50.0 / 66.7 in the dragonfly build. At age 15 seconds, the combined build measured 33.3 / 33.4 / 33.4 ms. The earlier dragonfly-only sample at that age gave 33.3 / 50.0 / 50.1. Cloud timing varies, including on the published baseline. No sustained or target PC conclusion.

## 10G.8 repaint note
The live plate is now the owner-approved acrylic repaint in `art/acrylic/hollow.webp`, which has a different composition from the original `hollow.png` described above (a three-curtain waterfall instead of the creek, a spiral knot nest, a lower pool). The painters in this folder use coordinates re-registered to it; the record is `10G8_GROVE_INTEGRATION.md` and `reference/10G.8/`. `hollow.png` here is the protected original and is no longer what the engine draws.

## 10G.9 visual integration note
Botany now comes from `botany_impasto.png`, built by `prepare_botany.py` from existing approved impasto woodland sprites (10G.4B library fern clump, 10G.6 oak sprays, gold oak cluster, single oak leaves cut from `autumn-branch-sparse`; hashes and pivots in `botany_impasto.sources.json`). The old `art/grass/botany.png` atlas is no longer used by the Grove. The flat vector leaf silhouettes are gone: floating and falling leaves are textured oak-leaf sprites. Sprays are tinted by `scene.environment.oak` (warm in autumn, faded by bare). The painted canopy is static, so winter cannot become fully bare without seasonal plates. Record: `10G9_GROVE_VISUAL_AND_PACKAGES.md`.
