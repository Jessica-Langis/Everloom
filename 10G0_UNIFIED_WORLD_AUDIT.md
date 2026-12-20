# 10G.0 · Unified World Architecture Audit

Documentation and read-only investigation. No runtime code, artwork, save schema or dependency changed. Reference: `claude/10f5c-continuation` (e80174b), which is 10F.5C on top of a4ea8be. Nothing here is implemented, merged or deployed, and no approval is implied.

**Relation to [10G_AUDIT.md](10G_AUDIT.md).** That earlier audit (Vision 2.0 alignment) found four independent civilizations, three independent clocks and an unbounded offline replay. Those are resolved in the current code: `realms.western` has one authority unit (`settlements.mjs:22`), and one speed drives a calendar mark list (`timeline.mjs`, `world.mjs:83-88`). This audit does not repeat them. It audits what is *still* disconnected.

**Method and evidence.** Existing docs read first (ARCHITECTURE, 10G_AUDIT, ENVIRONMENT/README, LANDMARKS), then targeted reads of `world.mjs`, `timeline.mjs`, `settlements.mjs`, `structures.mjs`, `memory.mjs`, `environment.mjs`, `events.mjs`, `director.mjs`, `history.mjs`, `population.mjs`, `migration.mjs`, `panorama-life.mjs`, `build.py`. Three read-only probes ran in the scratchpad (not committed): rain divergence at non-default speed, calendar-mark truncation, 10 simulated minutes at 32× (1.9 s CPU for 36,000 frames, 27 KB save, no owed history). Browser behaviour was not re-run for this audit. Items are labelled **Confirmed** (read in code and/or reproduced), **Inspection** (read, not reproduced) or **Proposal**.

**Priority sub-investigation:** [seasonal consistency across destinations](10G0_SEASONAL_CONSISTENCY.md) (owner observation). It finds one correct season clock, one destination with seasonal art, and three fixable inconsistencies.

## 1. Current system inventory

| Domain | Owner (file) | State kept | Driven by |
|---|---|---|---|
| Real time and save | `world.mjs`, `history.mjs`, `main.mjs` | `age`, `through` (high-water), `seed`, `speed`, `version` 3 | `Date.now()` at checkpoint, launch, visibility change, 30 s |
| Calendar (daylight, season, weather, lunar) | `timeline.mjs`, `night.mjs`, `meadow.mjs`, `weather.mjs`, `phenomena.mjs` | `clocks.calendar {elapsed, shift, lunar, marks≤12}` | speed × real dt, **also while closed** |
| Environment clock | `world.mjs`, `traces.mjs`, `ground.mjs` | `clocks.environment.elapsed` | speed × dt, also while closed |
| Architecture clock | `structures.mjs`, `works.mjs` | `clocks.architecture.elapsed`, `structures {hour, buildings}` | speed × dt, **only while open** (gap ≤ `ACTIVE_GAP` 300 s) |
| Civilization clock | `settlements.mjs` | `clocks.civilization.history {realms, units, cursor, pending}` | speed × dt, only while open |
| Weather | `weather.mjs` (air mass, storms), `rainfall.mjs` (showers), `coastal` study gust | none, pure of seed and time | calendar (air mass) plus physical (shower windows) |
| Hydrology and environmental memory | `memory.mjs` (soil, snow, frost, standing water, litter) | none, reconstructed by bounded passes (3 d fast, 28 d slow) | calendar |
| Ecology and reclamation | `continuity.mjs`, `traces.mjs`, `succession.mjs`, `canopy.mjs` | none, reconstructed | environment, architecture and wear scalars |
| Wildlife | `ecology.mjs`, `panorama-life.mjs`, `panorama-wildlife.mjs`, `field-animals.mjs`, `small-visits.mjs`, `encounters.mjs` | none, seeded plans per interval | physical seconds |
| Inhabitants, households, routines | `population.mjs` (33 identities), `routines.mjs`, `household.mjs`, `village.mjs`, `migration.mjs` | none, derived from `settlementLife` | physical seconds plus calendar hour |
| Agriculture, trade, transport | `population.mjs` (field/orchard/market/fair), `migration.mjs` (causeway flows) | none; settlement `food`, `trade` scalars | calendar date and season phase |
| Settlement lifecycle | `settlements.mjs` (nine eras, health, ruins, chronicle, annals, tally) | saved, per unit and per realm | civilization clock |
| Structures | `structures.mjs`, `historical-art.mjs`, `works.mjs` | saved, 21 IDs, component condition, remnants | architecture clock plus lifecycle events |
| Chronicle and memory | `settlements.mjs` (`annals` 40, `tally`, `ruins`) | saved | lifecycle log |
| Director | `director.mjs`, `events.mjs`, `encounters.mjs`, `framing.mjs` | session-local only | read-only scene |
| Renderer and transitions | `index.html` bundle: `renderer`, `composeTrip`, `destinations.mjs`, `navigation.mjs` | none | scene plus view |
| Landmark identity | `structures.mjs` registry, [LANDMARKS.md](LANDMARKS.md), `valley-motion.mjs`, `historical-art.mjs` | structure state saved; geometry static | architecture state |

