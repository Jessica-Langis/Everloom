# Build plan

Each gate must be passed before dependent production begins. Phase 3 is approved at `c98c2ce`. Phase 4 has a working [browser slice](engine/README.md). See DECISIONS.md for the Phase 2 evidence accepted by the owner. Project-wide requirements do not imply every feature ships in the first release.

| Phase | Work | Exit condition |
|---|---|---|
| 0 Blueprint | Preserve decisions, scope, architecture and guardrails | Owner accepts documentation |
| 1 Geographic composition | Rough layout alternatives, anchors, waterways, habitats, expansion edges, parent-child alignment | Owner selects and locks layout |
| 2 Technical/artistic spike | Small Forgotten Homestead sample; compare rendering/animation methods, stable textures, occlusion, shadows, water/foliage, depth transition, save | Owner accepted cloud evidence for this gate. Target PC verification remains at release. |
| 3 Artistic approval | Representative master textile, regional and intimate artwork; palette/material/scale library; animation reference | Owner approval, baseline versions recorded |
| 4 Core engine | Modular asset loader, renderer, geography, simulation clocks, persistence, director, offline shell, tests | Vertical slice runs, saves, recovers, updates safely |
| 5 Master and regional artwork | Complete master artifact and Untamed Coast, protected anchors and independent layers | Stationary and moving art approved, no placeholders |
| 6 Homestead depth | First richly realized nested view, reclamation states and wildlife; integrate regional story evidence | Continuity and persistent evolution demonstrated |
| 7 Release integration | Refine lighting, weather, seasons, audio, manual controls and autonomous behavior within budgets | All release gates pass |
| 8 GitHub deployment | Static build, Actions, Pages, offline verification, update/migration checks | Owner runs deployed build on PC, accepts release |

## Prototype scope
Small representative crop, not final geography or production asset library. One painted moving animal with natural gait and occlusion; grass/foliage and water; grounded colored shadows; master woven material to regional painted transition; two aligned viewing depths; a few modular homestead decay/growth states; lighting/weather response; save/reload. Compare painted frames vs textured rig/mesh deformation for animal motion; choose per subject based on fidelity and cost. A static painting fallback is acceptable during engineering recovery, not as proof of living art. Do not mass-generate art until method passes owner and technical review.

## Initial release scope proposal
- Complete master overview and regional Untamed Coast painting; first rich Homestead nested view. Other anchors present and coherent at regional level, not promised full nested views.
- Representative herds, birds, small wildlife, sparse human evidence, surface marine/sky activity appropriate to geography; exact roster after composition. Natural movement and cross-scale continuity.
- Demonstrable weather/lighting, seasonal and environmental variation, homestead reclamation, nesting/forest/crossing story evidence where feasible. Full ecological depth is progressive; unsupported permanent changes are deferred rather than faked.
- Independent local world history, offline advancement, director, manual exploration, sound settings, border presentation, reliable deployment. No account or backend.

## Working procedure
Separate commits for isolated changes; document decisions and migration impact; test before merge; preview changes before owner approval; never silently change locked composition. Preserve sources and versioned runtime assets. CI success does not substitute for visual approval or PC testing.

## Revised roadmap (Vision 2.0)

Supersedes the old Assignment 10F/10G ordering. Proposed by 10G.0; owner approved the sequence in the 10G assignment text. Gate evidence is in [10G_AUDIT.md](10G_AUDIT.md). Nothing below is complete unless marked.

