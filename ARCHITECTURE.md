# Architecture — proposed engineering baseline

Approved constraints: protected foundations; rendering and simulation independent; hierarchical geography; performance-first execution; persistent state; local-first independence. Artwork-first, modular systems, data-driven expansion, progressive implementation. Rendering: layered 2D, static/dynamic hybrid, visible region only, multi-resolution artwork, adaptive budgets mandatory; GPU and caching emphasized; selective shaders and hidden spatial geometry. Asset architecture: independent layers, stable identifiers, editable originals, manifests, versions mandatory; protected compositions, families and automated preparation emphasized; selective flattening.

## Recommended stack (not validated)
TypeScript, Vite, PixiJS GPU-accelerated 2D candidate (WebGL baseline; WebGPU optional only after evidence), IndexedDB, service worker, Web Audio, optional Web Workers, Vitest and Playwright. Static GitHub Pages deployment; no server, runtime CDN dependency, API keys or subscriptions. Pin dependencies and use lockfile. Confirm current library versions and browser support at implementation. Do not assume GPU availability: detect capabilities and provide a graceful static-art fallback, clearly reported outside normal viewing. No claim of tested performance yet.

## Logical components
- Content registry: versioned territory, view, asset, species and behavior manifests; validate IDs and references before loading. Geographic graph independent of renderer.
- World state: stable entity IDs, seed, clocks, region state, active stories, environmental changes, director history. Runtime objects derive from durable state, not vice versa.
- Simulation: systems for weather, lighting, ecology, structures, waterways, vegetation, rare event evaluation. Emit typed domain events, avoid cross-system mutation. Independent update rates. Explicit ownership of state.
- Renderer: static prepared layers and dynamic objects, depth masks, grounded shadows, localized effects and material presentation. Render only visible composition plus bounded transition resources. Cache invalidation localized. No full 3D world required.
- Director: read-only simulation consumer; scores views and requests transitions. Manual input overrides it. No changing world state to manufacture events.
- Asset manager: resolution/scale variants, bounded cache and preload, atomic view readiness, recover from context loss and failed resource loads. Preserve previous ready view until next is ready.
- Persistence: versioned snapshots, transactional writes, last-known-good backup, migration, export/import/reset with explicit controls. Separate content versions from save schema versions.
- Presentation/audio: independently configurable border, framing, sound, hidden controls, browser fullscreen entered via user gesture. Browser app, not OS screensaver in first release.

## Suggested repository layout
```
/docs/                         specifications and decisions
/src/engine/{render,sim,director,persistence,audio}/
/src/ui/                       hidden controls and startup/recovery
/content/{world,views,species,behaviors}/
/art-source/                    source index; actual large originals may be archived separately
/assets-runtime/               optimized assets and manifest
/scripts/                      validation and reproducible asset preparation
/tests/{unit,integration,browser,visual}/
/.github/workflows/            checks and Pages deployment
```
Large source storage is unresolved: prefer external versioned archive or LFS after checking quotas and access. Track checksums, license/provenance and source-to-runtime mapping. Do not deploy full source artwork. Runtime assets must be reproducible. No secrets or personal local saves in Git.

## Data contracts (illustrative, finalize during implementation)
- Territory: id, version, climate profile, geographic extents, neighbor gateways, drainage graph, habitat references.
- View: id, parentId, geographic region, anchor transforms, protected bounds, aspect policy, layers, occlusion and walkable masks, asset variants, supported state transitions.
- Asset: id, source checksum, runtime variants, scale, pivot, local dimensions, depth/masks, rig or painted states, material profile, provenance, dependencies.
- Entity/group: stable id, species/type, location, behavior, state seed, story relevance. Use explicit migrations if IDs change; never reuse IDs for unrelated subjects.
- Save: schemaVersion, contentVersion, worldSeed, clocks, lastUpdate, durable region/entity/story states, director history and preferences. Validate finite values and references. Unknown compatible fields preserved; incompatible save retained and recovery offered.