## 2. Dependency and data-flow map

```
Date.now ─► progress(world,now) ─┬─► calendar.elapsed ─┐ (speed marks)
                                 ├─► environment.elapsed│
                                 ├─► architecture.elapsed (open only)
                                 └─► civilization.elapsed (open only)
                                          │
settlement history  stepSettlements(seed,state,cursor)   regional(seed,day)  ◄── seeded hash only
   │ log entries                                          (harvest, market, contact, threat)
   ▼
reconcile ─► structures.mjs (condition, remnant, work orders)
   ▲                 ▲
   │                 └── climate(seed,architectureHour)  ◄─ weather sampled at architecture time
   └── (no input from live weather or season)

observe(world) = one camera-independent scene
   seconds (physical) ──► wildlife, rainfall windows, hare, gusts, animation
   toWorld(seconds) ────► light, season (meadow), air mass (synoptic), temperature, memory, ecology
   environmentSeconds ──► traces (moss, decay, saplings)
   architectureSeconds, roofWear/wallWear/gardenWear/laneWear (Homestead only) ──► reclamation
   settlementLife ──► population, migration, hearths, lights, wary(), festivals
   historicalEvents ──► Director scoring
        │
        ▼ scene ──► Director (read-only) ──► destination ──► renderer reads the scene for that view
```

Rendering never writes simulation state. Module-level caches (`weatherArchive`, `trackCache`, `memoryInputs`, structural prefix sums, trace tiles keyed by view) hold derived data only.

## 3. Existing authoritative sources of truth

| Fact | Authority | Notes |
|---|---|---|
| Elapsed real time, high-water | `world.age/through` | Backward clock cannot replay |
| Calendar time, speed | `clocks.calendar.elapsed` + `marks` | `observe()` installs the line for the world drawn |
| Realm era and deadlines | `realms.western` authority unit (`village`), members follow | Satisfied since 10G.1 |
| Building condition, remnants, work | `structures.buildings[id].components` | Provenance and permanent losses saved |
| Permanent losses, milestones | `ruins`, `annals`, `tally`, `chronicle` | Bounded size |
| Weather, season, daylight, moon | pure functions of seed and calendar time | Never saved, so always consistent per instant |
| Hydrology, frost, litter | `memory.mjs` pure reconstruction | Same |
| Wildlife and visitors | seed and time plans | Not saved, nothing to desync |
| Landmark identity | structure ID and `LANDMARKS.md` registry | Art-bound masks per view |

The "derive, don't store" pattern is the strongest property of the codebase and should be kept. It makes cross-view agreement automatic.

## 4. Confirmed architectural gaps

Severity: **H** breaks the stated objective, **M** visible or long-run inconsistency, **L** latent or cosmetic.

