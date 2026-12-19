# Everloom

*An ever-evolving world woven into a timeless work of art.*

Everloom is a living historical tapestry in development. Open the standalone [index.html](index.html) after downloading it, or serve the repository root over HTTPS for offline support.

For GitHub Pages, use the main branch and / (root). After changing the engine or its assets, run `python3 engine/build.py .` with FFmpeg installed and commit `index.html` and `sw.js` together. The worker verifies the exact HTML bytes, so keep `.nojekyll` in place.
See the [artwork library guide](art/LIBRARY.md) for production dependencies and verified export of original sources.


See the [living environment notes](engine/ENVIRONMENT.md) for shared weather, seasonal growth, ecological history and the four-view review.

See [Night World validation](engine/NIGHT.md) for the four-hour lighting review and [HANDOFF](HANDOFF.md) for the latest engineering checkpoint.

For the current local test build, read the [85-inch TV instructions and diagnostic controls](engine/TV.md).

## Read in order
- [VISION](VISION.md): approved product constitution.
- [WORLD_DESIGN](WORLD_DESIGN.md): founding territory and geography.
- [ART_DIRECTION](ART_DIRECTION.md): permanent artistic standards.
- [ARCHITECTURE](ARCHITECTURE.md): approved constraints and provisional engineering design.
- [DIRECTOR](DIRECTOR.md): autonomous observation and manual exploration.
- [BUILD_PLAN](BUILD_PLAN.md): gated implementation plan.
- [ACCEPTANCE](ACCEPTANCE.md): tests and release criteria.
- [BACKLOG](BACKLOG.md): deferred scope.
- [DECISIONS](DECISIONS.md): traceability of 93 questionnaire selections and subsequent clarifications.
- [AGENTS](AGENTS.md): implementation guardrails.

## Current phase

The owner approved [The Sheltered Fold with selected coastal additions](GEOGRAPHY.md). Both original proposals remain available there. The owner also approved the [Coastal Breeze prototype](study/README.md) at `dfd772a`. The owner accepted the cloud evidence for progression. The [three-level visual foundation](gallery/README.md) is approved at `c98c2ce`. [Phase 4 · Core engine](engine/README.md) now has a working browser slice.

See [Living Kingdom](ARCHITECTURE.md#living-kingdom--assignment-8) and the [human artwork ledger](art/people/README.md) for population rules, fair timing, source checksums and extraction. Run `node --test engine/population.test.mjs` for the targeted population checks.

See [Assignment 9B settlement histories](ARCHITECTURE.md#assignment-9b--settlement-histories), [Assignment 9A structural history](ARCHITECTURE.md#assignment-9a--structural-history-and-9b-contract) and the [architectural artwork inventory](art/ARCHITECTURE.md).
