# 10G.11 — Session 1B candidate validation (Pond Approach and Ancient Spring)

**Result: neither candidate is integrable as supplied. Nothing was integrated or published; the production plates are unchanged.** The two original files are preserved byte-for-byte in `reference/10G.11/candidates/` (`SHA256SUMS`). Owner approval not recorded.

The two files are `Everloom_Pond_Approach_Candidate.png` (1672×941) and `Everloom_Ancient_Spring_Mock.png` (1672×941). Gate: `reference/10G.9/candidate_check.py` (edge-map phase correlation per 128 px tile; thresholds layout ≥ .90, confident ≥ .70, within 4 px ≥ .85, within 2 px ≥ .60).

## Pond Approach — FAIL (genuine recomposition, not a re-registration problem)
Gate: layout correlation **0.061**, 0 of 91 tiles confident. Visual comparison with the 21 landmark boxes: `pond_landmark_overlay.jpg`, `pond_side_by_side.jpg`.
| Landmark (master) | Candidate | Kind |
|---|---|---|
| Oak trunk and roots, box 0–480 × 0–460 | trunk and root mass fill the left third full-height (to y ≈ 940); limb sweeps across the top | geographic: scale and position |
| Far shore ≈ y 300 | far shore pushed to ≈ y 450; pond about 1/3 smaller | geographic |
| Three-step fall, 1130–1530 × 60–305, distant | large cascade ≈ 1030–1580 × 90–440, near shore | geographic |
| Pink flowering tree beside the fall | missing | omission |
| Left lily group 470–770 × 395–470 | ≈ 530–900 × 600–690 (150–220 px lower) | position |
| Right lily group, upper right | moved to lower right ≈ 1200–1440 × 760–820 | position |
| Painted fish school (≈ 1100–1300 × 600–690) | absent | omission (also an open owner question) |
| Five submerged boulders | three visible boulders, different places | position |
| Lupins, grass, ferns | present, different sizes | minor |
The water-mark sequences, ripple masks and fish lanes are registered to the master, so none of the engine-side data would apply; this is not correctable by re-registering. Acrylic texture: consistent with the Grove benchmark (knife ridges, bark scale); not measured numerically. Memory: same 1672×941 decoded size as the current plate, no change. Prompt for regeneration: `PROMPT_pond_approach_v3.txt` (use with the package's edge-map lock).

## Ancient Spring — gate FAIL, but mostly correctable; one owner geometry decision
Gate: the candidate is 1672×941, the production plate 1674×939, so the strict gate stops at "wrong size" (`gate_ancientSpring_size_fail.json`). Resized for information only, layout correlation is **0.33** (0 confident tiles): well above the pond's 0.06 because the structure matches (split view, two oaks, left root cluster, right oak, tunnel at right, boulder bed), but features moved. Engine overlays: `spring_engine_overlay.jpg`, `spring_side_by_side.jpg`.
| Feature | Production plate / engine survey | Candidate | Verdict |
|---|---|---|---|
| Waterline | survey surface y = 197 of 450 (43.8%) | within about 1–2% | OK |
| Underwater tunnel centre | ≈ 75% across, 60% down | ≈ 82%, 61% (~117 px right, same height, narrower) | **correctable**: re-survey tunnel, dive entry [580,306], fish lanes |
| Fish open-water regions | clear water between roots and tunnel | thick roots cross them | **correctable**: lanes/masks re-drawn; or repaint the band |
| Dive entry | inside tunnel approach | lands on the tunnel wall | **correctable** with the re-survey |
| Waterfall | small, distant, ≈ 47–63% across, 23–36% down | larger, lower, ≈ 39–59% across, at the near shore | **geographic**, ties to the open Spring cascade decision (and the Grove fall) |
| Frame | the production plate has the frame baked in, and the engine also draws `springTrim.webp` independently | none | **good**: owner decision, replacement stays frameless and the trim stays an independent engine layer |
| Size | 1674×939 | 1672×941 | trivial resize or regenerate |
Acrylic texture is more consistent with the Grove than the current Spring plate. Memory: equal decoded size. Prompt: `PROMPT_ancient_spring_v2.txt`.

**Owner decision (recorded after this report: keep the small distant cascade, frameless replacement, mock approved only as an artistic reference):** keep the Spring cascade as in the production plate (small, distant; engine-safe; recommended), or adopt the candidate's larger cascade (continuity with the new Grove fall, but needs the cascade, water marks and survey re-done). If the second, I will re-survey instead of regenerating.

## Not done, by instruction
No integration, no publication, no change to `art/acrylic/*`. Repository cleanup stays deferred.

## Session 1C correction package (built after the owner decisions)
Owner decisions recorded: keep the small, distant cascade (consistent with the published Grove geography); the mock is approved as an artistic reference only, keeping its acrylic texture, underwater palette and lighting; the replacement must be **frameless**, with the border remaining an independent engine layer (`art/depths/springTrim.webp`, 32/31 px left/right and 44/43 px top/bottom); the Pond Approach is regenerated, not re-registered.
Package: `reference/10G.11/Everloom_Session1C_Corrections.zip` (32.3 MB, 31 files, built by `reference/10G.11/session1c.py`; no artwork generated, no production file modified). Contents: both prompts (Pond 275 words, Spring 261 words), the production pond master and Spring plate, landmark overlays and percent grids, geometry guides (`geometry.json`, target layout on the production plate), edge locks, the engine trim layer and its mask, the rejected Pond candidate with its overlay and gate report, the approved Spring reference with side-by-sides, the composition gate, and the approved Grove, Homestead and Kingdom benchmarks. Correction applied to this report: the Spring tunnel is about 117 px right of the production plate's (centre 82% vs 75% across) and about level, not 40 px lower.
