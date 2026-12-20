# 10G.0 — Vision 2.0 alignment and architectural audit

Audit and documentation only. No runtime code, art, save schema or dependency changed. Verified against the code at the 10E wrap-up (`f69deca`) on 2026-12-20, not against earlier reports. Owner decisions are in [DECISIONS.md](DECISIONS.md#vision-20--2026-12-20); everything below labelled *proposal* is engineering opinion awaiting approval.

Status key: **satisfied** · **partial** · **conflicting** · **missing**. Increments refer to the [revised roadmap](BUILD_PLAN.md#revised-roadmap-vision-20).

## 1. Findings that shape the plan

1. **Four independent civilizations, not one.** `settlements.mjs` keeps four units (`fold`, `shore`, `village`, `keep`), each with its own `era`, `since`, `until`, `generation`, `cycles`, chronicle and seeded span rolls. `fold` starts in `abandonment`, the other three in `prosperity`. They are coupled only through `regional()` influences, so they diverge: a probe of seeds 1–6, every 30 days to 2 years, queue drained, found the four units in more than one era at 79 of 144 sample points. The `owner` map gives each district one unit (`coast→shore`, `kingdom`/`panorama→village`, `tournament→keep`, `homestead→fold`).
2. **Three real-time-derived clocks plus raw age.** `world.mjs` stores `age`/`through` (real ms) and `clocks.{environment,architecture,civilization}.{elapsed,rate}` with `rate ∈ {0,.25,1,5,30}`. Daylight, season and wildlife read `scene.seconds`, which comes from `age`, **not** from a clock rate. Ecology reads `environment`, structures `architecture`, settlements `civilization`. So today the speed controls move reclamation, repair and history but not seasons or daylight. Default is 1×, not 4×. A year is 28 days (`meadow.mjs` `yearSeconds=28*daySeconds`), i.e. 7-day seasons.
3. **Offline replay is bounded and deferred, not paused.** `advance()` adds the whole real elapsed time to every running clock, then resolves settlement history at most `catchUp=128` steps per call, keeping the rest in a saved `pending` queue of `[civilization ms, architecture ms]` segments (9E). Nothing is discarded (the old 3,650-day restart is gone). But raid/fall/etc. are replayed after the fact, which is the opposite of "major developments wait until Everloom is open".
4. **Director cannot schedule or foresee history.** `director.mjs` states "No world events are scheduled by the observer"; it reads `encounterAt()` (≤6 s look-ahead for wildlife) and sky phenomena. It never reads `scene.eras`, `scene.life` or the settlement `until` timestamps.
5. **Public UI carries many controls Vision 2.0 removes** (see §3, rows U1–U6).

## 2. The two failing tests (both pre-existing; reproduced today with `node --test engine/*.test.mjs`: 218 run, 216 pass, 2 fail)

| Test | Root cause (verified) | Real defect? | Fix lands in |
|---|---|---|---|
| `continuity.test.mjs` "continuous viewing and returning after an absence agree" (fails for seed 1 after 2 years) | `ecologyAt()` multiplies Homestead reclamation (ivy, moss, yard) by wear factors read from `scene.structures` (`roofWear`, `wallWear`, `gardenWear`, `laneWear`, added by 9F). A cold 2-year jump resolves only 128 settlement steps, so structures are stale (hour 3,072 of 17,520, `homestead` still `return`, wear = 1, ivy .698). Walking in small steps drains the queue (hour 17,520, `prosperity`, wear ≈ .006, ivy .0039). I confirmed the cold world converges to the same .0039 after 5 more `advance` calls. The test predates the wear coupling and compares before the backlog drains. | **Yes, a presentation defect:** after a long absence the Homestead paints fully overgrown for a few frames, then snaps to its restored state. The test is right to flag it; its assertion is stale only as to *when* agreement is expected. | 10G.1 (resolve or mask the backlog before first paint; test drains the queue, plus a test that first-paint state equals converged state or crossfades) |
| `core.test.mjs` "manual selection holds indefinitely and resumed visits cover all depths" (9 of 10 views) | The frozen-scene fixture never visits `sunkenSanctuary` (underwater) in 500 one-second ticks; every other view is visited. Cause is the destination's weight/readiness under a scene whose clock never advances. Not confirmed beyond that; inherited from 7D and reported identical on main. | Probably fixture staleness (10th view added later). Unconfirmed that Director can reach the Sanctuary in live play. | 10G.3 (Director review; update fixture or weight) |

## 3. Requirement audit

| # | Requirement | Current implementation | Status | Files | Minimum change | Increment | Risk / deps |
|---|---|---|---|---|---|---|---|
| C1 | One authoritative civilization era for all Western Realm settlements | Four independent unit state machines (finding 1) | **conflicting** | `settlements.mjs` (`settlements`, `createSettlements`, `stepSettlements`, `owner`), `world.mjs` | Add a civilization record (era, since, until, generation, cycles, chronicle) that advances once; units keep local health, occupancy, progress, ruins | 10G.1 | Highest save risk; see brief §5 |
| C2 | Local occupancy, structure condition, restoration progress, remnants per settlement | Present per unit and per structure (`health`, `ruins`, `recordLosses`, `reconcile`) | **satisfied** | `settlements.mjs`, `structures.mjs` | Keep; unit IDs retained (owner decision) | 10G.1 | Must not be flattened by the merge |
| C3 | Future independent civilizations in the shared calendar | Unit IDs exist; no civilization-level container | **partial** | `settlements.mjs` | Key the civilization record by a `realm` id (`western`) now | 10G.1 | Low; schema shape only |
| C4 | Homestead repaired, inhabited, lit, smoking in prosperity | Starts `abandonment`; `civilization()` returns `empty` without history; restored art exists for flue, roof, door/window states; no Homestead window glow found; smoke is a settlement-`life` effect covered by village/works tests (not confirmed for the Homestead, not run live) | **missing** | `settlements.mjs:11`, `population.mjs:46-50`, `historical-art.mjs`, `atmosphere.mjs`, `renderer.mjs` | Era sync (10G.1), then Homestead restored overlays, night window light and temperature/wind-driven smoke gated by `life` | 10G.4 | Art gap: check ledger first. Attached "Six Stages of a Medieval Cottage" zip is a candidate source, unreviewed and unlicensed-status unknown |
| T1 | 4× default, one adjustable speed for daylight, seasons, weather, civilization, aging, restoration | Three separate rate selectors, default 1×; seasons/daylight tied to raw age (finding 2) | **conflicting** | `world.mjs` (`historyRates`, `changeRate`, `domains`, `observe`), `meadow.mjs`, `main.mjs:80-97` | Single `speed` multiplier applied to a single world-time axis; keep `age` as real time for persistence and animation | 10G.2 | Touches every time consumer; save needs a rate migration |
| T2 | Physical animations keep natural speed | Animation/wildlife use frame dt and `scene.seconds` (real-age based) | **partial** | `animation.mjs`, `wildlife-clip.mjs`, `ecology.mjs` | When world time is scaled, ensure animation phase stays on real frame time and only schedules use world time | 10G.2 | Needs an explicit "world time vs real time" consumer inventory |
| T3 | Seasons last 28 world days | Whole year is 28 days (7-day seasons) | **conflicting** (or ambiguous: see Q1) | `meadow.mjs:3-5`, `continuity.mjs` (`ecoYear`, 28-day memory) | Pending owner clarification | 10G.2 | Large: ecology, memory record, winter/autumn art cadence |
| T4 | ~1 month of active runtime per full lifecycle at default speed | `pacing` sum is 104–325 world days (1×) for nine stages, i.e. 26–81 days at 4× | **partial** | `settlements.mjs:57` (`pacing`) | Retune ranges so the central path is ~120 world days at 4×, keeping variation | 10G.2 | Needs Q2 answered (active vs wall-clock month) |
| T5 | Major developments wait until open; routine progression may continue | All history replays after absence (finding 3) | **conflicting** | `world.mjs` `advance`, `settlements.mjs` | Cap offline civilization progress before the next major transition (*proposal*); routine environment clock unchanged | 10G.1/10G.2 | Q3; interacts with C1 |
| T6 | Never discard history for elapsed time | Saved pending queue, no restart | **satisfied** | `world.mjs`, `settlements.mjs` | None; add regression test at 10 years | 10G.1 | — |
| T7 | Deterministic, non-destructive save migration | `migrate`/`withHistory`/`recover` already chain v1→v2 and pending-queue backfill; `recover` rejects `version>2` as `newer` | **satisfied** (mechanism) | `world.mjs:15-33,128-156`, `history.mjs` | Add v2→v3 step (brief §5); keep IndexedDB `current`+`backup` | 10G.1 | Rollback path needed |
| H1 | Nine stages retained | `pacing`/`policies` have all nine | **satisfied** | `settlements.mjs`, `population.mjs` | None | — | — |
| H2 | Branching, peaceful recovery, defense, decline without war | Read at `settlements.mjs:141-203`: unrest→prosperity ("order restored") and raid→prosperity ("raid repelled") exist, so peaceful recovery and successful defense are present. `fall` is entered only from "raid succeeded" (l.179), so decline without warfare is missing; abandonment can also be reached directly only after fall | **partial** | `settlements.mjs:141-203` | Add non-war routes into fall/abandonment (e.g. unrest or disaster→decline) | 10G.3 | Not verified in code; flagged, not assumed |
| H3 | Collapse inevitable, timing/cause unpredictable | 9B owner text says "Collapse is not inevitable"; code decline driven by seeded `regional()` | **conflicting** (documented) | `DECISIONS.md` 9B entry, `settlements.mjs` | Supersede text now (done); enforce a hazard floor in 10G.3 | 10G.3 | Needs Q4 |
| H4 | Disasters initiate/accelerate decline | None | **missing** | — | Deferred to 11A/11B | 11A/11B | Depends on 10G.3 scheduling |
| H5 | Consequences accumulate selectively; rubble etc. clear, remnants intentional | `ruins`, `life.reclaim`, 10C reclamation cells, permanent remnants | **partial** | `settlements.mjs`, `historical-art.mjs`, `continuity.mjs` | Verify clearing paths in 10F.4 | 10F.4 | — |
| P1 | Routines, occupations, generational turnover; shared routes | `routines.mjs`, `village.mjs`, `works.mjs`, `migration.mjs` | **partial** | those modules | Generational turnover exists only as settlement `generation`; no per-inhabitant aging | 10F.5 | No individual lifetimes allowed; keep cohort-based |
| P2 | No currency/inventories/complex economy | Respected (health scalars only) | **satisfied** | `settlements.mjs` | None | — | — |
| P3 | No humans in Grove, Spring, underwater | `population.test.mjs` asserts none for `grove`, `ancientSpring`, `sunkenSanctuary` | **satisfied** | `population.mjs`, tests | None; keep tests | — | — |
| A1 | Authored construction sites and stages; recognisable deterioration/restoration | 10E works crews, staging props, 10B/10C states | **satisfied** (partial visual review) | `works.mjs`, `historical-art.mjs` | Live visual review open | 10F.4 | Owner review pending |
| A2 | Rare disasters via condition-based consequences | None | **missing** | — | 11A | 11A | — |
| D1 | Major developments get top automatic priority; arrive before and observe aftermath | Director has no history input; look-ahead 6 s only | **missing** | `director.mjs`, `destinations.mjs`, `encounters.mjs` | Add a read-only "scheduled event" feed (settlement `until`, work orders) and a priority term | 10G.3 | Depends on 10G.1 timestamps being authoritative |
| D2 | Manual overrides automatic; smooth believable transitions | Implemented | **satisfied** | `director.mjs`, `navigation.mjs` | None | — | — |
| D3 | No chronicle, captions, notifications, dashboards | "Show history while observing" caption (`main.mjs:119-123,247-249`), `chronicle()`/`headline()`, Historical Preview panel | **conflicting** | `main.mjs`, `index.html:53-55`, `settlements.mjs` (`headline`, `chronicle`) | Hide from public UI; keep data for developer use | 10G.5 | Do not delete chronicle data (history store) |
| U1 | Borders disabled; control removed; assets kept | `Borders On/Off` button; default on | **conflicting** | `main.mjs:41-47,144`, `index.html:40`, `scene.borders` | Default off, remove button, keep assets | 10G.5 | Stored `everloom.borders` pref must be ignored, not deleted |
| U2 | Previous/Next, Observe/Explore, speed, limited display, fullscreen only | Also: Next framing, Capture, Settings, Environment + Architecture rate, Observation style, Preview history, chronicle toggle, Sound, Save a copy | **conflicting** | `index.html:37-59`, `main.mjs` | Move extras behind a developer flag (`#dev`); public set per owner list | 10G.5 | Q5 (which "display settings"; Sound, export) |
| U3 | No civilization controls, peaceful mode, era selection | Rate selectors and preview act as civilization controls | **conflicting** | as U2 | Developer-only | 10G.5 | — |
| U4 | Developer previews never alter persistent history | `previewSession` runs on a copy via pure `advance`; rate changes persist | **satisfied** (preview) / **conflicting** (rate) | `settlements.mjs:462-490`, `main.mjs:100-117` | Keep preview pure; gate rate | 10G.5 | — |
| Q1 | Reuse architecture; no rewrite | Substantial reuse possible | **satisfied** | — | Merge civilization record into existing units, keep `advance` loop | — | — |
| Q2 | Bounded active entities; lightweight offscreen updates | `budgets` in `population.mjs`, crew caps, bounded catch-up | **satisfied** | `population.mjs`, `works.mjs` | Profile in 10F.8 | 10F.8 | No new profiling done in 10G.0 |
| Q3 | Local persistence, no accounts/services/paid deps | IndexedDB `everloom.world`, static pages | **satisfied** | `history.mjs`, `sw.js` | None | — | — |
| Q4 | Stable operation on desktop and TV | `TV.md`, `endurance_test.py` exist | **partial** | `engine/TV.md`, `endurance_test.py`, `clock_endurance.mjs` | Re-run after 10G.2 | 10F.8 | Not measured in 10G.0 |
| V1 | Preserve oil-painted identity; camera over sprite scale; scene-specific architecture | Existing ledgers, `scale.mjs` | **satisfied/partial** | `scale.mjs`, art ledgers | 10F.1, 10F.3 | 10F.1 | VIS-001/002 open |

## 4. Design questions (resolved by owner 2026-12-20; recorded in DECISIONS.md)

- **Q1 Season length.** "Seasons last 28 world days" would make a year 112 days; the code and the 9-series decision keep a **28-day year** (7-day seasons). Which is intended? This affects ecology, memory record length and art cadence, so 10G.2 must not start until answered.
- **Q2 "~1 month of active runtime".** Wall-clock hours the app is open, or calendar time? At 4× the current ranges give 26–81 real days if the app is always open.
- **Q3 Offline rule.** Should civilization time stand fully still while closed, or advance up to (not across) the next major transition? Does abandonment/prosperity drift count as "routine"?
- **Q4 Inevitability.** Is a guaranteed maximum prosperity duration wanted (hazard floor), or only that the cycle is expected to end eventually?
- **Q5 Settings.** Are Sound, Observation style (Contemplative…Historian) and "Save a copy" part of "limited display settings"? Is `Capture` retained?
- **Q6 Existing saves in divergent eras.** Which era becomes the shared one (brief §5 proposes the Mill Village unit)?

## 5. 10G.1 implementation brief — centralized civilization timeline and save continuity

**Status: implemented in 10G.1 (see HANDOFF.md, DECISIONS.md). The design below was refined: members follow the authority instead of a separate realm era record, and a new world starts the Homestead established.**

**Goal.** One authoritative civilization era for the Western Realm; units keep local state; existing saves migrate deterministically and non-destructively; the long-absence presentation pop is fixed. No visual or speed changes (10G.2, 10G.4).

**Design (proposal).**
1. Add `realm` to `clocks.civilization.history` (`{id:'western',era,since,until,generation,cycles,chronicle}`) and `version:2`. `stepSettlements` advances the realm; unit `era/since/until` become derived copies; unit `health`, `occupancy`, `progress`, `upkeep`, `ruins`, `tally`, `annals` stay local. Unit IDs unchanged.
2. Transitions use the realm's era; per-unit conditions decide *pace* of local effects through existing `lifeOf`/`reconcile`, so buildings recover at different rates.
3. `fold.start` becomes irrelevant for new worlds (starts in the realm era, repaired). Existing fold ruins/damage remain and are repaired through existing work orders (10E) rather than rewritten.

**Migration (`world` version 2→3, `history` version 1→2), pure function of the saved JSON.**
- Choose realm record = the `village` unit's era, `since`, `until`, `generation`, `cycles`, `chronicle` (Q6 pending). Never uses clock or randomness.
- Merge other units' `chronicle` entries into `realm.legacy` tagged with their unit id; keep all `annals`, `tally` and `ruins`; nothing deleted.
- Set every unit's `era` to the realm era; keep its `health`. Where a unit's saved era differed, record `{unit,fromEra,at}` in `legacy` so history is auditable.
- Keep the `pending` queue and structure hours untouched; migration must not advance time or call `reconcile`.
- Before writing v3, IndexedDB keeps the existing `backup` slot and adds `premigration` (v2 bytes) so rollback is a key swap. `recover()` continues to refuse unknown newer versions as `newer`.
- Idempotent: running the migration on a v3 save is a no-op; round trip of fixtures is byte-stable.
- The existing `version>2 → newer` guard changes to `>3`; tested.

**Long-absence presentation fix.** Before first paint after a gap, drain the pending queue within a bounded loading beat (or hold the previous frame state), so first-paint equals converged state. Update the continuity test to drain, and add a test asserting no frame-to-frame jump in `reclamation` after a cold 2-year load.

**Acceptance criteria.**
1. Every district reports the same `scene.eras` value in every view at all times (property test over seeds and absences).
2. Units keep distinct `health`, `ruins`, `progress`; at least two units differ in condition after a decline cycle.
3. Fixtures of existing saves (fold in abandonment, rediscovery and return; village in each era; non-empty pending queue; v1 save) migrate to v3; chronicle length and annals are preserved; no unit data lost; migrate∘migrate = migrate.
4. Migration does not alter `age`, `through`, `clocks.*.elapsed`, `structures`.
5. Rollback: restoring `premigration` yields a loadable v2 world (tested).
6. Offline 2 days, 40 days, 2 years, 10 years: deterministic, bounded per-call cost, history never reset, continuous-vs-cold results identical after drain; no >1-frame jump in first paint.
7. Both persistence tabs interleaving test still passes; corrupt primary falls back to backup.
8. `continuity.test.mjs` passes; `core.test.mjs` failure triaged and recorded (fixture vs Director) even if fixed in 10G.3.
9. Existing suites (population, village, works, historical-art, structures, settlements) pass, or changed expectations are documented.

**Out of scope.** Speed/default rate (10G.2), event scheduling (10G.3), Homestead art/light/smoke (10G.4), UI (10G.5).

## 6. Dependencies and sequence

10G.1 → 10G.2 (needs Q1–Q3) → 10G.3 (needs authoritative `until` and the speed axis) → 10G.4 (needs era sync; art vetting can start earlier) → 10G.5 (needs the single speed control). 10F depends on Phase I; 11A–B depend on 10G.3.

## 7. Not verified

No browser, performance or visual run was made. The H2 transition branching was not read in full. The attached sprite zips were listed by name only, not extracted, provenance-checked or used; `Local Backup.zip` was not opened. Ecology/season claims were read from code, not run in the live engine.

## Closeout status (10G.2.1-10G.5)
Completed: unified clock follow-ups, event-driven Director, Homestead hearth, simplified UI. Unresolved: see BACKLOG (10G.3/10G.4/10G.5 follow-ups). Deferred validation: owner visual review; exhaustive multi-year simulation (focused regressions only).
