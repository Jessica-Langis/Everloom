# Assignment 6D — Performance, Validation and Visible-History Completion

**Status:** draft brief, built from the 6C deferrals in HANDOFF.md and BACKLOG.md. The owner should add PC/TV review findings under §3 before issuing it.

## 1. Starting point

- Branch `claude/assignment-6d` from `claude/assignment-6c` (`e378659`), or from `main` if 6C has been merged by then. Verify that `e378659` is an ancestor.
- Before any work, read: AGENTS, VISION, ART_DIRECTION, ARCHITECTURE, DECISIONS, HANDOFF (6C section first), BACKLOG (6C entry), and `engine/ENVIRONMENT.md`.
- Protected, as in 6C:
  - approved artwork, geographic anchors and IDs;
  - simulation, memory and ecology values and calibration;
  - wildlife scheduling, the director, camera compositions and transitions;
  - borders, UI and settings;
  - save format and persistence semantics;
  - offline operation;
  - 1920 × 1080 rendering.
- Every 6C visual capability must survive. Reduce secondary effect complexity before core visual quality. If a capability has to be removed or cut back noticeably, document it and ask the owner first.

## 2. Priority order

1. Performance (P0)
2. Validation and reliability (P0)
3. Owner-review corrections to 6C visuals (P0; listed in §3)
4. Unimplemented 6C items (P1)
5. Cheap P2 items, optional

Do not start a lower priority while a higher one is open.

## 3. Owner review findings from 6C

*(Owner to fill in after PC/TV testing.)* The 6C review areas were:
- snow patchiness and brightness;
- puddle look;
- footprint and trail legibility;
- water-edge bands;
- panorama water strength;
- storm vegetation response;
- Homestead reclamation;
- the Sunken Sanctuary turtle repair.

Any corrections stay localized to the named effect, with no global style changes.

## 4. P0 — Performance

**Measured in 6C.** These are headless software-rendered numbers at 1920 × 1080, median per frame, ±10–15 ms noise, with no GPU or TV measurement. Extra time per frame compared with main:

| Views | Extra time per frame |
|---|---|
| Tapestry, overview, east | +15–25 ms |
| Homestead, kingdom, tournament | +10–20 ms |
| Coast, grove | +5–10 ms |
| Spring, sanctuary | none |

**Requirements**

1. **Baseline first.** Measure main against the 6C branch under identical conditions: the same machine, views, world times and seed, with interleaved runs and a median of medians. Include the owner's PC and, if possible, the TV. Do not assume GPU acceleration removes the regression.
2. **Target.** Steady-state frame time within the measurement noise of main in every view, or a documented residual with its cause. Agree a per-view budget with the owner from the PC/TV numbers.
3. **Profile before changing anything.** The 6C candidates, in suggested order:
   - **Panorama water** (`engine/panorama-water.mjs`):
     - cheaper shimmer, with fewer row draws or a lower-resolution region surface;
     - fewer current glints;
     - masking only the regions in view.
   - **Per-frame prints** (`printPass` in `engine/traces.mjs`):
     - bound the mark count;
     - move settled (non-advancing) prints into the cached history surface, leaving only in-progress passes per frame.
   - **History surface resolution:** at overview scale, use a lower-resolution surface when the panorama is shown at about 1.4 px per unit.
   - **Blit area:** tighter occupied runs, possibly per-view rather than per-painting.
4. **First visit.** Today the layers appear about a second after the first arrival at a view. Reduce that delay:
   - finer generator slices;
   - prepare the likely next destination during idle time;
   - a short fade-in so layers never pop.
   
   Never block a frame or start-up, because blocking caused the 6C update failure.
5. **Constraints.**
   - No per-frame allocation in history paths.
   - No history regeneration inside ordinary frames.
   - Bounded caches; today two history surfaces are kept, about 6–10 MB each.
   - Report memory use alongside timing.
