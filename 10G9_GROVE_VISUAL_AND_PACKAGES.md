# 10G.9 — Grove visual integration, regression record, production packages

Status: engineering complete for this pass; **owner acceptance not recorded; not merged, not deployed.** Base: checkpoint `2bd4c3a` (10G.8). Previous pre-acrylic checkpoint: `23c25e5`.

## 1. Grove visual integration (no new artwork generated)
| Item | Change |
|---|---|
| Mismatched botany | `art/grove/botany_impasto.png` (1254×1881) built by `prepare_botany.py` from existing approved impasto sprites; hashes and pivots in `botany_impasto.sources.json`. Engine reads pivots/leaf cuts from the atlas (`renderer.mjs`, `ground.mjs`). |
| Redundant vegetation | Removed: the `fern` plant, all ground ferns/sprays and bank sprays the painting already shows; blades cut to three. Sprays re-sited onto branches and the canopy edge. |
| Flat leaves | `makeLeaf` silhouettes removed; floating and falling leaves are textured oak leaves cut from `autumn-branch-sparse`. |
| Mist and shafts | `atmosphere.mjs airSites[3]` rays, ground shades and the `localAir` light pool re-sited; `groundSites[3]` moved off the trunk and water; light spots re-sited. |
| Crowns | 12 added; Grove now 31 crowns + 2 shrubs (`canopy.mjs`). |
| Seasons | Sprays tinted by `oak` state (gold baseline .32 so summer matches the painted leaves; orange in autumn; faded by `bare`). Mean abs diff vs day: spring 1.42, summer 1.94, autumn 4.08, winter 4.02, snow 4.24 (baseline 3.8/3.8 autumn/winter). |
| `hollow` registration | `register.sh` now exports the plate directly (`direct hollow`); output byte-identical to the shipped webp. |
| Annotations/correspondence | `10G.4A` spec/registry/check (hollow drift guard re-enabled; 255 items checked against source) and `10G.4B` grove REGIONS/README/correspondence regenerated. |

Limits (flagged, not hidden): the painted canopy is static, so winter is differentiated but never bare without seasonal plates; the 10G.4B library has no impasto fern, so `fern-green-small` stands in; `art/grove/review.py` was updated but not run; `register_plate.py hollow` can no longer find a table row (the 4A check does not call it); Grove reference jpgs inside the Session 2 package pre-date the repaint where they were copied from earlier folders.

Visuals: `reference/10G.9/renders/` (nine conditions, final code), `comparisons/grove_conditions_10G9.jpg`, `grove_seasons_final.jpg`. `grove_sprites_before_after.jpg` and `grove_seasons_before_after.jpg` were made before the final spray-tint tweak and are slightly cooler than the final build.

## 2. Regression comparison
Every `*.test.mjs` (53 files) run with a 150 s cap at `23c25e5` and at this tree: **307 passing in each, identical failures.** Record: `reference/10G.9/regressions.json`.

Confirmed pre-existing (fail at `23c25e5` too): owl (2), bird visit (1), doe family (1), fox visit (4), clock (1), memory (1), persistence (1) — 11 tests — plus timeouts in `engine/intelligence.test.mjs` and `engine/settlements.test.mjs`. **Introduced regressions: none found.** The `2bd4c3a` sweep was not finished in time and is not used. Not run: the `engine/*_test.py` browser tests. Unrelated bug remediation stays deferred (10G5_DEFERRED_BUGS.md).

## 3. Packages (`reference/10G.9/*.zip`)
| Package | Size |
|---|---|
| Session 2 Untamed Coast (+ approved Grove continuity, oak sheets) | 38.8 MB |
| Session 3 Sunken Sanctuary | 22.8 MB |
| Session 4 Tournament Grounds | 16.3 MB |
| Session 5 Homestead Seasons | 9.7 MB |
| Session 6 Animated Water (7 strips, sequences, Grove pool reference) | 8.7 MB |
| Session 1c Pond Approach revision | 16.2 MB |

Each has README, prompt (<330 words), manifest with hashes and return-integration notes; masters are the shipped plates. Repo growth ≈ 96 MB of zips (the unpacked `session*/` folders are git-ignored).

## 4. Ancient Spring and pond approach
No production plate was replaced (verified unchanged since `23c25e5`). The new Spring mock is an artistic candidate only; its cascade geometry differs and needs a separate owner decision. The pond revision package asks for a restyle-in-place of the original composition and includes an edge-map lock plus `candidate_check.py`, which rejects recomposed, shifted or wrongly sized images (synthetic tests: same/restyle pass; shift, mirror, size fail). The cause of the earlier deviation is **probable, not proven** (the Session 1b brief described the Grove); the candidate image itself was not available. Open question: keep or remove the painted fish school.

## 5. Checks run
`reference/10G.9/check.py` 48; 10G.4A 177; 10G.4B 39; 10G.4B.1; 10G.6 27; 10G.7 97; 10G.8 68; 10G.3C — all passed before commit (final re-run recorded in the commit).
