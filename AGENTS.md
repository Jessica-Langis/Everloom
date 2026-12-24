# Agent instructions — Everloom

Read README, VISION, WORLD_DESIGN, ART_DIRECTION, ARCHITECTURE, DIRECTOR, BUILD_PLAN, ACCEPTANCE and DECISIONS before work. The owner delegated engineering choices, not changes to approved creative requirements.

1. Respect priority order: reliability, beauty, captivating moments, lasting discovery. Never add features at the expense of core standards.
2. Work only within current approved phase. No production asset generation before geographic and representative technique approval. Do not overwrite Elsewhere.
3. Treat approved compositions, geographic IDs, artwork and save history as protected. Diagnose root cause first. Isolate corrections; no unrelated redraws, global style changes or silent asset replacement. Preserve source and rollback path.
4. Separate simulation, geography, artwork, renderer, director and persistence. Maintain stable contracts and migrations. No backend or external runtime dependencies without owner decision.
5. Favor simple, tested, bounded implementation. Profile before optimizing; no speculative complexity or all-world per-frame simulation. Never fake success, tests or art quality.
6. Record engineering assumptions and decisions, distinguish approved requirements from proposals, identify blockers. Report changed files, tests actually run/results, unresolved issues and acceptance status. Do not mark gates complete without evidence and necessary owner approval.
7. Keep source assets/provenance and reproducible optimized output. Do not commit secrets, personal saves or unlicensed artwork. Pin dependencies and verify compatibility.
8. GitHub Pages deployment is static; keep base paths, cache scope and save compatibility correct. Never deploy a breaking migration without tested recovery.
9. Ask owner only about consequential experience changes or approval gates, not routine implementation choices. If an approved requirement conflicts with another, document options and request targeted decision rather than silently choosing.

If these documents conflict, DECISIONS records explicit owner selections; VISION establishes priority. Later explicit owner decisions supersede earlier ones. Proposed engineering approaches must be validated. No invented approvals.

## Git checkpoint policy (all agents)

Explicit owner and session instructions override this section, including which branch to use.

1. Work on a pushed branch: the one the owner or session names, otherwise `claude/<topic>` or `codex/<topic>`.
2. Commit and push after each validated workstream, and during long work. Prefix unfinished checkpoints `WIP:`.
3. Keep a `HANDOFF.md` section per assignment: branch, completed, remaining, validation done and not done.
4. After pushing, check the remote has the commit.
5. Only validated work reaches `main` or deployment, and only when the owner or assignment authorizes it.
6. To resume another agent's work, fetch first and read its commits and HANDOFF section.
7. Never discard or rewrite another agent's unfinished work without owner approval.
