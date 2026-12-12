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
