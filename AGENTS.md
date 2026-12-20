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

## Git checkpoint policy (all agents, Claude and Codex)

Applies to source, artwork, documentation, tests and review artifacts. Documentation only: no hooks, services or dependencies.

1. Before each assignment, create a dedicated branch (`claude/<topic>` or `codex/<topic>`) and push it to GitHub immediately.
2. Commit and push a checkpoint after each meaningful milestone, and at least every 15 minutes on lengthy work when practical. Do not wait for testing or visual validation to finish.
3. Prefix unfinished checkpoints `WIP:` in the commit message. Remove the prefix only when the work is complete.
4. Keep `HANDOFF.md` current in a `## <assignment> (status)` section: assignment, branch, latest commit, completed work, remaining work, validation status. Update it with each push.
5. After every push, verify the remote has it (`git ls-remote origin <branch>` matches `git rev-parse HEAD`).
6. Unfinished work stays off `main` and out of production deployments. Merge and publish only validated, complete work, and only when the assignment or owner authorizes it.
7. To resume another agent's assignment, fetch all remotes, then read its branch, commits and HANDOFF section before changing anything. Continue on its branch or a branch from it.
8. Never discard, rewrite or overwrite another agent's unfinished work without explicit owner approval. If it cannot be found remotely, report that rather than reconstructing it.