## Simulation strategy
Fixed-step or bounded variable-frequency domain updates independent of render frame rate. Proposed starting rates: render 60 fps target, nearby movement 10–30 Hz with interpolation, local behavior 1–5 Hz, distant groups and macro weather slower, long-term changes event-driven or minutes/hours. Rates are tunable hypotheses, not creative requirements. Deterministic seeded randomness where practical; reproducible test clock. Cap catch-up work per frame; no replay of millions of missed ticks. Offline analytically advance or aggregate durable changes, selective clocks and rare-event opportunities. Handle negative clock jumps and long absences. Prioritize rare opportunities while active without making guaranteed spectacles or manipulating ongoing events. Browser throttling/closed tab must not corrupt state. Each browser origin/profile has its own world; multiple tabs should use a single writer or explicit isolation to prevent conflicts. Browser storage may be evicted, so export is important.

Wildlife tiers proposed: ambient aggregated state; persistent group for herds/flocks; persistent story-relevant individuals. Nearby detail materializes consistently from durable location/behavior; avoid visible pop-in, reset or camera-induced behavior. No exhaustive all-world simulation. Terrain masks guide routes; appropriate species movement. Environmental evolution uses prepared modular states and supported combinations; no unsupported automatic art regeneration. Event consequences remain consistent across viewing levels.

## Performance and delivery
Initial PC model/GPU/browser unknown. Measure on owner's actual machine. Provisional goals: 1080p internal target, 60 fps desired, sustained 30 fps minimum; adaptive resolution and secondary effects only, no distortion, no lost core world behavior. 4K display output may upscale; native 4K not promised. Profile frame time, memory, texture budgets, load/transition latency, storage, long sessions. Set concrete cache/memory budget from prototype evidence. Reduce optional effects before artistic readability; if insufficient, hold beautiful static view or lower internal resolution. Keep current view during prefetch. Use visibility lifecycle, context recovery and bounded worker queues.

GitHub Pages: configure project base path, relative content URLs, CI build/test and deploy workflow, service-worker scope under project path. Precache shell and required release content; optional future territory downloads only after validated manifest. Offline-ready means cache verified, not merely visited. Atomic versioned cache activation; retain compatible prior release while active sessions run. Avoid mixing incompatible app/content versions. Deployment must preserve IndexedDB on same origin/path namespace; changing origin requires export/import. GitHub Pages quotas and artifact size must be verified before release. Source control does not itself provide runtime persistence.

## Nonlinear observation · Phase 4

The destination catalog separates stable geographic IDs and alignment metadata from selection. List order provides keyboard shortcuts only. The director reads the current scene and emits a destination. It retains per-session viewing history separately from durable world state. Register new ready views with a painter, sound profile, appeal and activity signals, and optional shared landmark, anchor and scale. The current three assets are decoded before navigation starts.

The navigation module tracks a settled index or a trip with two endpoints and normalized time. No intermediate view is required, even between levels 4 and 2. Only common landmark endpoints use anchor alignment and uniform scale. Other pairs dissolve directly. The live compositor renders both endpoints from the same simulation sample with a single reusable 1920 × 1080 scratch surface. A redirected trip uses the current frame as its outgoing layer. Sound blends endpoint levels without visiting skipped soundscapes. Fractional depth in the study renderer remains available for scripted reference tests only.

No save migration or new persistence dependency. Viewing history, trips and cooldowns are session-local. Input changes observation only. A new landmark requires its own art and renderer support before it is marked ready.

### Ancient Grove integration

Grove and Homestead share level 3. The Grove has its own landmark and uses direct dissolves to all other views. The transient observation exposes the existing world seed. Species plans and local weather sample that seed and world time independently of camera history. The production bundle excludes review clocks and bookmarks. Only active endpoints paint. Grove rain, dampness and sound use canopy attenuation. The save format stays at version 1.

### Lighting and transition cost · 2026-12-14

The existing scene snapshot carries both ecological conditions and sky state. Each endpoint receives light before camera blending. For aligned travel the wide endpoint has zero opacity at a near-view blend of 0.90 or greater. Draw the live near endpoint alone for this interval. No time is cached or skipped. Other dissolves and captured interruptions retain the existing composite. The navigation probe checks which endpoints were drawn and compares fully opaque arrivals at native resolution.

