# 10G.11 — Session 1C Pond Approach review

**Verdict: not integrated. Gate FAIL, but a large improvement; five targeted painting edits remain; and the original file is needed.** Production `art/journeys/pondApproach.webp` is unchanged. Owner approval not recorded.

**Source caveat.** The painting reached this session only as the image pasted into the chat: a 1673×940 lossy WebP re-encode (`session1c_review/pond_1C_pasted_copy_1673x940_NOT_THE_ORIGINAL.webp`, kept unmodified), not the original upload (nothing new is in the uploads folder). For the gate I resized it to 1672×941 in memory. It is fine for a composition review, but **it cannot be the integration source**: please attach the original PNG/ZIP.

## Gate (`reference/10G.9/candidate_check.py`)
Layout correlation **0.161** (rejected 1B candidate: 0.061), 0 of 91 tiles confident, within-4 px 0%. Verdict FAIL against the proposed thresholds (≥ .90 / ≥ .70 / ≥ .85 / ≥ .60). Caveat I cannot rule out: the estimator compares edge maps, and thick impasto strokes add many edges that the smoother master does not have, so a faithful impasto restyle may score lower than a colour/blur restyle (the only positive controls so far are those). I did not recalibrate the gate; the landmark review below is the judgement.

## Landmark review (`pond_1C_landmark_and_watermark_overlay.jpg`: master and candidate with the 21 boxes and the 7 engine water marks)
| Item | Master | 1C candidate | Class |
|---|---|---|---|
| Shoreline / waterline | far shore ≈ y 300 | ≈ y 295 | **OK** (protected item satisfied) |
| Oak | trunk and roots in 0–480 × 0–460, limb along the top | trunk narrower, roots end at the shore, canopy across the top | **OK** (brushwork, not geography) |
| Waterfall | three steps, foot at about y 300, x 1130–1530 | x ≈ 1150–1520, foot at about y 300 | **OK**, except the top step starts near y 150 instead of 60 (edit 5) |
| Pink flowering tree | beside the fall, 1170–1330 × 75–195 | present, about 1.5× larger and about 100 px left | **genuine, minor**: edit 1 |
| Mossy lip boulders | one centre boulder and a right group | a continuous row along the whole far shore (x 420–1140) | **genuine**: edit 2 |
| Left lupins | small, 0–130 × 315–440 | large, climbing to y ≈ 700 | **genuine, minor**: edit 3 |
| Left lily group | 470–770 × 395–470 | ≈ 80 px left, ≈ 30 px lower | **correctable**: edit 4 (not engine-critical) |
| Right lily group | 1360–1672 × 370–560 | in place | OK |
| Fish school | 1100–1300 × 600–690 | ≈ 1070–1340 × 590–665 | **OK**; fish lanes sit inside the water |
| Submerged boulders A–E | five, set positions | five-ish, similar areas, somewhat larger and shifted | acceptable; not an engine item |
| Engine water marks (7, u800) | in the water | all seven lie in water; the two fall-foot marks fall on the candidate's fall foot; the fish-row mark sits on the fish | **OK, no re-registration needed** |

**Dive transition:** the pond plate is only crossed during the Grove descent (`underwater.mjs` surfacePassage, panned up; dive entry [580,306] is in the Grove, not on this plate). Nothing on the candidate moves a transition coordinate. **Correctable engine alignment:** none required. **Genuine geographic differences:** edits 1, 2, 3 (pink tree scale/position, the shoreline boulder wall, lupins) and, to a lesser degree, 5.

## Recommendation (owner choice, one question)
Either (a) send `PROMPT_pond_approach_v4_targeted.txt` (246 words, five edits, everything else frozen) for a final pass, or (b) accept the painting with only the pink tree, boulder row and lupins deviations as a deliberate loosening, since the plate is crossed briefly in a pan. I recommend (a) because the protected requirements (shoreline, waterline, lilies as in the master) are nearly met and the remaining edits are small.

## When the original arrives (not done)
Run the gate on the original, confirm the visual overlay, encode to `art/journeys/pondApproach.webp` through the existing journeys preparation (`art/journeys/prepare.py`, same 1672×941 size so decoded memory is unchanged: ≈ 6.3 MB RGBA, current file 770 KB), rebuild `index.html` and `sw.js` together, add a production-allowlist stage and re-run the reference checks, then request owner approval before publishing. Archive the current master in `reference/` for rollback.