| ID | Sev | Finding | Evidence | Status |
|---|---|---|---|---|
| G1 | H | **Civilization is causally isolated from weather, season and environment.** `regional()` is a hash of the civilization day: harvest, market, contact and threat are seeded noise. Settlement `food`, `trade` and `stability` cannot respond to drought, storm, winter or a failed harvest. A raid or fall is never preceded by an environmental cause. | `settlements.mjs:203-207`; no import of `weather`/`memory`/`meadow` in `settlements.mjs` | **Confirmed** |
| G2 | H | **Civilization does not feed back into the environment.** Only the Homestead cottage, garden and lane condition reach ecology (`roofWear/wallWear/gardenWear/laneWear`). Ruin of the village, keep, mill or shore never drives vegetation, wildlife or reclamation. The only wildlife coupling is `wary()`, hiding up to 25 % of land-animal visits near active zones. | `world.mjs:199-202`; `panorama-life.mjs:495-503` | **Confirmed** |
| G3 | M | **Structural weathering samples a different weather timeline from the one displayed.** `climate(seed,hour)` samples weather at *architecture* time. Calendar and environment run while closed but architecture does not (`ACTIVE_GAP`). After any absence over 5 minutes buildings age under the weather of an earlier date than the visible season. It also repeats one representative 28-day year (`year=28*24`) indefinitely. | `structures.mjs:60-77`; `world.mjs:25,138` | **Confirmed** (code); intentional bounding, not an accident |
| G4 | M | **Visible rain and memory/structure rain diverge when speed is not 4×.** Visible shower windows are indexed in physical seconds (`rainfall`, default `synoptic`). Memory and structural climate index windows in calendar seconds (`shower(...,synopticAt)`). They agree at 4× and drift apart otherwise. Probe: mean absolute rain difference 0.000 at 4×, 0.055 at 16× (41 wet samples of 400). Puddles, soil and frost can then disagree with the rain on screen at 8×, 16×, 32×. | `rainfall.mjs:21,36`; `memory.mjs:62`; probe | **Confirmed (reproduced)** |
| G5 | M | **Offline and closed-app asymmetry.** While closed, daylight, season, weather, moss, ivy and decay advance, but building wear, repairs, settlement history and works do not. A world left for a month returns with a changed season and overgrown ground but a frozen civilization. This is an owner-approved rule (10G.1, Q3) but it makes ecology and structure diverge in what they have "lived through". | `world.mjs:20-25`, `advanceBy` | **Confirmed**; design consequence, not a bug |
| G6 | M | **Three different "days".** World day (21,600 calendar s, 6 real hours at 4×), civilization `DAY` (864e5 ms, 24 real hours at 4×) and the internal `TEMPO=6` multiplier on health and decision odds. Eras are spaced in civilization days with no relation to calendar days or the 112-day year, so no era is aligned to a season (a raid can fall in deep winter and a harvest has no season). | `timeline.mjs`, `settlements.mjs:9,60` | **Confirmed** |
| G7 | M | **Past speed history is rewritten after 12 speed changes.** `marks` keeps only the latest 12 (`slice(-12)`); `toWorld(t)` for earlier physical times then extrapolates the oldest surviving rate. Probe: after 14 changes the calendar time at real t=300 s moved from 2445 to 3705. Lookbacks (`traces` 6 h archive, `continuity` `toReal` span, tracks) re-map. The persisted `elapsed` values themselves do not move. | `world.mjs:86`; `timeline.mjs:25-37`; probe | **Confirmed (reproduced)**, bounded and rare |
| G8 | L | **`environment` and `calendar` are duplicate clocks** in a version 3 world (identical increments, verified equal after one day). They differ only in migrated saves, by a constant. Every consumer must know which to read. `scene.seconds` (physical), `environmentSeconds`, `architectureSeconds` and `toWorld(seconds)` are four time axes handed to modules. | `world.mjs:131-133,191-194` | **Confirmed** |
| G9 | M | **History reaches the Director but not wildlife, environment or the calendar.** `historicalEvents` gives the Director a schedule, yet wildlife, weather events and rare sky phenomena do not react to the realm (no hunger, no scavengers at ruins, no abandonment-driven rewilding beyond the Homestead). Festivals depend on calendar day and `life.festivals`, but trade and food never depend on harvest season. | `events.mjs`; `population.mjs:236-244`; `ecology.mjs` | **Confirmed** |
| G10 | M | **Random events do not respond to world conditions.** Raid, unrest, collapse, rediscovery and return come from seeded rolls over health scalars (G1). No disaster class exists (flood, fire, plague, harsh winter, storm damage as a cause). Storm damage to buildings enters only through the aggregate `storm` dose. Wildlife visits are suppressed by rain and night locally (`small-visits.mjs:30`) but not by season of settlement. | `settlements.mjs`; `structures.mjs:dose` | **Confirmed** (H4/A2 already logged as 11A) |
| G11 | L | **Scene dependence is limited to rendering caches.** Traces are cached per `viewId` (`traces.mjs:769`) and `ecologyFor(env.ecology,view)` selects, never computes. Director look-ahead reads encounters read-only. No simulation advances because a view is open. **No defect found.** The residual risk is that any new per-view clock or random stream would break this. | `traces.mjs`, `continuity.mjs:748` | **Confirmed absent** |
| G12 | M | **Generational memory is cohort-level only.** Generation count, annals (40), tally and chronicle exist, but nothing reads them to change future behaviour: a city sacked three times behaves like a new one, `tally.raids` does not change threat, defence or architecture, and generation does not change household or building style. | `settlements.mjs:327+`, `completeHistory` | **Confirmed** |
| G13 | M | **Persistence: derived fields drift from stored time under bounded recompute.** `recover()` validates a loose envelope (`elapsed ≤ 30×age`) and structure hour against the architecture clock, but does not check that civilization, architecture and `pending` agree (`owed` is the only guard) or that `marks` are monotonic in calendar value. A corrupt-but-parsable save can produce a discontinuous calendar. | `world.mjs:228-245` | **Inspection** |
| G14 | L | **Long-gap handling depends on `ACTIVE_GAP`.** A sleeping laptop or hidden tab over 5 minutes is "time away" for civilization and architecture. Reasonable, but a mobile browser that throttles the tab and still checkpoints at visibility change could see civilization stall without owner awareness. Not reproduced in a browser. | `world.mjs:25`; `history.mjs` | **Inspection** |
| G15 | M | **Generated bundle is committed and is the runtime.** Root `index.html` (36.9 MB) is the concatenation built by `engine/build.py` from `engine/*.mjs`; imports and exports are stripped into one scope, so helper names are hand-prefixed (`mclamp`, `memoryEase`, `weatherEase`, `ecoHash`) to avoid collisions, and module-private caches become shared globals. Reproducibility holds today (a clean build reproduced digest `8e486b…`), but source and runtime are two artifacts and new modules can collide silently. | `engine/build.py:60-86` | **Confirmed**; process risk |
| G16 | M | **Performance headroom is unmeasured for expansion.** Per-frame cost is small (36,000 frames at 32× in 1.9 s, `observe` about 0.02 ms) and history catch-up is bounded (128 steps per call; `checkpoint` loops `settle` synchronously inside one IndexedDB transaction). Risks are growth in art: every plate preloaded and embedded in one HTML, `composeTrip` draws both endpoints, structural updates clone all buildings each architecture hour (at 32× about every 450 ms). | `history.mjs`, `world.mjs:settle`, `engine/build.py` | **Inspection**; no TV or memory session run |