### Night World TV candidate

The visible light offset and night intensity are pure functions of scene seconds in engine/night.mjs. Animal plans can query the sky without generating a scene or observing a camera. Retained routes keep their existing random streams. The atmosphere and water work remains in the existing post-paint light pass, inside the existing textile clip.

The optional performance log in engine/diagnostics.mjs wraps painter submission in the main loop. It has no connection to the persistence or simulation interfaces. The user starts it with D and can hide it, export with E or discard with Shift+D. See [measurement scope](engine/TV.md).

## Kingdom integration

The live Canvas 2D renderer uses the ordered registry in `engine/destinations.mjs`. Stable IDs link parents, territories, artwork, climate, frames and director scoring. The two master stops and overview share a 1350 × 450 painting with an 800 × 450 observation area. Pan endpoints interpolate the origin and visible width together. The regional crop and all local effects use the same painting transform. Frames are composited in viewport space.

The Kingdom is in the Age of Prosperity. Horse visits are deterministic excursions shared between regional and close-up views. Wind, sky and ecology still derive from world time. The border preference uses a separate local storage key. Neither it nor era metadata modifies IndexedDB history.

## Living Kingdom · Assignment 8

`engine/population.mjs` owns a fixed roster of 33 identities, settlement policy, route projections and the fair calendar. A sample combines the resident with current ground coordinates, activity, destination, direction and atlas pose. The clock, seed and seasonal meadow phase come from the existing world. Reopening a view reconstructs the same sample without timers, catch-up loops or save changes. The panorama uses a common 1350-unit x axis through pans and overview. Independently composed interiors have their own surveyed paths and disjoint actors. No entrance between districts or autonomous migration is simulated.

`humanDistrict` admits only named surface views. Ancient Grove, Ancient Spring, Sunken Sanctuary, all water and unknown destinations are closed. Future exploration, history, movement, settlement and building systems must use that same boundary. The occupied policy enables ordinary work, trade, maintenance and festivities. The abandoned policy admits only rare passersby outside the Homestead wall. Structural and wildlife history remain with the existing systems. The eight era names and historical references are data for future development. Future changes will need a durable territory history with migrations independent of camera state. No history is written or reset here.

The existing Canvas painters draw the shared WebP before precipitation and night lighting, within the panorama transform. Path extents cull invisible routes. Only the active district is sampled, with 5 panorama, 7 Kingdom, 12 tournament and one coastal or yard slot. Stride advances by distance and the distant crops reuse the same atlas poses across display frames. The bridge, distant cottage wall and lists have local foreground clips. Other exclusions rely on authored corridors, with no free roaming or collision solver.

Visible dawn and dusk follow the four-hour sky. Markets occur every third visible day outside winter. On every fourth eligible date a procession, concerts, dancing and two single passes are spread across the day. Rough weather suppresses events. For a deterministic review, sample seed 45 at world second 2116 with clear valley conditions. The paired approaches take 12 seconds starting at 2110. The return takes 24 seconds after a pause. The current sheets lack matching mounted turn cycles, so riders fade briefly at the ends of their lanes.

## Assignment 9A · Structural history and 9B contract

The registry in engine/structures.mjs owns stable world IDs and perspective anchors. See the [artwork inventory](art/ARCHITECTURE.md). District occupancy and resources start from Assignment 8E population policies. Prosperous occupied buildings accrue maintenance, while the abandoned Homestead receives none. Wear depends on material, seeded component susceptibility, use, vegetation and weather. Limits preserve strong landmarks. Condition descends through maintained, weathered, neglected, damaged and ruined in fifths.

Version 2 retains the IndexedDB store, seed, elapsed age, high-water time and backup recovery. Version 1 starts each domain at existing age and retains the seeded ivy and roof milestones. Newer saves are protected. A rollback to 8E cannot read v2, so preserve the export and use a v2-capable build to resume. Rate changes advance the latest transaction with the old rates first.

