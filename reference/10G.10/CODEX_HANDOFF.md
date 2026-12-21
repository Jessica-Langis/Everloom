# Codex handoff — publish the consolidated release and clean up branches

Preconditions: owner has visually accepted `RELEASE_READINESS_10G10.md`. This session could not push tags, update `main` or delete remote branches (proxy refusal), so none of this was attempted.

```bash
git fetch --all --tags --prune
RELEASE=$(git rev-parse origin/claude/confident-tesla-o1jnpb)   # the validated commit: tip carrying RELEASE_READINESS_10G10.md
git checkout --detach "$RELEASE"
python3 reference/10G.10/check.py          # expects 33 passed
sha256sum index.html                        # must equal the digest in sw.js and in RELEASE_READINESS_10G10.md
```

```bash
# checkpoints of the previous stable release and the new one
git tag -a release/previous-stable-99ea38b 99ea38b -m "Previously published main (10G.3E)"
git tag -a release/10g-consolidation "$RELEASE" -m "Consolidated acrylic release candidate"
git push origin release/previous-stable-99ea38b release/10g-consolidation
```

```bash
# main is an ancestor of the release, so this is a fast-forward (no force)
git merge-base --is-ancestor origin/main "$RELEASE" && git push origin "$RELEASE":refs/heads/main
```

Verify the deployment (GitHub Pages serves from `main` root):
```bash
curl -s https://jessica-langis.github.io/Everloom/sw.js | head -1          # digest must match
curl -s https://jessica-langis.github.io/Everloom/ | sha256sum              # must equal the digest
```

Archive, then delete (only after the verification above). Superseded branches keep unique commits, so tag them first:
```bash
BRANCHES="claude/10g0-architecture-audit claude/10f5c-continuation recovery/10f5c claude/10g1a-world-systems-audit claude/10g1b-artistic-rendering-audit codex/10g2b-acrylic-feasibility claude/bold-brown-k5by4y claude/kind-hypatia-o4jj8g claude/dazzling-galileo-6cnckm claude/fervent-sagan-li97v4 claude/kind-cori-2lgwq8 claude/sweet-mccarthy-266ctu claude/zen-planck-nobukw codex/10g3b-homestead-acrylic codex/10g3c-sprite-acrylic-preparation codex/spectator-motion codex/western-waterwheel"
for b in $BRANCHES; do git tag "archive/${b//\//-}" "origin/$b"; done
git push origin --tags
for b in $BRANCHES; do git push origin --delete "$b"; done
```
Keep: `main`, `claude/confident-tesla-o1jnpb` (active acrylic branch), `claude/checkpoint-policy` (governance deferred).