**Checked and found sound (do not change):** one authority era per realm; non-destructive backup, `premigration` and `preprosperity` keys; deterministic reconstruction of hydrology; no scene-dependent simulation; humans excluded from Grove, Spring and Sanctuary; Director cannot move a viewer who chose a destination; 10F.5C keeps lights, smoke and sails bound to structure IDs (see [LANDMARKS.md](LANDMARKS.md)). Cross-scene landmark art conflicts (keep, spire, crossings, mill) remain an **art** question in [MISSING_ART.md](MISSING_ART.md), not a simulation defect.

## 5. Recommended centralized world architecture (proposal)

Keep the existing structure. It already has the right shape: saved state is small and authoritative; everything else is a pure function of it. Add the missing links as read-only inputs rather than new simulators.

1. **One time service.** Keep `timeline.mjs` as the only place that converts physical to calendar time. Add a single `worldTime(world)` reader returning `{real, calendar, day, season, year, speed}` and let modules take that instead of the four axes. Retire `environment` as a stored clock by aliasing it to the calendar (keep the field for saves). Keep a stored architecture and civilization clock because they intentionally pause.
2. **One weather timeline.** Make shower windows, memory and structural climate all index calendar time. Rain visible on screen, puddles and building exposure then share one record (fixes G4 and, with a calendar-indexed exposure table, most of G3).
3. **A read-only `conditions` summary per realm** (rolling season severity, last storm, harvest index, winter depth) derived from the same weather functions, bounded and cached like `memory`. Feed it to `regional()` so harvest, trade and threat respond to real weather and season (G1, G6, G10). Keep seeded noise as the minor term so history stays deterministic.
4. **A typed domain-event ledger**, derived or small and saved, with stable IDs (`storm`, `harsh-winter`, `bad-harvest`, `raid`, `fall`, `rediscovery`, `restoration`). The Director, wildlife, ecology and chronicle read the same ledger (G9, G12). Existing `historicalEvents` is the model; extend it, do not replace it.
5. **Realm to ecology links**, one scalar per habitat: `human pressure` (occupancy and activity) and `reclamation` (ruin and abandonment age), generalising the Homestead wear factors (G2). Wildlife visit probability and species mix read `human pressure` instead of the fixed `wary()` table.
6. **Generational memory as inputs.** Let `tally` and `annals` bias threat, defence and rebuild priorities in bounded, documented ways (G12).
7. **Keep the contract separation.** Simulation yields a scene of numbers and IDs. Renderers choose pixels. No simulation module may import a painter, texture or palette.