The four-hour lighting cycle and 28-real-day seasonal year stay unchanged. Independent environmental, architectural and reserved civilization clocks use Frozen 0×, Generational 0.25×, Natural 1× by default, Accelerated 5× or Rapid 30×. A 28-day interval on those clocks takes indefinitely, 112 days, 28 days, 5.6 days or 22.4 hours respectively. No separate conversion to historical calendar years was specified. Natural succession uses environmental time. Building reclamation uses architectural time. Weather, short-lived traces, wildlife and festivals retain world time.

Structural updates occur at whole architectural hours. A prefix table samples one seeded 672-hour year of rainfall, moisture, thaw, sunlight, wind, storms and vegetation, repeating that climatology for longer absences. This bounds cost but approximates later weather and may miss short storms. Component totals retain exposure, vacancy, maintenance hours, damage and repair. The latest 12 interventions or completions per component retain their hour and generation. Repair work accrues over its scheduled hours. Rebuilding increments generation at commencement. Current damage and upkeep coefficients are engineering defaults pending visual review.

## Assignment 9B · Settlement histories

`engine/settlements.mjs` owns four settlements with independent histories: The Fold (Homestead), Fold Shore (Coast), Mill Village (Kingdom and panorama) and The Keep (Tournament). Every 9A structure belongs to exactly one. Population districts map to a settlement for policy. The Grove, Ancient Spring, all water views and the Ocean have no settlement, no maintenance, no events and cannot be given one. Natural aging continues there.

The lifecycle is prosperity → unrest → raid → fall → abandonment → rediscovery → return → restoration → renaissance → prosperity. Rediscovery is new in 9B. Approved target durations at Natural civilization speed: prosperity 30–90 days, unrest 3–10, raid 10–30 minutes, fall 3–14, abandonment 14–45, rediscovery 3–10, return 7–21, restoration 14–45, renaissance 30–90. These are pacing ranges drawn per phase from the seed, not deadlines. A phase becomes eligible to end at its drawn time and then ends only when conditions and a seeded roll allow it.

Health per settlement (population, prosperity, food, trade, stability, maintenance, security, habitation) is updated once per civilization day from shared regional influences (harvest, market, contact, threat) plus seeded local noise. Transitions emerge from that health. Unrest may resolve to prosperity, and a raid may be repelled, so collapse is not inevitable. Returning settlers start a new generation. The chronicle keeps the latest 24 transitions with cause and generation. The state is saved at `clocks.civilization.history`. It is additive under world version 2, so a 9A save gains a history starting at its current civilization time, with the Homestead abandoned and the others prosperous as before. Corrupt history falls back to the backup. A 9A build that ignores the field still loads the save.

Steps end on civilization days or the exact end of a raid, so results do not depend on checkpoint cadence. Each advance runs at most 128 daily steps and resumes on later frames (see 9E: nothing is skipped or restarted).

Transitions reach 9A through the existing interfaces. The world maps each transition's civilization time to the architecture hour then reached, so changes occur in order across clocks. Policy sets occupancy and maintenance resources. A raid applies seeded damage subject to 9A structural limits. Restoration orders repair of components below 85%. Population policy (`policies` in `population.mjs`) now varies by era. The scene exposes `eras` by district, so inhabitants, the grandstand and hearth smoke respect eligibility through their existing paths. Occupied eras now admit every inhabitant. Density, trade and festival flags thin activity. New raid, departure and construction animation and architectural art remain deferred.

Historical Preview (Time & History) runs the real simulation on a copy of the world at 1× for 3 months to 10 years and lists each settlement's transitions and structural soundness. It never saves or alters the world. It costs about 0.7 s at 10 years. An optional checkbox shows a small caption of the current settlement's era while Observe is active. Both are off by default and add no permanent controls.

Limitations. The tuning constants (unrest frequency of about one or two per settlement-year, raid share, repair amounts) are engineering defaults, not owner-reviewed. The Homestead begins abandoned, so rediscovery and return can begin weeks to a few months after a save first loads at Natural speed. Frozen or Generational civilization time slows this. Structure damage and repair use only 9A's existing component artwork, so only the Homestead shows visual aging. The weather sample still repeats yearly. Offline-skipped history beyond ten civilization years is summarized, not replayed.

