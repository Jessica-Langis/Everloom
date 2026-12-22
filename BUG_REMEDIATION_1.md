# Bug remediation, round 1 (post-10G)

Scope: the failures recorded against the published release `7af6ec6`. **No runtime code changed; `index.html` and `sw.js` are unchanged.** Every item turned out to be a stale test, not a product defect; each cause was confirmed against the engine before the test was changed.

| Failure | Root cause | Fix |
|---|---|---|
| `clock.test` "pacing factor" | read `world.mjs` relative to the working directory | resolve paths from the test file |
| owl "dusk visits" | hour computed as `(8+t/3600)%24`; the world day has been 21,600 s since 10G.2.1 | use the engine's `hourOfDay` |
| owl "enters from cover" | test imported `art/animals/owl.mjs`, a pre-repaint copy (perch 666,498); production is `art/grove/owl.mjs` (perch 700,680, moved in 10G.8). Hardcoded visit index no longer had a visit | import the production module; current visit index; entry bound 320 (perch − 390) |
| bird visit | same 24 h hour formula | `hourOfDay` |
| fox 1 | production allows a deliberate ~2% daytime fox draw | assert daytime share < 8% of visits instead of zero |
| fox 2, 3 | hardcoded plan indices that no longer contain an alarm | indices found by scan (seed 1 block 40; seed 5 block 293) |
| fox 4 (retreat) | counted rabbits already under cover, which may stay; sample of 5 events | count only exposed rabbits (cover < .7) over 40 seeds: 52 away, 0 toward |
| doe family | hardcoded timestamps with no fawn/buck present | timestamps found by scan |
| memory pin | seed 77 at 400 h reads `growth: true`; deterministic and identical on the published release (the test comment already says 10G.1 superseded these pins) | re-pinned |
| `navigation_test.py` | probe settled the start view with `advance(5)`, but trips last up to 10 s, so the next call was a mid-trip redirect; also required both layers every frame while the engine deliberately skips the incoming layer until its fade starts | settle with `advance(15)`; require the underlying layer always and the incoming one once blend > .4. All 12 directed pairs, exact arrivals and interruption continuity pass |

## Result
`owl`, `bird`, `fox`, `doe`, `clock`, `memory` suites: all pass. `navigation_test.py`: passes on the built bundle.

## Left open (not fixed, with reasons)
- **`persistence.test` startup cost**: first `observe` of a 400-day world takes 103–129 ms against a 100 ms limit, passing intermittently on this machine. A timing threshold, so it belongs to the performance phase; not loosened.
- **`oak_test.py`**: reports 216k painted pixels inside boxes that are meant to stay clear of leaves. The boxes are hard-coded to the pre-repaint Coast composition and I could not show whether this is a real leaf spill or a stale probe. Unresolved; needs a visual check of Master-tree leaf motion on the repainted Coast before deciding. No visible spill was seen in the 10G.15 day/night review sheet.
- **`intelligence` and `settlements` suites exceed 150 s**: performance phase.
- **Stream fall 3 (x 573) has almost no animated water pigment** and repository cleanup (archive tags, branch deletions): unchanged.