| Phase | Increment | Scope |
|---|---|---|
| I World unification | 10G.0 | Vision alignment and architectural audit (documentation done; owner review open) |
| | 10G.1 | Centralized civilization timeline and save continuity (includes HIST-001 era prerequisite, continuity test) |
| | 10G.2 | Unified world clock (4×, one speed, 28-day season question) and historical pacing |
| | 10G.3 | Historical event scheduling and Director coordination (includes `core.test.mjs` Sanctuary triage, decline without war) |
| | 10G.4 | Homestead synchronization, restoration, window lighting and smoke (HIST-001) |
| | 10G.5 | Interface simplification (borders, public controls, chronicle/preview to developer only) |
| II Visual completion | 10F.1 scale/perspective (done) · 10F.2 civilization lifecycle and purposeful activity (done) · 10F.3 era differentiation (done) · **10F.3B environmental immersion and cinematography (done) · 10F.4 performance and reliability (done, pending owner acceptance)** · **10F.5A Human Scale and Perspective Correction (corrected pending owner visual acceptance)** · **10F.5A.1 Restore Prosperity (implemented)** · 10F.5 consolidated artwork integration, visual corrections and owner acceptance | Owner roadmap of 10F.3B supersedes the earlier 10F.2-10F.8 labels in this table and in BACKLOG mappings |
| III Natural disasters and deeper historical variation | Phase 11: 11A natural disasters · 11B disaster-driven decline and recovery · 11C community events · 11D agricultural and seasonal productivity · 11E generational architecture · 11F historical variation | |
| IV Territorial expansion | Phase 12 territorial expansion; interregional trade, additional civilizations and distinct cultural identities follow it | |

Dependencies: 10G.1 → 10G.2 → 10G.3 → 10G.4 → 10G.5; Phase II after Phase I; 11A–B after 10G.3. Backlog mapping: [BACKLOG.md](BACKLOG.md#vision-20-backlog-mapping).

## 10F.5B • The Living Homestead (engineering complete; owner visual acceptance pending)
Registered cottage cut-outs in four views, per-component wear layers bound to `fold.cottage` and `fold.garden` condition, repair art and crews bound to `c.work`, household life, hearth recalibration. Stopped here.

## 10F.5B.1 · Visual immersion and spatial continuity

Localized rendering corrections implemented on the 10F.5B base. [Visual checks](reference/10F.5B.1/) await owner review. The master remains geographic authority. Kingdom reconciliation needs a separate art study. This assignment stops here.

## 10F.5C · One Continuous World (engineering corrections complete; owner visual acceptance pending)

Landmark registry and annotated atlas ([LANDMARKS.md](LANDMARKS.md)), runtime corrections (keep registration during East→Kingdom→Tournament, window/lamp/hearth/smoke ownership by structural ID, Sanctuary dive aimed offshore, Valley crossing and mill contacts) and 52 matched before/after frames ([reference/10F.5C/frames](reference/10F.5C/frames/)). No artwork was regenerated. Remaining silhouette conflicts need the art in [MISSING_ART.md](MISSING_ART.md). Stops here; not merged or deployed.

## 10G.0 · Unified World Architecture Audit (documentation only)

See [10G0_UNIFIED_WORLD_AUDIT.md](10G0_UNIFIED_WORLD_AUDIT.md). Findings and proposed assignments 10G.A–H await owner decision; nothing implemented.

## 10G.0 · Seasonal decisions folded into 10G.A–H (documentation only)

The owner accepted the [seasonal investigation](10G0_SEASONAL_CONSISTENCY.md): R1, R2, R3, R4 and R7 are approved, R5 is approved as geographic environmental ownership and R6 is deferred. They are scheduled inside the existing roadmap, [section 6](10G0_UNIFIED_WORLD_AUDIT.md#6-implementation-roadmap-10ga-h-revised-after-owner-acceptance-of-the-seasonal-audit): R7 in 10G.G, R4 in 10G.B, R3, R1 and R2 in 10G.A, R5 as step E.1 of 10G.E. Order: G, B, A, E.1, then C, D, E.2, F; H in parallel. Nothing is implemented.

## 10F.6 · Artistic development track

Textured acrylic and selective impasto direction (owner approval pending) and seasonal artwork. [Seasonal artwork inventory and layer specification](10F6_SEASONAL_ART.md): documentation only, no production art before approval of the direction and a representative technique sample. The earlier backlog entry for underwater immersion remains under 10F.6.
