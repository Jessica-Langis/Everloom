# 9F · Making history visible

Verified origin/main 9261183. See art/history/README.md for external sources,
exclusions and manifest conventions. Owner visual acceptance open throughout.
Run `git log --oneline 9261183..HEAD` for phase commits.

- A · Surveyed eight rounds, 39 unique PNGs including 27 previously registered. Checked duplicate ZIP hashes, source dimensions, alpha and extracted atlas on contrasting ground. 59 prepared cells, alignment pending. No landscape changes.
- B · Partial. Roof faces on all three village homes, selected flues, walls, sill, shutters, door and timber. Fold retains existing three-view masks. One eight-scenario culling and material test passed.
- C · Partial. Keep wall faces, battlements, terrace and Tournament gate. Flags untouched. Two tests passed including Keep ownership and closure.
- D · Partial. Both mills and three crossings have native face patches, wheels use their turning transforms. Windmill stone foot and Fold road only. Three tests passed.
- E · Partial. Registered seating timber, rail, fence and approach. Suppressed seated and side spectators during structural work, vacancy or unsafe conditions. Four tests passed.
- F · Partial. Seasonal field, terrace, track and verge samples use existing reclamation and recovery. Five tests passed.
- G · Partial. Abandoned handcarts in Kingdom and Tournament, stationary Tournament traveler during rediscovery. No baked effects or simulated walking. Six tests passed.
- H · Partial. One stationary seven-frame mason cycle and seven material, cart or scaffold placements tied to individual pending jobs. Seven tests passed.
- I · Partial. Ten placements keyed to permanent losses. Eight tests passed including saved mill loss, 1,000 days and drained catch-up.
- J · Reviewed nine synthetic conditions from original through recovered remnants in all ten destinations. Adjusted the approach shear, contact shadows, mill scaffold and close Fold resolution. Added Fold flue, roof repairs, timber, door and garden wall. Final atlas has 61 referenced cells, 89 face rectangles and 32 conditional sites. See [actual coverage](art/ARCHITECTURE.md#9f--registered-materials-and-sites) and [manifest](art/history/manifest.tsv).

## Checks and handoff

A–I commits in order are c6f04dc, f57f572, 1929095, 26aefe0, 026fa86,
a795c6b, 03b5c25, 5267393 and a3b08a9. J is the package and review commit.
Use the 9261183 package as a pair with its worker for rollback.

- Node suite in batches, including art tests and the final focused rerun, 185/187 passing. All 11 history art tests pass. The unchanged baseline engine suite passed 144/146.
- Existing director failure in core.test.mjs reaches nine of ten destinations after manual resume.
- Separate existing continuity.test.mjs failure compares reclamation for seed 1 at 63,072,000 seconds before catch-up settles. The same ecology diff reproduced on 9261183. No simulation or save algorithm was changed.
- Rebuild with `python engine/build.py .`, then `python engine/keep_embedded.py . BASE_HTML historyArt` using the 9E HTML. Run `python engine/history_review.py BASE_HTML OUTPUT_DIRECTORY`. All 81 previous images matched exactly and the worker digest matched. HTML grew 921,824 bytes. One 768 × 807 atlas adds about 2.36 MiB decoded RGBA. No per-frame image processing.
- Standalone offline navigation exceeded the stock 12-second Grove timeout under load. Repeating with a 45-second allowance passed entry, return and the 21-second manual hold. No change to production timing.
- Chromium at 1920 × 1080 rendered 90 fixtures. Grove, Spring and Sanctuary PNGs matched across states. No separate Ocean destination or underwater hook. Reviewed selected crops at close range. The fixtures stress concurrent states and do not predict their frequency.
- Median ms per frame across six views for 9E and 9F respectively were 24.68/26.32 original, 21.67/24.31 damaged and 23.41/23.05 rebuilding. Ten timed batches after two warmups in cloud Chromium. The slower damaged sample warrants target TV profiling. No sustained frame-rate or TV acceptance claim.

Owner review remains open for close texture fit, distant landmark identities,
the 0.6 unrest threshold, repairs, shadows, seasonal growth and transitions.
Missing movement includes burdened families, guarded patrols, loaded wagon
travel, returning groups, carpenter and laborer cycles, ladder work and
clearing. The scout stays still. No mass departures, orphan market stalls,
new fires or unrelated relics. Need matched masks before structural collapse,
additional silhouettes, rotating damage or full architectural replacement.