### Assignment 9C · Visible decline

All decline is derived from the saved settlement history through `lifeOf` and `settlementLife` in `engine/settlements.mjs`, so every view shows the same state and it survives reloads and offline progression. No new saved state was added. `lifeOf` maps the era and the health model to factors from 0 to 1: residents, trade, festivals, attendance, travel, farming, smoke, mill, visitors and reclaim. A strain value starts to rise below stability 0.7, which makes the earliest effects gradual and reversible. The scene exposes the factors by district.

Existing interfaces apply them. Each roster entry fades at its own stable threshold, so a crowd thins one person at a time and returns in the same order. Merchants follow trade. Travelers follow travel. Farmers, farm women, shepherds and gardeners follow farming. Dated events are cancelled for a growing share of days as stability falls. Tournament attendance follows stability and residents. Hearths go cold one by one as the household count falls. Idle mills hold their wheels still. A raid eases residents down over its first quarter. Fall drains population over days through the 9B health model. Abandoned places show only occasional visitors, with more in rediscovery. Chimney smoke stops and maintenance stops. Structural deterioration, raid damage and overgrowth of the Fold's garden and lane come from the existing 9A components. The Great Raid keeps the 9B scheduler and its rare, brief timing, with the raid recorded in the chronicle.

9C held the lifecycle at rediscovery. 9D has since enabled it (see below).

