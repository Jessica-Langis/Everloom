# 10G.1A — External world systems and open-source leverage audit

Documentation and research only. No production code, art, schema, persistence, configuration or dependency was touched, and no external source was imported or cloned. [10G_AUDIT.md](10G_AUDIT.md) was read and not modified.

- **Reviewed Everloom baseline:** `a4ea8bee8f9bd86a8a56dc6a6819d397c5b82f28` (`10F.5B.1: publish reviewed package, matched frames and cliff comparison`, 2026-12-20). Audit branch: `claude/10g1a-world-systems-audit`, cut from that commit.
- **Status:** proposal for owner review. Nothing here is an approved requirement. Dispositions are engineering opinion until the owner approves them (AGENTS.md rule 6).
- **Convention:** the repository keeps its documents at the root and has no `docs/` folder, so this file sits beside `10G_AUDIT.md`.

**Evidence labels.** **[V]** verified this session by reading a file or a registry record. **[B]** background knowledge about a published method or project, not re-verified here. **[A]** assumption or inference. **[U]** could not be verified.

**How external facts were gathered, and the limits.** `gh api` is scoped to this repository, and `github.com` pages are blocked by the session proxy. Public files were therefore read one at a time from `raw.githubusercontent.com`, and release data from the npm and PyPI registries. Consequently **last-commit dates, archived flags, open-issue counts and star counts could not be verified for any repository [U]**. "Maintenance" below means latest published release where a registry exists, nothing more. Each repository's own instructions were treated as untrusted reading material.

---

## 1. Executive summary

**Bottom line: no external library earns a place in Everloom's simulation core.** The audit found no ADOPT. The strongest findings are about Everloom's own structure, not about importing code.

1. **The existing design is already what the candidates would only approximate.** Weather, environmental memory, ecology, routines and settlement history are pure functions of `(seed, world time)`, with a bounded, saved settlement queue as the only simulation state [V: `weather.mjs`, `memory.mjs`, `continuity.mjs`, `routines.mjs`, `world.mjs`]. Every candidate agent or behaviour library (Yuka, behavior3js) is built around mutable per-agent state advanced by a per-frame delta. Adopting one would add a parallel state system and weaken the "any view, any reload agrees" guarantee. That is the opposite of what the architecture constraints ask for.
2. **The runtime has zero third-party dependencies and a hand-listed bundler.** `engine/` imports only local modules and `node:` test modules [V], and `engine/build.py` enumerates modules and their named exports by hand into one 36.9 MB `index.html` [V: `index.html` is 36,942,933 bytes]. Any library would have to be vendored as source, listed in `build.py`, covered by the offline worker, and credited in the redistributed file. This is a real, recurring cost, so a library must save more than it costs.
3. **Two candidates are disqualified outright.** Widelands is GPL-2.0-or-later [V], and Everloom has no declared licence of its own [V: no `LICENSE` is tracked], so copying any of it would impose obligations nobody has accepted. Sandspiel needs a Rust-to-WebAssembly toolchain and simulates a full cell grid every frame [V: `crate/Cargo.toml`], which breaks two stated constraints.
4. **Real gaps exist, and none needs a library.** The clearest is **geographic correspondence between destinations**. Landmark identity is carried by per-painting anchor coordinates and hand-keyed route tables, with no shared coordinate frame [V: `destinations.mjs`, `navigation.mjs`]. A small, data-only registry in shared units would let tests prove cross-view consistency. A second is **hydrology**: connected water is painted and held as per-habitat scalars (standing water, levels) with no upstream/downstream model [V: `memory.mjs`; A: renderers not read in full]. A third is **wildlife abundance over years**, which is scripted per time block with no population index [V: `behavior.mjs`, `ecology.mjs`].
5. **Best external value is as study material.** Red Blob Games' `mapgen4` (Apache-2.0) for orographic rain-shadow ordering, the Priority-Flood and D8 hydrology literature, Rosenzweig–MacArthur predator–prey and habitat-suitability formulations, and Goal-evaluator/utility-AI patterns are worth reading before extending those subsystems. They would be reimplemented, not imported.

**Strongest recommendations (ranked in §7):** (1) shared-coordinate landmark registry as data plus tests, no dependency; (2) a feasibility check of how any vendored module would pass through `build.py`, the offline worker and licence notices, which gates every other ADOPT/ADAPT; (3) a dev-only Priority-Flood/D8 drainage checker on an authored coarse elevation sketch, run offline; (4) a bounded yearly wildlife-abundance index, pending an owner decision because it changes what an observer may see over months. **Rejected:** Widelands, Sandspiel, Yuka as a dependency, behavior3js, Fantasy-Map-Generator and WorldEngine as dependencies, any pathfinding or spatial-index library without a profiled need.

No numerical savings or performance gains are claimed anywhere in this document. None were measured.

---

## 2. Current implementation baseline

Everything in this section was read from the code at `a4ea8be`, not from earlier reports. Nothing was run in a browser and no test suite was run (assignment restriction); test status is quoted from `10_PROGRESS.md` and `PERFORMANCE.md` and labelled as reported.

**Shape of the code [V].** 19,834 lines of `.mjs` under `engine/` including tests. Largest simulation modules: `traces.mjs` 789 (rendering of 6C traces), `continuity.mjs` 760, `settlements.mjs` 627, `population.mjs` 529, `world.mjs` 251. The only `Math.random` in `engine/*.mjs` is in `sound.mjs`; every simulation module is seed-driven.