**Not recommended:** replacing the clock stack, adding per-inhabitant lives, an economy, an all-world per-frame simulation, a backend, or a new renderer. None of the gaps needs them.

### Independence from the artistic treatment

The proposed acrylic and selective impasto direction affects only the paint stage. Required guarantees, all already true today and to be enforced by test:

- Scene fields contain no pixel, colour or texture quantities. Material choices (`wear`, `visualState`, `rimWear`) stay a mapping from state to art, not state.
- Landmark identity (`structures` ID, projected centre per view, light apertures, smoke mouths) lives in registries separate from the artwork files, so a re-rendered plate re-registers against the same IDs. Texture or relief maps must carry the same masks as the plates they replace.
- Cache keys use simulation quantities (`traceQ` steps, hours), never material parameters.
- A new treatment must not change `observe(world)` output for a fixed seed and time. Add a snapshot test of `observe` (hash of the scene with rendering fields excluded) that any art migration must pass unchanged.

## 6. Implementation roadmap 10G.A–H (revised after owner acceptance of the seasonal audit)

The owner accepted the [seasonal investigation](10G0_SEASONAL_CONSISTENCY.md) and approved R1–R5 and R7 as engineering, with R6 deferred. They are folded into the existing assignments below. No assignment was added. Nothing is implemented; runtime code is unchanged.

