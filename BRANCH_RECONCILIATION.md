# Branch reconciliation audit (stage 1 of consolidation)

Audit only. No branch was merged, deleted or deployed. Base: `origin/main` = `99ea38b` (PR #29, 10G.3E); acrylic overhaul = `claude/confident-tesla-o1jnpb` @ `d567bf5` (14 commits ahead of main, 0 behind, so it fast-forwards onto main).

**Method.** The session clone was shallow, so ancestry was first wrong; I unshallowed and re-ran everything. For each branch: merge-base, ahead/behind, `git cherry` (patch equivalence), file-level tree diff, and `git merge-tree` dry-run conflicts against main and against the overhaul. For the branches with unique work I read the diffs and compared them with what main implements. A throwaway merge of all candidates on top of the overhaul was built and tested, then discarded.

## 1. Inventory and disposition
| Branch | Tip (date) | Purpose | Unique commits vs main | Disposition |
|---|---|---|---|---|
| `claude/confident-tesla-o1jnpb` | d567bf5 (12-21) | 10G.4A–10G.9 acrylic audit, library, Grove repaint, packages | 14, textually clean | **Merge candidate** (see §4 for the publish caveat) |
| `claude/10f5c-continuation` | e80174b (12-20) | 10F.5C landmark correspondence: keep/dive alignment, lights and mills tied to buildings, bridge repair registration, 52 before/after frames, `landmark.test.mjs` | 5 | **Selective integration** (re-validate on acrylic plates) |
| `claude/10g0-architecture-audit` | bf7074e (12-20) | Contains all 5 10F.5C commits plus 10G.0 docs: unified world audit, seasonal consistency investigation, zones design, approved seasonal decisions, 10F.6 seasonal inventory (docs only) | 10 | **Selective integration**: supersedes the 10f5c branches; take it instead of them |
| `claude/10g1a-world-systems-audit` | af12bf3 | External world-systems audit (1 doc) | 1 | **Merge candidate** (docs) |
| `claude/10g1b-artistic-rendering-audit` | 33baa88 | External artistic-rendering and acrylic audit (1 doc) | 1 | **Merge candidate** (docs) |
| `codex/10g2b-acrylic-feasibility` | 40cd259 | Forgotten Homestead treatment study; conclusion: retain the existing painting | 1 | **Merge candidate** (docs/evidence; 14 added files) |
| `claude/checkpoint-policy` | 4482933 | Git checkpoint policy in AGENTS.md, new CLAUDE.md, HANDOFF format | 1 | **Merge candidate, owner decision first** (changes agent governance) |
| `recovery/10f5c` | 0c8494d | WIP preserve of 10F.5C | 3 | **Superseded** (its 3 commits are the first 3 of `10f5c-continuation`, same SHAs) |
| `codex/spectator-motion` | 6e5f2fa (12-17) | Spectator weight shifts in Kingdom/Tournament + mill wheel | 2 | **Superseded** |
| `codex/western-waterwheel` | 2ded560 (12-17) | Restore moving mill wheel | 1 | **Superseded** |
| `claude/bold-brown-k5by4y` | 48241d7 | 10F.4 | 0 | **Integrated** (ancestor of main) |
| `claude/kind-hypatia-o4jj8g` | d7e9f75 | 10F.5B publish | 0 | **Integrated** |
| `claude/dazzling-galileo-6cnckm` | f69deca | 10E wrap-up | 0 | **Integrated** |
| `claude/fervent-sagan-li97v4` | ac218ae | 10D.3 | 0 | **Integrated** |
| `claude/kind-cori-2lgwq8` | a9054c5 | 10B | 0 | **Integrated** |
| `claude/sweet-mccarthy-266ctu` | 9261183 | 9E generational continuity | 0 | **Integrated** |
| `claude/zen-planck-nobukw` | 47be945 | Reconcile after 10C | 0 | **Integrated** |
| `codex/10g3b-homestead-acrylic` | 2d11f1a | 10G.3B Homestead acrylic | 0 | **Integrated** (merged via 621a8c4/8ab9ced) |
| `codex/10g3c-sprite-acrylic-preparation` | 2eba62c | 10G.3C sprite preparation | 0 | **Integrated** (merge 621a8c4) |

No branch is classed **Unfinished** except `recovery/10f5c`, which is a WIP snapshot already contained in a completed branch.

Evidence for the two "Superseded" calls (implementations compared, not just commits): `main:engine/population.mjs:351` says spectator weight-shifting was "recovered from the superseded spectator branch" and has its own test (`population.test.mjs:143`); main's `engine/valley-motion.mjs` already turns the mill wheels (`smallWheel`, `paintedWheel`, `shoreWheel`) with idle and cross-fade handling. The spectator branch also hard-codes pixel boxes on the pre-acrylic Kingdom/Tournament plates, so it would be wrong to restore. Both branches conflict with main in `kingdom.mjs`, `valley-motion.mjs` and `HANDOFF.md`. Not verified: a frame-by-frame visual comparison of the waterwheels.

## 2. Unique work worth preserving
- **10F.5C landmark corrections** (`engine/destinations.mjs`, `historical-art.mjs`, `navigation.mjs`, `sanctuary.mjs`, `valley-motion.mjs`, `landmark.test.mjs`, `landmark_review.py`, `LANDMARKS.md`, 26 before/after frame pairs). Main never received it; main did not touch those engine files after `a4ea8be`. It was left "owner review pending". It still lists open items that need art (keep roofs, village spire, bridge span count, mill identity).
- **10G.0 documents**: unified world audit, seasonal consistency (with probes), zones design, approved seasonal decisions folded into 10G.A–H, 10F.6 seasonal art inventory, backlog VIS-003/004. These contain owner-approved seasonal decisions that are currently missing from main and are relevant to the Grove winter limit I documented in 10G.9.
- 10G.1A, 10G.1B, 10G.2B audit documents and evidence.
- Checkpoint policy (pending owner decision).

Nothing in the Integrated or Superseded branches needs rescuing. Do not restore older artwork or the spectator/waterwheel code from them.

## 3. Conflicts and regression risks (from the trial merge)
Trial: overhaul + `10g0` + `10g1a` + `10g1b` + `10g2b` + `checkpoint-policy`.
- Textual conflicts: only `DECISIONS.md` (both append at the end; keep both sections) and `sw.js`.
- **`index.html` and `sw.js` are committed build outputs.** They must never be merged textually. The trial merge produced an `index.html` that differs from a fresh `python3 engine/build.py` of the same tree. Regenerate both together after merging (README procedure).
- **Main's published build is stale against its own source.** A deterministic rebuild of `origin/main` differs from its committed `index.html` (37.4 MB vs 38.1 MB). The last publish was `8ab9ced`; `art/acrylic/*` and `engine/artwork.mjs` changed after it (10G.3E). Nothing in the overhaul, including the Grove repaint, is in the published bundle either. I did not diagnose the exact byte differences beyond this.
- After merging the 10F.5C engine changes on the overhaul, two repository gates fail as expected and need follow-up: 10G.4A "registry.json equals a fresh discovery" (annotated modules changed; regenerate with `node reference/10G.4A/discover.mjs` and re-verify annotation needles) and 10G.4B "every changed production file is in an allowlist stage" (add a stage listing the 10F.5C files). 10G.8 (68) and 10G.9 (48) still pass; `landmark.test.mjs` 7/7 passes.
- Semantic risk, unproven either way: the 10F.5C corrections were measured on the pre-acrylic plates. The acrylic plates were registered to the same geometry, so they should hold, but this needs a re-render of the 26 frame pairs (`landmark_review.py`, needs Chromium).
- Tests on the merged trial (`engine/*.test.mjs`, 336): 333 pass, 3 fail. Two are the known pre-existing failures (clock pacing, memory). The third was not pinned: the known persistence startup-cost test passed when run alone, so it looks timing-sensitive under load. Full-suite parity with the earlier sweep (53 files, 307 passing, 9 pre-existing failing files, none introduced) was not re-run on the merged tree.
- Protected areas: no branch other than the overhaul touches acrylic plates, Grove geometry, civilization, weather/season, wildlife or save code. 10F.5C touches navigation and Sanctuary transitions and valley lights; it adds no save fields (derived each frame per its decisions), so no migration is expected, but saved-state compatibility was not tested here.

## 4. Proposed integration sequence (single release candidate `release/10g-consolidation`)
1. Fast-forward the overhaul onto main (clean, 0 behind). Do not rebuild `index.html` yet.
2. Merge `claude/10g0-architecture-audit` (it carries 10F.5C). Resolve `DECISIONS.md` by keeping both; do not take either `sw.js`/`index.html`.
3. Merge `10g1a`, `10g1b`, `10g2b` (docs/evidence only; no conflicts).
4. Merge `checkpoint-policy` only after the owner approves the policy (this is the only governance change).
5. Add the allowlist stage for the 10F.5C files, regenerate the 4A registry, rerun all `reference/*/check.py`.
6. Rebuild once (`python3 engine/build.py .`), commit `index.html` and `sw.js` together, verify digest and base paths.
7. Re-render the 26 landmark frame pairs and the Grove nine conditions on the final build; check startup, navigation and Restore Prosperity.
8. Owner visual acceptance of the consolidated build, then publish from main.

## 5. Validation required before publication
Full `node --test` sweep at the release candidate against the recorded baseline (307 passing; pre-existing: owl 2, bird 1, doe 1, fox 4, clock 1, memory 1, persistence 1, plus timeouts in `intelligence` and `settlements`); `engine/*_test.py` browser tests (not run in 10G.9); all `reference/10G.*/check.py`; Node 24 rerun noted as open by 10F.5C; offline worker digest matches `index.html`; save/migration check on a legacy save; owner acceptance of 10F.5C and the Grove repaint.

## 6. Archival and deletion after publication (nothing done now)
Eligible once the release candidate is on main and verified: all nine **Integrated** branches, the three **Superseded** branches (`recovery/10f5c`, `codex/spectator-motion`, `codex/western-waterwheel`), and `10f5c-continuation` plus the three doc branches once their commits are on main. Suggest tagging each tip (`archive/<name>`) before deleting so nothing is unrecoverable. Keep `claude/confident-tesla-o1jnpb` until the owner accepts the consolidated build.

## 7. Decisions needed from the owner (single approval)
Approve the sequence in §4, including: (a) taking 10F.5C via the 10G.0 branch; (b) adopting or declining the checkpoint policy; (c) permission to merge to main, rebuild the root build and publish; (d) permission to tag and then delete the branches in §6.


---
# Update after execution (10G.10)

Approval for the plan was given; integration and validation were executed on `claude/confident-tesla-o1jnpb`. **Not published:** this session cannot update `main`, push tags or delete remote branches (the proxy refuses remote tags, ref writes and API writes), so those steps are in `reference/10G.10/CODEX_HANDOFF.md`. Release-readiness report: `RELEASE_READINESS_10G10.md`.

## Final dispositions
| Branch | Final state | Action after publication |
|---|---|---|
| `claude/10g0-architecture-audit`, `claude/10f5c-continuation`, `recovery/10f5c` | **Integrated** into the release candidate (ancestors of HEAD, merged; verified by `git merge-base --is-ancestor`) | tag `archive/<name>`, then delete |
| `claude/10g1a-world-systems-audit`, `claude/10g1b-artistic-rendering-audit`, `codex/10g2b-acrylic-feasibility` | **Integrated** | tag, delete |
| `claude/bold-brown-k5by4y`, `claude/kind-hypatia-o4jj8g`, `claude/dazzling-galileo-6cnckm`, `claude/fervent-sagan-li97v4`, `claude/kind-cori-2lgwq8`, `claude/sweet-mccarthy-266ctu`, `claude/zen-planck-nobukw`, `codex/10g3b-homestead-acrylic`, `codex/10g3c-sprite-acrylic-preparation` | **Integrated** (ancestors of main) | tag, delete |
| `codex/spectator-motion` (2 unique commits), `codex/western-waterwheel` (1) | **Superseded**, not restored; their commits exist only here | **tag `archive/<name>` first** to keep the history recoverable, then delete |
| `claude/checkpoint-policy` | **Retained**: governance policy deferred for separate owner review | keep |
| `claude/confident-tesla-o1jnpb` | **Retained**: active acrylic development branch and release candidate | keep until the artwork overhaul is complete |

Resolved from the audit: the unexplained third engine-test failure is `engine/persistence.test.mjs` "startup costs stay small..." (timing-sensitive, also failing at `23c25e5`). Integration changes beyond the plan: 10F.5C annotations in the 4A spec were updated to the corrected anchors, lit-window records, tournament hearth and dive entry; the allowlist gained stage `10G.10` and owner-records for the merged documents.

---
# Closure of 10G.10 (publication)

**Published and accepted.** `main` = `7af6ec673f59831381032997fc49fb6449b06de2` (fast-forward, no force). GitHub Pages deployment for that commit reported `success`; the live `index.html` and `sw.js` are byte-identical to the validated bundle (SHA-256 `03d0d6107c7ba05b6b09c79a975e691d22a6f38b1d8f5249ea3dbb1293cb1c0c`); the updated Ancient Grove, scene navigation, offline startup and world-seed persistence were confirmed on the live site. Owner acceptance of the published release: recorded in the owner message accepting 10G.10. The extended `intelligence` and `settlements` runs produced no result; both remain **unresolved timeouts** (not passes).

**Archival: pending (deferred repository maintenance).** Remote tag pushes return HTTP 403 from this session's proxy, so no release or archive tag exists on the remote and **no branch was deleted**. Local-only tags `release/previous-stable-99ea38b`, `release/pre-consolidation-886f029` and `release/10g-consolidation` exist in the session container and will be lost with it. All three target commits remain on origin as ordinary history. To finish, run the "tag" and "archive, then delete" steps of `reference/10G.10/CODEX_HANDOFF.md` from an environment that can push tags; verify each remote tag before deleting its branch, and skip any branch whose tip has changed since the audit. Retain `main`, `claude/confident-tesla-o1jnpb`, `claude/checkpoint-policy`. Until then all 20 non-main branches stay as they are.

---
# Closure after 10G.17 publication

`main` fast-forwarded from `67b7164` to the dev branch tip (bug-remediation round 1 and the post-10G performance review: tests and documents only; `index.html` and `sw.js` unchanged and byte-identical to the live site).

**Safe to delete, NOT deleted** (the proxy refuses remote branch deletion; 0 commits missing from `main`, verified with `git rev-list origin/main..origin/<branch>` = 0, so deleting loses nothing). Needs someone with direct GitHub access (`git push origin --delete <branch>`, or the Branches page): `10f5c-continuation`, `10g0-architecture-audit`, `10g1a-world-systems-audit`, `10g1b-artistic-rendering-audit`, `bold-brown-k5by4y`, `dazzling-galileo-6cnckm`, `fervent-sagan-li97v4`, `kind-cori-2lgwq8`, `kind-hypatia-o4jj8g`, `sweet-mccarthy-266ctu`, `zen-planck-nobukw` (all `claude/`), `codex/10g2b-acrylic-feasibility`, `codex/10g3b-homestead-acrylic`, `codex/10g3c-sprite-acrylic-preparation`, `recovery/10f5c`. No archive tags are needed for these, since every commit is in `main`.

**Retained:** `claude/checkpoint-policy` (governance decision still with the owner); `codex/spectator-motion` (2 commits) and `codex/western-waterwheel` (1 commit), superseded but not deleted because their commits exist nowhere else and no tag could be made; `claude/confident-tesla-o1jnpb` (active branch). Say the word and these two can be deleted, or preserved as tags by someone with tag access first.