Limitations. Behavior is thinning, not authored departures: families with belongings, guards, closed gates, dropped equipment and fallow fields have no approved art and are listed in the [inventory](art/ARCHITECTURE.md#assignment-9c--missing-decline-artwork). Mills stop in one step. Wildlife reclamation is exposed as `life.reclaim` but not consumed. Residents rise back to full the moment a raid is repelled. Structural resources still change only at era boundaries. The tuning is an engineering default for owner review.

## Assignment 9D · Return, reconstruction and recovery

`lifecycle.resettlement` is now true. Rediscovery brings occasional visitors, and when the harvest and the ruins allow, settlers return. A new generation begins, and the lifecycle continues return → restoration → renaissance → prosperity. It remains conditional: a settlement can fail to return, return and give up ('settlers gave up' sends it back to abandonment), or slip into unrest during restoration or renaissance ('a setback'). The chronicle, generation and every repair record stay.

Three additive fractions are saved on each settlement unit: `occupancy`, `progress` and `upkeep`. Saves from 9B and 9C lack them and default to what those builds showed. The simulation emits a `works` entry when any steps. `reconcile` applies it to the 9A registry:

- **Households.** The occupied buildings are the first `occupancy` share of the settlement's buildings in rebuilding order: shelter first, then roads and crossings, then mills and agricultural works, then civic and ceremonial buildings. A building is occupied only when its essential parts are sound or already under repair, so settlers can camp in a building they are mending. Occupancy falls as population drains, which also vacates buildings gradually.
- **Reconstruction.** `progress` advances through the settlement's component list, ordered by building rank and then essential parts (roof, chimney, doors, windows, masonry, foundation, arches, decks, surfaces, wheels) before secondary and decorative ones. It is capped at a quarter during return and tracks habitation and maintenance in restoration. Components below 0.3 are rebuilt (generation increases). Others are repaired with a repair amount of 100%, 80% or 60% of the deficit by tier, so decorative parts keep some weathering. The 9A component records keep every damage and repair.
- **Permanent ruins.** Some badly ruined civic and productive buildings (about 15% by seeded roll, only below mean condition 0.45) are never rebuilt or reoccupied.
- **Maintenance.** Upkeep is the maintenance level in quarters. It rises and falls with the health model while a building is occupied, instead of changing only at era boundaries. Raid and fall now lower it over days.

`lifeOf` now takes smoke from the lesser of population and occupancy, so hearths relight as buildings are occupied. Mill activity is continuous, and wheels cross-fade between the turning and resting poses, so stopping and restarting is no longer a single step. A repelled raid's residents return over two days. `reclaim` is the loss of habitation multiplied by the empty share of homes, so returning inhabitants reduce it.

Wildlife: panorama land animals (deer, hare, fox) in zones beside the Fold shore, Mill Village and the Keep are hidden for a share of their visits, up to a quarter when the settlement is fully active, by a stable hash. Hidden visits return as residents depart. Nothing is added or removed outright. The Fold's garden and lane overgrowth follows its component condition, so the existing succession clears as the lane and garden are repaired. Other settlements have no vegetation artwork.

Limitations. No construction animation or construction crews were added. The mason, carpenter and blacksmith poses in the ledger have no surveyed routes, and the Kingdom carpenter and field farmer routes respond only through the existing life factors. Restoration, closed-gate and fallow-field art remain in the [inventory](art/ARCHITECTURE.md#assignment-9d--missing-reconstruction-artwork). Occupancy shown in the scene is the settlement's, while a building can wait for repairs. The hearth count therefore only approximates actual household buildings. The 3,650-day restart that 9D had was removed in 9E. The tuning constants (return timing, repair tiers, ruin probability, wildlife share) are engineering defaults for owner review. The Fold is first rediscovered about five weeks after a new save at Natural civilization speed, and is usually fully reoccupied within about 200 days.

## Assignment 9E · Generational continuity

**No restart.** The skip-and-reseed after 3,650 civilization days is gone. `advance` appends each interval as a `[civilization, architecture]` pair to `clocks.civilization.history.pending` (equal ratios merge, at most 64). Each call replays at most `catchUp` (128) settlement steps from the front of that queue, in order, and advances the structure registry only to the architecture time those steps have resolved. A very long absence therefore resolves over later frames, with no day skipped and no instant blanket repair. The result is independent of checkpoint cadence and of how many frames the catch-up takes. Saves from 9B-9D have no queue; a lagging one gets `[[owed,0]]` on load. `recover` expects the structure hour to trail by the queued architecture time.

**Permanent memory.** Each settlement keeps its 24-entry chronicle, plus compact, additive records that load for older saves (`completeHistory`):

- `annals`: the founding and the latest 40 milestones as `[kind,day,generation,detail?]`. Kinds are founding, raid (detail 0 repelled, 1 sacked), collapse (detail 1 after a raid), abandonment, rediscovery, resettlement, generation, reconstruction (ordinal), loss (detail is the building).
- `tally`: lifetime counts (raids, repelled, collapses, abandonments, rediscoveries, resettlements, renaissances, prosperities, losses).
- `ruins`: building keys permanently lost. Saved size stays under a few kilobytes after a century of history. Older milestones beyond the 40 are only in the tally. Saves from 9B-9D rebuild annals and tally from the 24-entry chronicle, so earlier history is unrecoverable for them.

**Structure provenance.** Components gain optional `repairs` and `built` (the generation that built them); buildings gain `remnant`. A remnant is vacated and ignores policy, repair, restore and rebuild, so neither maintenance nor a later prosperity can mend it; `recordLosses` writes it to `ruins`. `provenance(c,b)` returns original, maintained, repaired, rebuilt, abandoned or remnant. `visualState(c,b,generation)` returns `{state,provenance,inherited,permanent}` with state one of `visualStates`: original, weathered, damaged, ruined, rebuilding, restored, inherited. Inherited means built by an earlier generation than the settlement's current one. Nothing renders these yet; 9F can key plates to them.

**Caption.** The optional Observe caption (off by default, Observe only) reads "Name — headline · era — cause". `headline(u)` gives for example "Third Renaissance", "Rebuilt after the Great Raid", "Second generation of settlers", "Founding generation", "Abandoned after the Great Raid". Historical Preview now runs in 60-day slices on a copy and yields between slices, and a new request supersedes the last.

Measured in the cloud container: idle frame 0.3 ms, first call after a 300-year absence about 21 ms, worst resumed frame about 62 ms (a 300-year absence takes about 900 frames to resolve), a 10-year preview about 0.35 s in 60-day slices of at most about 53 ms. Not target-PC evidence.

Limitations. No individual genealogies, politics or economics. Only 41 milestones are individually kept. A far absence continues for many frames, during which scenes show the settlement as of the resolved day, not the present. Constants are engineering defaults for owner review.
