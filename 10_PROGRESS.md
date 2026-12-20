# Assignment 10 progress

- 10A · Prepared [four offline atlases](art/evolution/README.md) from 17 new sheets. Reused 39 previous ledger entries. Reviewed 1,170 candidates and recorded 98 exclusions. Merchant ZIP pair unavailable. Verified alpha round trip, bounds, hashes, padding and sequence references. No engine or package changes. No browser, deployment or PC performance tests.
- 10B · Added ten faces (roof gap, rafters, repair trace, three chimney, one door leaf, three keep ashlar) to the 9F atlas, selected by existing visual states. Rejected whole doors, framed windows, ruins, sails, wheels, crossings and Tournament timber. See [10B ledger](art/ARCHITECTURE.md#10b--architectural-evolution-ledger). 16 targeted tests in historical-art.test.mjs pass, plus visible-history and structures tests. Build and startup clean. Owner visual review open.
- 10C · Added six reclamation cells (overgrown field, tilled soil, plough, foundation, ivy mound, overgrown lane) to the history atlas, driven by existing `life.reclaim`, restoration progress and permanent remnants. Gardens, wells and larger ruins rejected. See [10C ledger](art/ARCHITECTURE.md#10c--natural-reclamation-ledger). Targeted historical-art, visible-history and structures tests pass (26). Build clean, protected frames identical in one packaged review. `engine/browser_test.py` fails at its time-selector assertion (not investigated; not compared against main). Owner visual review open.
- 10D.1 · Animation foundation (`engine/animation.mjs`, conventions in [art/people/README.md](art/people/README.md)), 36 sheet 07 cells in `art/people/guards.webp` (rebuilt by `art/evolution/integrate_10d1.py`), and `engine/guards.mjs`: two stationary posts, a wall foot patrol, a mounted road patrol, a gate attendant, a foot messenger, and heralds for lists and procession. Driven by era, `life.unrest`, weather stress and daylight; prosperity shows one post, the attendant and rare messenger. No new save fields. Tests: animation (6) and guards (8) pass with population (all 12 files ok). Package rebuilt, no page errors, three single-frame visual checks (gate, bridge rider, lists herald). Owner visual review open.
- 10D.2 · Unstarted. Migration, departures, returning settlers and transportation.
- 10D.3 · Unstarted. Everyday civilization, occupations, nobility and spectator refinements.
- 10E · Unstarted. Construction and restoration.
- 10F · Unstarted. Visual refinement and performance.

## Approved assignment definitions (owner)

- **10D.1** Animation foundation, guards and castle activity. Reusable foot-contact and ground-anchor conventions (mounted, carts, groups), scale/frame/cadence normalization, reuse of population infrastructure. Foot and mounted patrols, stationary guards, gate attendants, traveling messengers and heralds from sheet 07. Responds to settlement health, era, weather and time of day. Military presence restrained in prosperity. No new simulation engine or save fields, no people in protected environments, no repeat of 10A extraction, load only needed assets, reject incompatible frames.
- **10D.2** Migration, departures, returning settlers and transportation.
- **10D.3** Everyday civilization, occupations, nobility and spectator refinements.
- **10E** Construction and restoration.
- **10F** Visual refinement and performance.