| # | Assignment | Fixes | Includes from the seasonal decisions | Needs |
|---|---|---|---|---|
| 10G.G | **Build, validation and governance.** CI check that `build.py` output equals the committed bundle; helper-name collision lint; bundle contract. | G15 | **R7:** a shared validation helper that waits for deferred environmental layers (snow, puddles, water edges, ecology traces) before any capture. Applies to `landmark_review.py`, browser tests and reference frames | None |
| 10G.B | **Time reader and guard tests.** `worldTime()` facade, deprecate direct use of `environmentSeconds`, consistency checks in `recover()`, pause and resume test. | G8, G13 | **R4:** `seasons.mjs`, the single home of shared seasonal definitions, exposed through the time reader | None |
| 10G.A | **Weather and season timeline unification.** Showers, memory and structural exposure on calendar time, speed-sweep regression, non-truncating speed marks. | G3 (part), G4, G7 | **R3:** temperature and rain-versus-snow from calendar-time weather. **R1:** East reads the valley conditions for ground memory and falling precipitation (an interim mapping that R5 later formalizes, with no rework). **R2:** Coast plate blend driven by `oak.bud/gold/bare` | Decided: structural weathering follows actual calendar weather (see [DECISIONS.md](DECISIONS.md#10g0--zone-and-civilization-decisions-owner-2026-12-20)) |
| 10G.E | **Geographic environment, then realm to ecology.** Step E.1 is **R5**: environmental conditions belong to geographic zones, referenced through the existing landmark registry. Step E.2 is the original realm-to-ecology work (human pressure and reclamation per zone). | G2, SEA-3 | **R5** (see [LANDMARKS.md](LANDMARKS.md#environmental-zones-proposal-r5)) | Decided: shared zone precipitation, smooth zone boundaries, Grove in upland. Art approval only for new reclamation overlays (E.2) |
| 10G.C | **Conditions into the realm.** Seasonal and weather indices into `regional()`, era length versus calendar, versioned history. | G1, G6 | Reads the zone and season definitions from B and E.1 | Decided: accumulated pressure may contribute to decline, moderated by resilience; single events may not cause collapse (see DECISIONS) |
| 10G.D | **Event ledger.** Typed, bounded; Director, chronicle and ecology consume it. | G9, G10 | none | C |
| 10G.F | **Generational influence.** Bounded use of `tally` and `annals`. | G12 | none | D |
| 10G.H | **Scale and performance profile.** | G16 | Includes the cost of zone sampling in the Whole Tapestry and of the R2 blend | Owner hardware |

**Order:** G, B, A, E.1, then C, D, E.2, F; H in parallel. G comes first so R2 and R5 can be validated with frames that include the deferred layers. R6 (seasonal artwork) sits in the 10F.6 artistic track ([10F6_SEASONAL_ART.md](10F6_SEASONAL_ART.md)), is not a 10G assignment and needs no simulation change beyond A and E.1.

**Rules that carry over:** no replacement of working systems; simulation stays independent of the artistic treatment; each step keeps save compatibility and a rollback path; no change to approved artwork or geographic IDs.

## 7. Migration risks and regression testing

| Risk | Where | Mitigation and test |
|---|---|---|
| Changing weather indexing moves rain, soil and structure wear in existing saves | A | Version gate; only apply to new world time past the migration instant; golden-seed snapshot before and after for identical output at 4×; save fixture with 12-plus speed marks |
| Re-seeding `regional()` changes the history of existing realms | C | Keep the old function for history already resolved (`cursor`); apply the new one past a recorded boundary; migration test that chronicle, annals, tally and ruins are byte-stable; `premigration` key before the first write |
| Weather-driven decline conflicts with owner-approved pacing and "no inevitable collapse" decisions | C, D | Owner decision first; extend `10_PROGRESS` pacing probe (seeds 1–6 to many years) and compare era frequency and duration against the approved ranges |
| Pausing semantics (G5) changed accidentally | A, B | Keep `ACTIVE_GAP` rules; test closed for 2 days, 40 days and 2 years versus continuous play; no frame-to-frame jump after drain |
| Persistence compatibility and rollback | all | Version 3 to 4 migration pure and idempotent; unknown newer versions still refused; `backup`, `premigration` keys untouched; two-tab interleaving and corrupt-primary tests stay green |
| New links create hidden feedback loops (weather to harvest to settlement to ecology to wildlife) | C, E | Strictly one-directional per frame; derived values bounded; a long-run test (5 simulated years, three seeds) already in `historical_endurance.mjs` must show stable era distribution and save size |
| Time-axis refactor breaks animation cadence | B | Physical motion keeps real time; assert no change to animation phase for fixed physical seconds |
| Art transition (acrylic and impasto) changes landmark registration | all art | `observe()` snapshot test, per-view landmark checks (`landmark.test.mjs`, `landmark_review.py`), matched before/after frames |
| Bundle drift or name collisions | G | CI build-equals-commit; collision lint |
| Zone ownership changes ground state in existing views (East snow, Tapestry snow, Coast and Homestead precipitation catch) | A (R1), E.1 (R5) | Before and after frames at several seasons, including deferred layers (R7). Written list of intended per-view differences; zone-level quantities must match across views, microsite terms may differ only as documented. No save change (derived data) |
| Coast plate driven by foliage state shifts the autumn look (about 5 days later) | A (R2) | Same plates and mask; matched frames at phases 0.25, 0.45, 0.65, 0.8, 0.9; owner visual review; the old key table kept for rollback until accepted |
| Central season definitions silently change species behaviour | B (R4) | First pass keeps every literal; golden test of all derived flags across 1,120 phases; later harmonization lists each changed threshold and needs review |
| Validation frames differ once deferred layers are included | G (R7) | Re-baseline the 10F.5C and 10G.0 frames; keep the old frames labelled as captured without deferred layers |

**Test baseline today** (Node 22; the README calls for Node 24): 352 of 363 pass; ten owl, fox, rabbit, doe, pacing and memory tests fail identically on the base a4ea8be (see [ACCEPTANCE.md](ACCEPTANCE.md)). A Node 24 rerun should precede any assignment above so new failures can be told from old.

## 8. Not verified

No browser, television or memory run for this audit. Settlement pacing and era frequencies were not re-measured. G13 and G14 were read, not reproduced. The probes tested world functions in Node only. Rendering paths in the bundle were not audited beyond their dependency on the scene. Owner decisions marked "needs" above are open.