| Subsystem | Status | Evidence and notes |
|---|---|---|
| Centralized world state and timeline | **Implemented** | `world.mjs` v3: four clocks (`calendar`, `environment`, `architecture`, `civilization`) with a speed history of marks; `timeline.mjs` `toWorld`/`toReal` map real to calendar seconds, and `observe()` installs the line. Architecture and civilization clocks do not run while closed (`ACTIVE_GAP` 300 s). One realm authority decides era for all settlements (`settlements.mjs` `realms`). |
| Landmark registry and geographic correspondence | **Partial, by design** | `destinations.mjs` views carry `parent`, `landmark` (`fold`, `grove`, `keep`), per-painting `anchor`, `zoom`, `scale`, `offset`. `navigation.mjs` holds hand-keyed route tables (e.g. `groveRoutes`). `GEOGRAPHY.md` fixes relationships in prose. There is **no shared coordinate frame**, so consistency across perspectives is enforced by authoring and tests, not by data. |
| Weather zones and boundary continuity | **Implemented, simple** | `weather.mjs` `synopticAt(seed,t)`: one regional air mass, moisture from two Catmull-Rom noise timescales, seasonal climate, rare storm epochs. `environment.mjs` expresses it at four habitat sites (height, exposure, wet, fog) and a valley that samples the same front with an 18 s lag. Zones share one scalar field of time, not a spatial field. |
| Climate, seasons, environmental memory | **Implemented** | `memory.mjs` (6A): soil moisture, standing water, frost, snowpack, litter, debris and water levels from bounded forward passes (3 days at 240 s; 28 days at 1 h) with no saved fields. Year is 112 world days (`timeline.mjs` `yearDays`). |
| Hydrology and connected water | **Partial / missing** | Per-habitat water level and standing water exist as scalars. No flow network, watershed or upstream/downstream relationship was found in `weather`, `memory`, `environment`, `ecology` or `continuity`. `water.mjs` is a painter [V]; `panorama-water.mjs` and `underwater.mjs` were not read [A: renderers]. Drainage is stated in `GEOGRAPHY.md`/`WORLD_DESIGN.md` prose only. |
| Vegetation and succession | **Implemented** | `environment.mjs` seasonal pulses per species; `succession.mjs` (`oakRecruit`, `disturbedSoil`, `successionAt`); `continuity.mjs` durable multi-year reclamation as closed-form functions under a frozen `continuityVersion=1`. |
| Wildlife | **Implemented as scripted behaviour** | `behavior.mjs` `excursionEngine`: per-species plan for each time block, seeded; `ecology.mjs`, `hare-life.mjs`, `horses.mjs`, panorama wildlife. Habitat is hand-authored (`habitat.mjs` `yardSites`, `trails`, `clearRoute`). **No population counts or dynamics exist**; abundance is implied, consistent with the "concealed abundance" commitment in WORLD_DESIGN. |
| Autonomous inhabitants and routines | **Implemented** | `routines.mjs` is a pure function of world time and settlement `life`; `village.mjs`, `guards.mjs`, `works.mjs`, `migration.mjs`, `population.mjs` with per-district `budgets` (panorama 8, kingdom 12, tournament 12, coast 2, homestead 3). Routes are authored polylines (`pointAt`), not computed paths. |
| Settlement economies and dependencies | **Implemented per owner decision** | `settlements.mjs`: eight health scalars per settlement (`population, prosperity, food, trade, stability, maintenance, security, habitation`). No inventories or currency, matching 10G.0 row P2. Regional influences couple the units. |
| Aging, deterioration, reclamation | **Implemented** | `structures.mjs` registry and per-part state, `historical-art.mjs`, `continuity.mjs` wear coupling. |
| Migration, resettlement, reconstruction | **Implemented (visual and lifecycle)** | Nine-era lifecycle in `settlements.mjs` with seeded spans and a seeded bounded prosperity lifetime (`fate`); `migration.mjs`, `works.mjs` crews. |
| Generational history, permanent consequences | **Implemented** | Per-settlement `generation`, `annals` (bounded at 40 plus founding), `tally`, `ruins`, realm `legacy`. |
| Persistence, offline progression, determinism | **Implemented** | IndexedDB `current`+`backup`, versioned `migrate`, bounded catch-up (`catchUp=128`), pure hash randomness. 10G.0 §2 recorded two historical test failures; `10_PROGRESS.md` reports both resolved. `PERFORMANCE.md` reports five simulated years × three seeds endurance runs with flat save size ≈133 KB. |
| Rendering and performance | **Implemented, measured only in software canvas** | Canvas 2D, per-view budgets. `PERFORMANCE.md` is explicit that its numbers are headless software-canvas, not TV or GPU measurements. |

**Unnecessarily complex or duplicated [V, narrow].** At least six near-identical integer-hash PRNG helpers exist with different constants: `weatherHash` (`weather.mjs`), `ecoHash` (`continuity.mjs`), `traceHash` (`traces.mjs`), `variation` (`ecology.mjs`), the mulberry-style generator inside `behavior.mjs`, and `roll` (`settlements.mjs`). Each is deterministic and correct for its job. They are **protected in practice**: changing the constants in any of them changes saved or reconstructed history. This is the only duplication finding; it is noted in §7 as an internal item and is *not* a recommendation to touch existing hashes.

**Documentation versus reality [V].** `ARCHITECTURE.md` line 6 lists "TypeScript, Vite, PixiJS … Vitest" as the proposed stack. The shipped engine is plain ES modules on Canvas 2D with a Python build and no npm dependency. This audit evaluates against the shipped reality. The owner may want the stale line corrected; that is outside this assignment.

---

## 3. Repository comparison matrix

Columns: **Lic** verified licence; **Lang**; **Runtime deps**; **Latest release** from registry; **Last commit [U]** for every row (see limits above).

