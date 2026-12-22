# Assignment 10G — closure report and release candidate

**Status: release candidate ready for owner acceptance. Nothing merged or published.** Branch `claude/confident-tesla-o1jnpb`; bundle and service worker rebuilt together. Published baseline: release `7af6ec6` (`index.html` 40,945,761 bytes).

## What the release candidate adds to the published tapestry
| Item | Where | Commit |
|---|---|---|
| Manual Lighting menu (Natural, Sunrise, Daylight, Sunset, Night), visual only, preference stored locally apart from saves, smooth transitions, all ten destinations | `engine/lighting.mjs`, `main.mjs`, `index.html`, small shared refactor in `environment.mjs`/`night.mjs`/`hearth.mjs` | `0bcb560` |
| Kingdom foreground whitewater restored (foam and ripple registration to the repainted rapids) | `engine/water.mjs`, `engine/kingdom.mjs`, `whitewater.test.mjs` | `37080cd` |
| Warm sunrise/sunset clouds from the existing impasto cloud atlas | `engine/moonlight.mjs` | `37080cd` |
| Two companion kelp plants beside the existing rooted kelp in the Sanctuary (existing `kelpTip` sprite, no new asset) | `engine/sanctuary.mjs` | this commit |
Each item is independent; the lighting menu and the whitewater fix can be released without the others.

## Artwork integrated, shared assets, animation improvements by destination
No painting was replaced or edited. (10G.13 showed that texture transfer onto static paintings fails; the owner has since accepted static plates as they are.)
- **Whole Tapestry, East, Overview, Coast, Homestead, Kingdom, Tournament** (every sky destination): one shared cloud function and atlas, now with sunrise/sunset tinting.
- **Kingdom:** whitewater and ripples follow the repainted foam (14 foam/ripple stamps, 5 runs, same atlas); mill wheel verified moving.
- **Sunken Sanctuary:** two additional swaying kelp plants share the existing `kelpTip` atlas and anchor next to the kelp already planted; they sit in the existing kelp bed, clear of the channel, ruins and swim lanes. The large painted edge strands stay static (accepted).
- **Opportunities reviewed and left as is** (no suitable existing asset, or the change was not clearly better): Pond Approach (crossed briefly during the descent, no runtime vegetation system), Ancient Spring (already has `springReeds`/`springRushes` and lilies), Tournament and Homestead foreground foliage (the library's vegetation sprites would be new registered assets, which this brief says not to add, and the plates already carry painted foreground vegetation), Coast surf (already animated), seasonal leaf, snow and frost systems (already shared across destinations).

## Visual defects corrected
Kingdom whitewater (root cause: the repaint outgrew the 10C foam regions). Panorama water masks and waterfalls and Sanctuary water were measured and found healthy; no repaint-caused registration defect (`10G12_ARTWORK_QUEUE.md`). Not defects: the third stream fall and the static edge kelp predate the repaints.

## Before and after
Lighting day/night for all ten destinations: `reference/10G.15/all_destinations_day_night.jpg` (no page errors). Whitewater recording: `reference/10G.12/recordings/kingdom_whitewater_after.gif`. Dusk clouds: `reference/10G.12/sky_*_lighting.jpg`. Kelp: `reference/10G.15` sheet (Sanctuary row) and `reference/10G.13/evidence/`.
Honest note: the kelp change is subtle (a slightly fuller kelp bed); the whitewater and lighting changes are the visible ones.

## Tests
- `lighting.test.mjs` 7 pass; `whitewater.test.mjs` 1 pass; clock, environment, hearth, night, nightwatch, settlements, visible-history, water, moonlight and related suites: 36 of 37 pass in the last focused run. The one failure (`clock.test.mjs` "pacing factor", reads `world.mjs` relative to the working directory) fails identically at the published release `7af6ec6`: pre-existing, listed in the backlog.
- Browser, built bundle: all ten destinations × five lighting options with no page errors; `browser_test.py` (legacy migration, offline, 12-day absence, backup recovery, mismatched update, future-save protection) passes; the lighting preference survives reload and Natural clears it.
- Reference checks: 4A 177 (registry regenerated for the new kelp plants), 4B 39, 10G.10 33, 10G.12 packages 55.
- **Not run in this pass:** the full 54-file Node sweep (two files hit the 150 s cap at the published baseline too), and fresh frame-by-frame checks of wildlife, inhabitants and seasonal vegetation; those systems are untouched and their existing tests are in the sweeps above. `navigation_test.py` and `oak_test.py` failed identically on the published build.

## Bundle and memory against the published baseline
`index.html` 40,945,761 → 40,952,416 bytes (+6,655, +0.016%); `sw.js` regenerated with the new digest. No plate, atlas or sprite was added or enlarged, so decoded plate memory is unchanged; the only new allocation is the warm-cloud canvas (1600×485 RGBA, about 3.1 MB) which exists only at dusk and dawn. Nothing resident twice; no extra rendering pass.

## Remaining artistic limitations (accepted)
Photographic plates (Pond Approach, Shoreline, Surf, Sanctuary) read calmer than the knife-painted ones; baked clouds in the Coast, Panorama and Homestead skies are softer than the Kingdom's; painted edge kelp is static; no water-surface brushwork upgrade. All are artwork, not engine, problems.

## Optional future artistic-enhancement backlog (no longer 10G completion requirements)
New paintings only, packages already built: Pond Approach v4 (`reference/10G.11/`), Ancient Spring frameless, K1 Kingdom, K2 Tapestry, C1 clouds (Homestead sky needs owner consent as it touches a benchmark), Sessions 2 to 6 (`reference/10G.9/`). Order and dependencies: `10G12_ARTWORK_QUEUE.md`.

## Deferred backlog (after acceptance, in order: bug remediation, then performance)
Bugs (recorded, unfixed): `clock.test.mjs` cwd-dependent test; owl (2), bird visit (1), doe family (1), fox visit (4), memory (1), persistence timing (1) failures and `intelligence`/`settlements` timeouts at the published baseline; `navigation_test.py` "Missing layer"; `oak_test.py` assertion; stream fall 3 (x 573) has almost no water pigment under it; repository cleanup (17 archive tags, branch deletions, `BRANCH_RECONCILIATION.md`). Performance: unchanged plan; baseline in `PERFORMANCE.md` and `reference/perf_baseline_10F4A.json`.

## Release
Publication needs your acceptance; then merge by fast-forward as for 10G.10, verify Pages and the live digest, close 10G, and start bug remediation. Rollback: the previous release commit `7af6ec6` and tag-less branch history remain.
