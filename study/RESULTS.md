# Forgotten Homestead · evidence from 2026-12-12

**Prototype approved · target-PC check pending.** The owner approved Coastal Breeze at `dfd772a`. The owner accepted the cloud evidence to enter Phase 3. Target hardware remains unmeasured.

## Image and state checks

Headless Chromium 156.0.8078.79 on the Linux cloud machine. The comparisons read the full 1920 × 1080 Canvas 2D buffer at a fixed time. The display screenshots are illustrative. No owner-approved baseline exists yet.

| Experiment | Changed pixels within bounds | Outside | After undo, entire buffer |
|---|---:|---:|---:|
| Additional roof loss | 8,418 | 0 | 0 |
| Reclamation including cast shadow | 37,504 | 0 | 0 |
| Ear articulation at listening peak | 680 | 0 | 0 |
| Replacement roof texture in the same slot | 9,538 | 0 | 0 |

The replacement test swaps the masked damage insert for a different rafter sample in memory and then restores it. It establishes isolation of that slot, without testing a production content installer. Returning to the initial time after twenty sampled transition frames restored every pixel. Both structural and growth selections survived reload. The standalone bundle also loaded and restored both selections in an isolated single-document browser test with other requests blocked. Direct file navigation was blocked by cloud browser policy, so local-file behavior on the owner's browser is unverified.

## Motion checks

- A fixed-pose comparison 0.7 seconds apart found 133 changing pixels above the meadow. The transparent verge had faint stray coverage. Restricting the moving layer to its foreground band brought the count to **zero** over the top 670 rows. In the same comparison the pool sample changed by 7,402 pixels and the foreground sample by 91,220.
- Over 18 samples as the animal passed behind the seed heads, the foreground altered 40,794 of 73,271 animal pixel observations. This checks partial overlap. It does not grade the artistic quality of concealment.
- Inspected the seated hare and sampled the launch, extension, landing and recovery sequence. These poses show the intended limb order. Repetition, fur continuity, ground contact and possible shimmer still need motion review on a real display. No full-body rig or veterinary validation was performed.
- The separate aging plate replaced an early duplicated roof hole and conspicuously bright ivy. Its two masks protect the rest of the original painting. Cloud cover changes the light wash and shadow opacity. Full cast-light movement, seasonal changes and night were outside this crop.

## Browser timing

The ten-minute run used the restored roof and growth states, visible tab, internal 1080p canvas and 1280 × 900 headless viewport, switching depth every 15 seconds. Chromium supplied 35,247 callback intervals in 600.009 seconds. Mean **58.74 fps**, p95 **16.8 ms**, longest **116.6 ms** with one interval over 100 ms. No uncaught page error was reported. This meets the proposed p95 and non-repeated-stall criteria in this environment. The isolated stall is unexplained. The run preceded the foreground clip correction.

After the clip correction, the same checks and a shortened 45.015-second timing run passed. Across 2,668 intervals the mean was **59.27 fps**, p95 **16.8 ms**, maximum **66.7 ms** and zero stalls over 100 ms. This shorter check does not replace the ten-minute target-PC run.

## Remaining gate

Use the [review sequence](README.md) on the intended capable PC and inspect the art in motion at viewing distance. Target hardware, GPU acceleration and actual presentation rate were not established here. No endurance, rare-event stress, multi-browser release or deployment testing was attempted. Keep production paused pending review.

## Second study

The fast checks for layer isolation, rollback, saved choices and foreground coverage passed again. With the moving front enabled, fixed samples at opposite ends of the yard darkened in sequence and returned to baseline when disabled. Run `python3 weather_checks.py` against the same server. Synthetic 20 ms intervals verified the downloaded JSON report at 50 fps, with 30,000 intervals. This tests reporting logic only. The earlier ten-minute performance figures apply to the first study.

## Approved Coastal Breeze · 2026-12-12

The compact Breeze.html from dfd772a ran in fullscreen headless Chromium 156 on Linux with a 1920 × 1080 viewport and canvas, default scene settings and the standard depth change every 15 seconds. The downloaded report measured 32,902 intervals over 600.0094 seconds, **54.84 fps** average, **33.3 ms** p95, **83.2 ms** maximum and **zero** stalls over 100 ms. No uncaught page errors were observed. At browser timestamp precision p95 sits right on the proposed boundary with no margin. The average falls short of the 60 fps goal. The earlier smaller viewport and different build prevent attributing the difference to weather alone.

The optional PC wrapper passed simulated start, cancellation, retry, fullscreen exit, summary and JSON export checks. The real run above used the original approved compact page. Target-PC evidence remains outstanding.