| Candidate | Lic [V] | Lang [V] | Runtime deps [V] | Latest release [V] | Relevant files confirmed [V] | Disposition |
|---|---|---|---|---|---|---|
| [Azgaar/Fantasy-Map-Generator](https://github.com/Azgaar/Fantasy-Map-Generator) | MIT | JavaScript browser app | `package.json` v1.163.0 lists `alea, d3, delaunator, dropbox, gifenc, jszip, lineclip, polylabel, quill, rgbquant, three, three-subdivide, zod` | not on npm | Root `LICENSE`, `package.json`. The older `modules/river-generator.js`, `heightmap-generator.js`, `biomes.js` paths **404 at master**; current paths not located [U] | **LEARN**; REJECT as dependency |
| [Mindwerks/worldengine](https://github.com/Mindwerks/worldengine) | MIT (`LICENSE.txt`; PyPI also MIT) | Python ≥3.9 | PyPlatec (C++ ext), numpy, noise, protobuf | PyPI 0.20.0, uploaded 2025-11-18 | `worldengine/simulations/{hydrology,erosion,humidity,precipitation,temperature,irrigation,biome,permeability}.py` all exist; `hydrology.py` read | **LEARN**; REJECT as dependency |
| [Mugen87/yuka](https://github.com/Mugen87/yuka) | MIT | JavaScript | none | npm 0.7.8, 2022-09-17 | `src/goal/{Goal,Think}.js`, `src/fsm/StateMachine.js`, `src/graph/search/{AStar,Dijkstra}.js`, `src/navigation/navmesh/NavMesh.js`, `src/core/{Time,Regulator,EntityManager,MessageDispatcher}.js`, `src/steering/SteeringManager.js`, `src/trigger/Trigger.js` | **LEARN** (two patterns); REJECT adoption |
| [behavior3/behavior3js](https://github.com/behavior3/behavior3js) | MIT | JavaScript | none | npm 0.2.2, 2017-06-27 (registry record modified 2022-06-13) | `src/core/{BehaviorTree,BaseNode}.js`, `src/composites/{Priority,MemSequence}.js` | **REJECT** |
| [widelands/widelands](https://github.com/widelands/widelands) | **GPL-2.0-or-later** (`COPYING`; README: assets under various CC licences) | C++ | n/a (full game) | n/a | `src/economy/{economy,flag,request,supply_list}.h`, `src/logic/map_objects/tribes/worker.h` | **REJECT** code; concept noted only |
| [jwagner/simplex-noise.js](https://github.com/jwagner/simplex-noise.js) | MIT | TypeScript → ESM + CJS | none | npm 4.0.3, 2024-07-26; `sideEffects:false` | npm 4.x README documents `createNoise2D/3D/4D` and a seed via a supplied random function (default `Math.random`) | **RETAIN** |
| [mourner/rbush](https://github.com/mourner/rbush) | MIT | JavaScript (ESM) | `quickselect ^3.0.0` | npm 4.0.1, 2024-08-21 | README: R-tree, bulk insert, search | **REJECT now**; revisit on profiled need |
| [MaxBittker/sandspiel](https://github.com/MaxBittker/sandspiel) | MIT | Rust → WASM + WebGL + JS | `crate/Cargo.toml`: wasm-bindgen, js-sys, rand, rand_xoshiro | not on npm | `crate/src/lib.rs` exists | **REJECT** |

**Discovered alternatives (selected for specific capabilities, not popularity):**

| Candidate | Lic [V] | Lang | Runtime deps [V] | Latest release [V] | Capability | Disposition |
|---|---|---|---|---|---|---|
| [redblobgames/mapgen4](https://github.com/redblobgames/mapgen4) | Apache-2.0 (`LICENSE`) | TypeScript | `@redblobgames/prng`, delaunator, fast-2d-poisson-disk-sampling, flatqueue, gl-matrix, simplex-noise (v2.0.0 `package.json`) | not on npm | `map.ts` holds `rainfall_r`, `r_wind_order`, `wind_sort_r` arrays and wind-direction handling, i.e. an orographic rain-shadow pass over a mesh; algorithm details not read [A] | **LEARN** |
| [redblobgames/mapgen2](https://github.com/redblobgames/mapgen2) | Apache-2.0 | JavaScript | not read | not on npm | `map.js`, `rivers.js` exist | **LEARN** (rivers) |
| flatbush | ISC | JavaScript (ESM) | none | npm 4.10.0, 2026-12-12 | Static packed R-tree; for fixed landmark sets this suits better than `rbush` | conditional alternative to rbush |
| kdbush | ISC | JavaScript (ESM) | none | npm 4.1.0, 2026-05-19 | Static point index | conditional |
| delaunator | ISC | JavaScript (ESM) | `robust-predicates ^3.0.2` | npm 5.1.0, 2026-03-23 | Delaunay/Voronoi for irregular meshes | not applicable (no mesh need) |
| EasyStar.js | MIT | JavaScript | `heap 0.2.6` | npm 0.4.4, 2020-10-18 | Grid A* | **REJECT** (no computed paths needed; stale) |
| mikewesthad/navmesh | MIT | JavaScript | `core-js 3` and **a `github:` URL dependency** (`javascript-astar`) | npm 2.3.1, 2021-08-04 | Navmesh pathfinding | **REJECT** (unpinned git dependency; stale) |
| seedrandom | MIT | JavaScript | none | npm 3.0.5, 2019-09-17 | Seeded replacement for `Math.random` | **REJECT** (Everloom has seeded hashes already) |

**Not verified [U]:** last commit, archive status and issue activity for all rows; whether `mapgen4`/`mapgen2` carry file-level licence headers that differ; the current FMG river and climate module locations; whether Yuka's `NavMesh.js` single `Math.random` occurrence is on a reachable path.

---

## 4. Subsystem-by-subsystem findings

### 4.1 Geography and environmental continuity

**Existing.** Landmark identity lives in `destinations.mjs` (`landmark`, `parent`, `anchor`, `zoom`, `scale`, `offset`) and in hand-keyed travel tables in `navigation.mjs`. Habitat sites carry representative height and exposure (`environment.mjs`, `memory.mjs`). There is no continuous terrain.

**Finding 1 (shared coordinates).** The requirement "consistency between destination perspectives" is currently held by authoring discipline and a few tests. A small registry of landmarks in one shared planar frame (data only, mapping each painting's anchor to the frame) would let tests assert that parent/child relationships, headland, bridge, junction and lane positions agree across views, and would give weather and ecology a single place to read landmark relationships. This needs **no external library**. If a registry grows large enough that linear scans appear in a profile, `flatbush` (ISC, static) fits better than `rbush` because landmarks are fixed [A]. No scan was profiled here and none is claimed to be slow.

**Finding 2 (elevation, exposure, rain shadow).** Today height and exposure are four hand-set numbers per site. That is adequate for four habitats [A]. If the founding territory expands (WORLD_DESIGN "future master scale"), orographic effects would need a terrain source. `mapgen4`'s approach (order regions along the wind direction and carry moisture across rising ground) is the model to study. It operates on a Delaunay mesh with generated terrain, whereas Everloom's terrain is painted; importing it would create a competing geography. **LEARN only.**

**Finding 3 (watersheds, drainage).** The standard methods are D8 flow direction, Priority-Flood depression filling (Barnes et al. 2014) and flow accumulation [B]. WorldEngine's `hydrology.py` uses a different, recursive "droplet" watermap on a numpy grid [V: read head], which is a one-shot generator, not a time-evolving model, and is Python. The useful, bounded use is **offline validation**: given an authored coarse elevation sketch of the Fold, check that painted rivers obey drainage (`WORLD_DESIGN`: "Rivers obey drainage and elevation"). That would be a developer tool, written fresh, not shipped in the bundle. It would create a new authored artefact (the sketch), which is a geographic-source decision for the owner, not an engineering one.

### 4.2 Weather and climate

**Existing and sufficient.** `synopticAt` already gives smooth, non-repeating spells, seasonal moisture, storm episodes with build/mature/decay and a following clear air, wind drive, and fog tied to season [V]. It is a closed form, so offline return equals continuous viewing. The inland valley's 18 s lag stands in for storm propagation [V: `environment.mjs`].

**Candidates.** `simplex-noise` (MIT, no deps, ESM, `sideEffects:false`) could provide 2D or 3D/4D noise for a true spatial field. But the default random source is `Math.random`, so determinism depends on the caller always passing a seeded function [V: README]. Everloom already has seeded 1D Catmull-Rom noise (`weatherNoise`) and 2D value noise (`traceNoise`) [V]. The benefit would only appear if the owner wants weather to vary across space beyond the current lag model, which is an experience change.

**Persistent consequences (soil moisture, snowpack, flooding, drought).** `memory.mjs` already tracks soil moisture, standing water, frost, snow, litter and water level over bounded windows. The classical formulations (bucket soil moisture, degree-day melt, potential evapotranspiration) [B] are the right references if tuning ever needs a principled basis. There is no drought or multi-year flood notion in the code [V: grep found only prose in `ENVIRONMENT.md`]; the 28-day memory window by design cannot carry drought. If the owner wants drought or "exceptional years" (WORLD_DESIGN lists them), a slow annual index is the minimal addition (see 4.3).

**Disposition:** RETAIN `weather.mjs`, `memory.mjs`. LEARN from regional weather-generator literature (Markov wet/dry sequences) only if spell statistics ever need defending.

### 4.3 Ecology

**Existing.** Wildlife is scripted in blocks (`excursionEngine`) and reconstructed from those plans for tracks and grazing (`continuity.mjs`). Habitat suitability is encoded by authored sites and weights (`habitat.mjs`). There is no census.

**Gap.** WORLD_DESIGN asks for seasonal and longer-term fluctuations and exceptional years. Nothing carries a multi-year abundance signal.

**Options.** A **yearly index per species per habitat**, computed by a bounded forward pass from birth (as `memory.mjs` already does for weather) using a standard predator–prey or logistic form with seasonal forcing and seeded perturbation [B: Rosenzweig–MacArthur; Leslie matrices], would give "good and poor years" with no saved fields and offline equivalence. Years elapsed are few (a 112-day world year is 28 real days at default speed), so the pass is tiny [A]. This is a **LEARN/ADAPT-the-method** item, implemented in Everloom's own style; no library exists that fits (the JavaScript ecosystem offers only game-oriented agent libraries). It changes what observers may see over months, so it needs an owner decision before any prototype becomes a feature.

**Succession and reclamation.** Already closed-form and frozen (`continuityVersion`). RETAIN. State-and-transition models [B] would only be a vocabulary for future expansion.

### 4.4 Civilization

**Existing.** A nine-era lifecycle with seeded spans and a bounded seeded prosperity lifetime, one realm authority, local settlement health, annals and ruins [V: `settlements.mjs`]. Owner decisions forbid currency and inventories (10G.0 P2).

**Widelands.** Its economy is a flag-and-road network with per-ware target quantities, requests, supplies and warehouses [V: `economy.h` symbols]. That is precisely the inventory economy the owner excluded, and the code is GPL-2.0-or-later. **REJECT; do not adapt.** Studying it is permitted but yields nothing Everloom may use under current decisions.

**Fantasy-Map-Generator.** Its civilization layer (states, burgs, routes) generates a static political map. Everloom's civilization is a single realm advanced in time, so there is no overlap to exploit. **LEARN** at most, for route and settlement placement ideas if a new territory is ever authored [B].

**Hazard and collapse theory.** Structural-demographic and secular-cycle models [B] are a tuning reference for the existing hazard (`fate`) and the 10G.3 decline routes. No code change recommended. **RETAIN.**

### 4.5 Autonomous behaviour

**Existing.** `routines.mjs` computes position, animation and presence as a pure function of day, jittered departure and settlement `life`; nothing is stored and every view agrees. Presence thins settler by settler as `life` falls and returns in order [V]. Paths are authored polylines.

**Yuka.** Provides goal arbitration (`Think` with `GoalEvaluator`), a finite state machine, A*/Dijkstra on a graph, a navmesh, steering, a fixed-rate `Regulator`, and a timer, in dependency-free MIT code [V]. These classes keep mutable per-entity state advanced through `EntityManager.update(delta)` [V: file inventory; A: behaviour, from the class design]. Everloom's routines deliberately avoid exactly that. Adopting Yuka would introduce a second, frame-driven source of truth for inhabitants. **REJECT adoption.** **LEARN:** the goal-evaluator idea (score candidate goals, pick one) matches the "desirability" scoring Everloom already writes ad hoc in `population.mjs` and `routines.mjs` (`share`, `threshold`, `gain`); a shared small helper could reduce repetition, but no demonstrated defect exists.

**behavior3js.** A behaviour-tree ticker with per-agent blackboard memory [V: files; A: memory semantics]. Last published 2017. Trees reproduce a daily routine less compactly than Everloom's spec objects and re-introduce stored state. **REJECT.**

**Pathfinding.** Routes are authored and bounded; `habitat.mjs` already builds a small trail graph with `clearRoute`. EasyStar and navmesh solve a problem Everloom does not have, and `navmesh` pulls an unpinned `github:` dependency. **REJECT.**

**Offscreen efficiency.** Already satisfied: budgets cap actors per district and routines cost O(identities in the viewed district). Quantification would need profiling that this audit did not do.

### 4.6 Time and persistence

**Existing.** Calendar mapping (`toWorld`), per-domain clocks, speed marks that preserve past speeds, bounded catch-up with a persisted pending queue, versioned migrations, IndexedDB with a backup slot, simulated-years endurance tests [V; test outcomes as reported].

**Event scheduling.** `events.mjs` derives Director-visible events from saved history without storing a schedule, so reloads cannot restart them [V]. A discrete-event queue library would add exactly the stored state this design avoids. **RETAIN.**

**Determinism.** Everloom's hashes (§2) are the established mechanism. Newer generators (PCG, xoshiro, sfc32) [B] are better statistically, but replacing any existing generator would change outcomes. **RETAIN existing;** new code may share one helper.

**Offline catch-up.** Already bounded and loss-free. The 10G.0 presentation issue (stale first paint after long absence) is an internal matter, not a library problem.

---

## 5. Adopt / adapt / learn / retain / reject decisions

Each decision records the fields the assignment requires. Items not applicable are marked "n/a". "Effort" and "savings" are qualitative; no figures were measured.

### D1 — simplex-noise · **RETAIN** current noise (optional later ADAPT of the 3D/4D idea)
- **Sources:** [github.com/jwagner/simplex-noise.js](https://github.com/jwagner/simplex-noise.js); [npm simplex-noise 4.0.3](https://www.npmjs.com/package/simplex-noise). **Capability [V]:** 2D/3D/4D simplex noise; seed by supplying a random function.
- **Existing overlap [V]:** `weatherNoise` (1D), `traceNoise` (2D value noise), hashed knots in `weather.mjs`, `traces.mjs`.
- **Boundary if ever used:** a pure `(x,y,t)` sampler with its own PRNG injected, called only by weather; never uses `Math.random`.
- **Licence:** MIT; notice must travel with the 37 MB bundle. **Deps:** none. **Browser:** ESM, no DOM access [A]. **Performance:** unmeasured. **Determinism:** fine only when the random function is supplied; the library's own default is `Math.random`. **Migration risk:** swapping noise changes weather outputs and the saved-world feel; protected. **Effort:** low to vendor, moderate to retune. **Savings:** none identified. **Confidence:** high for the licence and API, medium for need. **Open:** whether the owner wants spatially varying weather at all.

### D2 — rbush / flatbush / kdbush · **REJECT now**, revisit on a profile
- **Sources:** [mourner/rbush](https://github.com/mourner/rbush) (MIT, 4.0.1, dep `quickselect`); flatbush (ISC, 4.10.0, no deps); kdbush (ISC, 4.1.0).
- **Existing overlap [V]:** none needed; entities per district are capped by `budgets` and obstacles are a handful of rectangles (`habitat.mjs` `obstacles`).
- **Trigger to reopen:** a profile of a landmark or hit-test scan on a hot path. **Boundary:** a read-only index built from the landmark registry (Finding 1), never holding world state. **Licence:** MIT/ISC; notice required. **Determinism:** pure. **Effort:** low. **Savings:** none today. **Confidence:** high.

### D3 — Yuka · **LEARN**, adoption **REJECT**
- **Sources:** [github.com/Mugen87/yuka](https://github.com/Mugen87/yuka) (MIT, 0.7.8, no runtime deps). **Files [V]:** `src/goal/Think.js`, `Goal.js`, `src/fsm/StateMachine.js`, `src/graph/search/AStar.js`, `Dijkstra.js`, `src/core/Regulator.js`, `Time.js`, `EntityManager.js`.
- **Why not:** frame-driven mutable entities conflict with pure-function simulation and with "no duplicated simulation logic". `Time` hooks the Page Visibility API [V: read in `Time.js`], a wall-clock concern that Everloom handles with its own clocks. Latest release 2022-09-17.
- **Licence:** MIT. **Effort if adopted:** high (adapters to purity). **Savings:** negative. **Confidence:** high on fit, medium on internals (only file inventory and `Time.js` constructor were read). **Open:** the `Math.random` in `NavMesh.js` was not inspected.

### D4 — behavior3js · **REJECT**
- **Source:** [github.com/behavior3/behavior3js](https://github.com/behavior3/behavior3js) (MIT, 0.2.2, 2017). Blackboard-memory trees conflict with stateless routines. No benefit demonstrated over `routines.mjs`. **Confidence:** high.

### D5 — Widelands · **REJECT**
- **Source:** [github.com/widelands/widelands](https://github.com/widelands/widelands), GPL-2.0-or-later, assets mixed Creative Commons. **Files [V]:** `src/economy/economy.h`, `flag.h`, `request.h`, `supply_list.h`, `src/logic/map_objects/tribes/worker.h`.
- **Why:** inventory/road economy is excluded by owner decision P2; copyleft cannot be satisfied in a single redistributed HTML file without a licence decision Everloom has not made. Reading it for ideas is harmless, copying is not. **Confidence:** high.

### D6 — Sandspiel · **REJECT**
- **Source:** [github.com/MaxBittker/sandspiel](https://github.com/MaxBittker/sandspiel) (MIT; Rust → WASM; `rand_xoshiro` [V]). Requires a Rust toolchain and WASM build, simulates every cell every frame, and its look is pixel-grain cellular automata, which conflicts with the painted acrylic art direction. **Confidence:** high.

### D7 — Fantasy-Map-Generator · **LEARN**; dependency **REJECT**
- **Source:** [github.com/Azgaar/Fantasy-Map-Generator](https://github.com/Azgaar/Fantasy-Map-Generator) (MIT, `package.json` v1.163.0 with a large dependency list [V]).
- **Why:** an authoring application on a Voronoi grid with d3, three.js and a UI toolchain; Everloom's geography is painted and protected. Its algorithms for rivers, climate bands and routes are reading material [B]. **Unverified:** current source locations of the river and heightmap modules (probed paths 404). **Confidence:** medium (project scale is verified, algorithm details are not).

### D8 — WorldEngine · **LEARN**; dependency **REJECT**
- **Source:** [github.com/Mindwerks/worldengine](https://github.com/Mindwerks/worldengine) (MIT, Python ≥3.9, PyPlatec C++ extension, PyPI 0.20.0 of 2025-11-18). **File read:** `worldengine/simulations/hydrology.py` (recursive droplet watermap on numpy arrays). Simulation modules exist for erosion, humidity, precipitation, temperature, irrigation, biome and permeability [V: files exist, others not read].
- **Why:** a whole-planet offline generator in Python on heightmaps; not a time-evolving or browser-side model. Useful as a catalogue of derived layers; the Whittaker/Holdridge-style biome classification in `biome.py` is the part worth reading when habitat rules are formalised [A]. **Confidence:** medium.

### D9 — mapgen4 / mapgen2 · **LEARN**
- **Sources:** [redblobgames/mapgen4](https://github.com/redblobgames/mapgen4), [redblobgames/mapgen2](https://github.com/redblobgames/mapgen2) (Apache-2.0). **Files [V exist]:** `map.ts` (rainfall and wind-order arrays), `map.js`, `rivers.js` (mapgen2).
- **Capability:** orographic moisture passes and river flow over a mesh. **Why not adapt code:** TypeScript on a generated Delaunay mesh; Apache-2.0 would require attribution and a statement of changes if code were reused. The method is simple enough to reimplement if ever needed. **Confidence:** medium (algorithm not read).

### D10 — Priority-Flood / D8 hydrology (algorithms) · **ADAPT the method** as a developer tool
- **Source [B]:** Barnes, Lehman and Mulla 2014, "Priority-flood" depression filling; D8 flow direction; flow accumulation. Reference implementations exist in other languages and licences (RichDEM is believed GPL [B, U]); **use the paper, not the code.**
- **Boundary:** an offline script under a tools folder reading an authored coarse elevation sketch and reporting violations (rivers flowing uphill, disconnected water). No runtime presence, no bundle size, no save impact. **Dependencies:** none. **Effort:** low-moderate. **Risk:** needs a new authored data source; owner decision. **Savings:** prevents rework when territories expand [A]. **Confidence:** medium.

### D11 — Predator–prey and population models · **LEARN → ADAPT the method (pending owner)**
- **Source [B]:** Rosenzweig–MacArthur, logistic growth and Leslie matrices. **Boundary:** a pure function `(seed, worldYear, habitat) → abundance index`, computed from birth by a bounded forward pass, read by wildlife plan weights. **Not saved. No render change.** **Effort:** moderate. **Risk:** changes frequency of sightings; `continuityVersion` rules must not be disturbed. **Confidence:** medium. **Open:** owner decision on whether multi-year booms and busts are wanted.

### D12 — Existing systems · **RETAIN**
`world.mjs`/`timeline.mjs`, `weather.mjs`, `memory.mjs`, `continuity.mjs`, `settlements.mjs`, `routines.mjs`, `events.mjs`, persistence. See §9.

---

## 6. Licensing and dependency assessment

| Item | Licence [V] | Obligation if code were copied into the bundle |
|---|---|---|
| Fantasy-Map-Generator | MIT | Keep copyright and permission notice |
| WorldEngine | MIT | Same |
| Yuka | MIT | Same |
| behavior3js | MIT | Same |
| simplex-noise | MIT | Same |
| rbush | MIT | Same |
| Sandspiel | MIT | Same |
| flatbush, kdbush, delaunator | ISC | Keep copyright and permission notice |
| EasyStar.js, navmesh, seedrandom | MIT | Same |
| mapgen4, mapgen2 | Apache-2.0 | Keep licence and `NOTICE`, mark changed files, grant is patent-inclusive |
| Widelands | GPL-2.0-or-later (assets: mixed CC) | Copyleft over the combined work; **incompatible with current posture** |

**Findings.**
- **Everloom has no declared licence** [V: no `LICENSE` among tracked files; AGENTS.md prohibits "unlicensed artwork" but states no licence for code]. This must be settled before any third-party code is redistributed, because notices have to be attached to a licensed work. **Owner question.**
- The deliverable is a single 36.9 MB HTML plus a worker [V]. Vendored code travels inside it, so notices need a home (a comment block or a `THIRD_PARTY_NOTICES` file served alongside, hashed by `build.py`). The worker verifies exact HTML bytes (README), so any notice change is a package change.
- **Hard-coded bundler [V].** `build.py` lists modules and named exports by hand (for example `settlements.mjs:'restoreSettlements,ownerOf,…'`). Importing an npm package is not supported; an adoption needs a vendored, pinned source file, a `build.py` entry and a regression run of the package build.
- **Supply chain.** `navmesh` has a `github:` dependency with no pin; `rbush` pulls `quickselect`; `mapgen4` pulls several. AGENTS.md rule 7 (pin and verify) applies to every item.
- **Dev dependencies.** Tests run on Node's built-in runner with no packages [V]. Any tool added for this audit's follow-ups should stay out of the bundle.

---

## 7. Ranked integration opportunities

Ranked by practical benefit, then effort, regression risk and long-term maintenance. "Ext." = external code involved.

| # | Opportunity | Ext. | Benefit | Effort | Regression risk | Maintenance | Needs owner? |
|---|---|---|---|---|---|---|---|
| 1 | **Shared-coordinate landmark registry** (data + cross-view consistency tests) | none | High: makes "consistency between perspectives" checkable | Low–moderate | Low if read-only | Low | No for tests; yes if it becomes the authority over anchors |
| 2 | **Bundler/vendor feasibility check** for any third-party module (build.py, worker cache, notices, licence) | none | Gate for every other item | Low | None | Low | Licence decision required |
| 3 | **Offline drainage checker** (Priority-Flood/D8, own implementation) | method only | Medium: guards future territory expansion | Low–moderate | None (dev only) | Low | Yes: authored elevation sketch is a new geographic source |
| 4 | **Yearly abundance index** (bounded forward pass, own implementation) | method only | Medium: fulfils "longer-term fluctuations / exceptional years" | Moderate | Medium: alters sighting rates | Moderate | **Yes**: consequential experience change |
| 5 | **Shared PRNG helper for new code only** | none | Low–medium: stops a seventh near-duplicate | Low | None if old hashes untouched (golden test) | Low | No |
| 6 | 3D/4D simplex weather field | simplex-noise | Low unless spatial weather is wanted | Moderate | High: re-tunes approved weather | Moderate | Yes |
| 7 | Static spatial index for landmarks | flatbush | Low today | Low | Low | Low | No, but only after a profile |
| 8 | Rain-shadow terrain model | none (study mapgen4) | Low until territories expand | Moderate–high | Medium | Moderate | Yes |

**Items intentionally not ranked** because the answer is already RETAIN or REJECT: Yuka, behavior3js, pathfinding libraries, Widelands, Sandspiel, FMG and WorldEngine as dependencies, event-queue libraries, `seedrandom`.

**Practical benefit to date.** Only items 1, 2 and 5 are free of owner-level consequences and external code. Items 3 and 4 are worth a feasibility check but should not start without direction. Savings are not estimated.

---

## 8. Recommended architectural boundaries

1. **One authoritative state.** New modules are pure readers of `scene`, the seed and `toWorld(t)`. Nothing new owns world state, a second clock or a second event queue. Anything that needs memory uses the bounded forward-pass pattern of `memory.mjs`, so a cold start equals continuous viewing.
2. **Geography is data.** The landmark registry, if built, holds identifiers and coordinates only. Existing view IDs, `landmark` values, anchors and approved art stay authoritative; the registry is validated against them and may not silently replace them.
3. **Vendoring rule.** If a library is ever approved: vendor one pinned source file in a dedicated folder with its licence text, record its hash and source URL beside it, expose it through a single wrapper module, list it in `build.py`, and include a notices block in the package. Never import from a CDN or from `node_modules` at runtime.
4. **No stored simulation state outside the world save.** Any new persisted field needs a version bump, a pure migration and a rollback path (10G.1 pattern). This audit recommends none.
5. **Dev tooling stays out of the bundle.** Drainage checks, population experiments and licence scans run from a tools folder under Node's built-in runner and write reports, not runtime data.
6. **Protected places.** Nothing may place or imply inhabitants in the Ancient Grove, Ancient Spring or Ocean/underwater views; existing `population.test.mjs` assertions stay in force and any new actor source must pass them.
7. **No hidden randomness.** Any new code path using `Math.random`, `Date.now` or frame count in simulation is a defect (currently only `sound.mjs` uses `Math.random`).

---

## 9. Systems that should remain unchanged

- `world.mjs` clocks, versions, migrations and `ACTIVE_GAP`; `timeline.mjs` mapping and `defaultSpeed`.
- `weather.mjs` (`synopticAt`, storm epochs), `environment.mjs` site table, `memory.mjs` windows, `meadow.mjs` seasons, `night.mjs`/`phenomena.mjs`.
- `continuity.mjs` durable rules under `continuityVersion=1` (frozen by design), `succession.mjs`.
- `settlements.mjs` lifecycle, pacing, `roll`, `fate`, realm authority, `ownerOf`; the saved pending queue and `catchUp`. Changing any hashing or span rule alters saved history.
- `routines.mjs`, `village.mjs`, `guards.mjs`, `works.mjs`, `migration.mjs`, `population.mjs` budgets, and all protected-zone assertions.
- `events.mjs` and the Director's event feed.
- `behavior.mjs` `excursionEngine`, existing wildlife plans and tracks.
- `history.mjs` IndexedDB layout (`current`, `backup`), `sw.js`, `build.py` module lists.
- All approved paintings, sprites, atlases and ledgers; Elsewhere.
- Existing hash helpers in §2: leave in place.

---

## 10. Proposed Codex feasibility and validation assignments

All proposals are unapproved. Each states its no-go condition. None may modify the systems in §9.

| ID | Assignment | Deliverable | Evidence required | No-go / stop condition |
|---|---|---|---|---|
| **10G.1B-1** | **Vendor path feasibility.** Using a throwaway copy of one tiny pinned MIT module (e.g. `quickselect` or a test fixture), prove it can be vendored, listed in `build.py`, hashed by the worker, and credited in the package. | Short report, no merge | Package builds; worker verifies bytes; notice appears; offline reload passes `browser_test.py` run alone | Any change to existing frame hashes or worker behaviour |
| **10G.1B-2** | **Licence decision brief.** List what Everloom would have to state to redistribute MIT/ISC/Apache code and what GPL would imply. | One-page brief for the owner | Complete table of licences used or proposed | Cannot proceed to any ADOPT without the owner choosing a licence posture |
| **10G.1B-3** | **Landmark registry prototype (read-only).** Add a data file mapping existing view anchors into a shared frame and tests for parent/child and cross-view agreement. | Data file + test file, no runtime import | New tests pass; existing `core`, `navigation` and `population` tests unchanged | Any existing anchor or route must change to make the tests pass: stop and report |
| **10G.1B-4** | **Drainage checker spike.** Own implementation of Priority-Flood + D8 on a small authored sketch of the Fold; report disagreements with `GEOGRAPHY.md`. | Dev script + report | Deterministic output on repeated runs | Owner declines the sketch as a geographic source |
| **10G.1B-5** | **Abundance index spike.** Pure function over seed, year and habitat from a bounded forward pass; compare against current activity for one species over a simulated year range. | Experiment file + results | Cost per call measured with the existing Node harness; cold-start equals continuous result; no change to `continuityVersion` outputs | Any difference in existing continuity tests; or owner declines multi-year booms and busts |
| **10G.1B-6** | **Hash-duplication inventory.** Enumerate hash helpers; add a golden test that pins their outputs; offer one shared helper for new code only. | Inventory + golden test | Golden values match current output exactly | Any existing output differs |
| **10G.1B-7** | **Profile before indexing.** Instrument one landmark or hit-test path under the existing perf harness. | Profile note | Evidence of a scan cost before any index is proposed | No measurable cost: close item 7 |
| **10G.1B-8** | **Close the unverified items.** With `github.com` or `add_repo` access, record last commit, archive state and file-level licence headers for any repository an assignment above would actually consult. | Updated §3 | Dated, linked evidence | n/a |

Run browser suites alone, as `PERFORMANCE.md` already warns, and do not run the full node suite concurrently with them.

---

## 11. Sources, uncertainties and unresolved questions

**Sources read (all public, fetched read-only, targeted files only):**
- Everloom at `a4ea8be`: `AGENTS.md`, `README.md`, `VISION.md`, `WORLD_DESIGN.md`, `GEOGRAPHY.md`, `ARCHITECTURE.md` (summary lines), `10G_AUDIT.md`, `10_PROGRESS.md`, `PERFORMANCE.md`, `DECISIONS.md` (searched), and engine sources `world.mjs`, `timeline.mjs`, `weather.mjs`, `environment.mjs`, `memory.mjs` (head), `continuity.mjs` (head), `ecology.mjs`, `behavior.mjs`, `events.mjs`, `routines.mjs`, `habitat.mjs`, `destinations.mjs`, `navigation.mjs` (head), `settlements.mjs` (head and pacing), `population.mjs` (head), `build.py` (head).
- External (raw files and registries): LICENSE or COPYING of all eight starting repositories; `package.json` of Yuka, behavior3js, FMG, mapgen4, rbush; `crate/Cargo.toml` of Sandspiel; `worldengine/simulations/hydrology.py` and PyPI record; Yuka `src/` file inventory and `Time.js`; Widelands `economy.h`; simplex-noise README; npm registry records for yuka, rbush, simplex-noise, behavior3js, delaunator, flatbush, kdbush, easystarjs, navmesh, seedrandom; mapgen4 and mapgen2 LICENSE.
- Method references cited from background knowledge, **not re-read this session [B]:** Barnes, Lehman and Mulla 2014 (Priority-Flood); Rosenzweig–MacArthur predator–prey; Leslie matrices; bucket soil-moisture, degree-day snowmelt and evapotranspiration formulations; structural-demographic secular-cycle theory; regional weather generators; PCG/xoshiro/sfc32 generators.

**Uncertainties.**
1. Last commit, archived state and issue health of every external repository: **unverified**.
2. FMG module locations for rivers, heightmap, biomes and routes: **not found**; claims about its algorithms are background only.
3. Yuka and behavior3js runtime semantics (state held per entity, tick model) are inferred from class structure and README, not from reading the implementations end to end.
4. `mapgen4`'s rain-shadow algorithm was identified by data structure names only.
5. Whether `panorama-water.mjs`, `underwater.mjs` and the Sanctuary/Spring modules contain any flow or level logic: **not read**; the "no hydrology network" finding is limited to the weather, memory, environment, ecology and continuity modules.
6. No performance, bundle-size or browser measurement was taken; no existing test suite was run for this audit.
7. `sideEffects:false` and ESM format for simplex-noise come from registry metadata; tree-shakeability in `build.py` is untested.

**Unresolved questions for the owner (targeted, none routine):**
- **Q1 Licence posture.** Which licence, if any, will the Everloom code carry? It decides whether any third-party code can be vendored at all.
- **Q2 Multi-year abundance.** Do you want wildlife booms, poor years and "exceptional years" that last longer than the 28-day memory window? (Experience change; gates 10G.1B-5.)
- **Q3 Elevation sketch.** May an authored coarse elevation sketch of the Fold become a dev-only reference for drainage checks, without altering any painting? (Gates 10G.1B-4.)
- **Q4 Spatial weather.** Is the single-air-mass-with-lag model final, or is true zone-to-zone variation wanted? (Gates item 6.)
- **Q5 Docs.** Should the stale TypeScript/Vite/PixiJS line in `ARCHITECTURE.md` be corrected to the shipped reality?

**Acceptance status.** This is a research document only. No gate is marked complete, and no owner approval is claimed or implied. Stop here and await direction before any implementation.