6. **Endurance.** Run at least two hours with observer auto-navigation. Record frame-time percentiles, long tasks, memory growth and any visual drift.

## 5. P0 — Validation and reliability

1. **`engine/navigation_test.py` "Missing layer".**
   - This fails on main too. The tapestry→grove (and dive) routes intentionally skip a layer while its reveal or fade is 0 ("never composite all three paintings").
   - Correct the assertion so it requires each layer whose contribution is greater than 0 to be painted, and checks that skipped layers truly contribute nothing. Equivalent pixel checks are acceptable.
   - Do not weaken the other checks: opaque endpoints, exact arrivals, interruption continuity, blank corners.
2. **`engine/browser_test.py`.**
   - Re-run it on the final 6D package. It passed 3/3 in 6C on the same code with freshly encoded artwork, but was not re-run on the final package.
   - It must pass repeatedly, at least 5 runs, with no changes to test strictness or persistence semantics.
3. **Packaging.**
   - Build with `engine/build.py`, then run `engine/keep_embedded.py OUT index.html [changed keys]`.
   - Verify every embedded image is a complete RIFF/WEBP container and that the `sw.js` digest equals the index.html SHA-256.
4. **Browser test tooling.** The Python Playwright these tests need is not installed in the repository environment. Document a pinned, reproducible way to run both tests. Do not run `playwright install`, and use the existing Chromium.

## 6. P1 — Unimplemented 6C items

All of these read existing contracts only (`ecologyFor`, `memoryFor`), stay within existing pockets, routes and painted plants, and add no new artwork.

1. **Forage.** Berries on the existing thorn and hedge (`forage.berries`) and seedheads on existing grass heads (`forage.seeds`), where the paintings already carry those plants.
2. **Seasonal expression.** Apply `habitat.expression` to the moss, fern, fungi, sapling and ivy strength already drawn by `engine/ground.mjs` and the canopy, including fern bronze, ivy flush and winter tint. Keep the ground cache deterministic: use values sampled at the cached minute, or document the approach.
3. **Nest cues.** Lining and occupancy cues from `nest`, with `activity` driving visit frequency. Only where existing nest art supports it. Grove stages stay provisional.
4. **Frost.** Confirm the existing frost highlights read correctly with memory frost alongside the 6C wetness and snow.

## 7. P2 — Only where cheap and after P0/P1

- horse turning;
- marine swimming;
- sky phenomena positioning;
- night reflections on water;
- parallax;
- feathers;
- interrupted transitions;
- surface weather seen from underwater.

Thunder may stay deferred.

## 8. Out of scope

- new territories, species or simulation systems;
- wildlife scheduling changes;
- memory or ecology recalibration without owner approval;
- eras, flooding, erosion, wildfire or major deterioration;
- UI redesign;
- new artwork generation;
- general tech debt and refactoring;
- dependency upgrades;
- deployment.

## 9. Validation required

- Node suite: `node --test engine/*.test.mjs art/*/*.test.mjs`, all passing.
- Unchanged simulation, memory and ecology values.
- Both Python browser tests passing, per §5.
- Packaged start-up with no uncaught errors in any of the ten views.
- Performance comparison table against main, per §4. Report actual numbers and conditions, not estimates.
- Endurance run results.
- Keep screenshots minimal; the owner performs visual and TV acceptance.

## 10. Completion

1. Rebuild `index.html` and a matching `sw.js`.
2. Update HANDOFF.md and BACKLOG.md with:
   - what changed and why;
   - the performance tables;
   - test results;
   - remaining limitations;
   - deferrals.
3. Commit and push to `claude/assignment-6d` and verify the remote branch. Do not merge or deploy.
4. Final report:
   - branch and commit;
   - completed P0/P1/P2 items;
   - files changed and reasons;
   - performance against main per view;
   - validation results;
   - unresolved issues and acceptance status.

**Governing principle:** keep the living history 6C made visible, and make it cost no more than the painting can afford.
