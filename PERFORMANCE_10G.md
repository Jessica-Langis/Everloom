# Performance review after 10G (phase 1)

Same tool and method as `PERFORMANCE.md` (`engine/perf_probe.py`, 60 frames after warm-up, headless Chromium with software canvas on 4 CPUs, 1920x1080). **Not television or GPU numbers.** Raw data: `reference/perf_10G16_*.json`.

## Frame time, median ms
| Scenario | 10F.4 baseline (other machine) | published 7af6ec6 | current run 1 | current run 2 |
|---|---|---|---|---|
| tapestry-prosperity | 22 | 22.9 | 34.8 | 23.8 |
| kingdom-reconstruction | 26.5 | 25 | 30.2 | 26.3 |
| tournament-prosperity | 22.3 | 27.7 | 26 | 24.8 |
| coast-rough | 33.1 | 55.5 | 51.7 | 36.9 |
| ancient-spring | 15.9 | 17.5 | 27.1 | 18.9 |
| sunken-sanctuary | 20.3 | 23.2 | 34.8 | 24.7 |
| kingdom-night | 37.7 | 44.5 | 58.7 | 39.6 |
| transition-coast-to-sanctuary | 57.2 | 79.9 | 69.2 | 67.3 |
| transition-grove-to-spring | 45.3 | 63.4 | 56.4 | 54.8 |

Peak JS heap across scenarios: published 383 MB, current 383 MB (10F.4 baseline 326 MB, different machine).

## Findings
1. **No performance regression from 10G.** Current and published builds agree within run-to-run noise on this machine. The noise is large (coast-rough measured 52 ms in one current run and 37 ms in another), so single runs must not be compared with the 10F.4 baseline, which came from a different machine. Heap is equal or slightly lower than the published build. `index.html` grew 6,655 bytes over the published release and no plate was added, so decoded image memory is unchanged.
2. **Cost is raster, not JavaScript.** Steady views spend 0.5 ms in observe and 1 to 3 ms in draw; the rest is software compositing (same conclusion as 10F.4).
3. **Transitions** (coast to sanctuary, grove to spring) cost 55 to 70 ms here, about twice a steady view, because both endpoints are drawn plus a buffer copy. The operation census attributes about 13 Mpx of destination area to the magnified buffer draw, but that figure counts off-screen area the rasteriser clips, so cropping its source rectangle would be a guess. Not changed.
4. **First `observe` after loading a 400-day save** takes 100 to 180 ms cold (about 1 ms the second time), so it is one-time cache warm-up (meadow and seasonal tables), not repeated work. This is why `persistence.test` "startup costs" passes only intermittently against its 100 ms limit. The whole-process profile could not isolate it further.

## Decision
No runtime change. Following the rule to profile before optimizing and avoid speculative changes, I found no bounded hotspot whose fix is demonstrably worth the risk, and the owner has reported television performance as already very good.

## Candidates if you want phase 2 (each needs a device measurement to justify it)
- Skip drawing the incoming layer while its fade is zero in the non-dive aligned transition path (the dive and grove paths already do).
- Crop the source rectangle of the magnified transition buffer.
- Pre-warm the meadow and seasonal tables during the loading screen so the first frame after a long absence does not pay for them.
- Split `intelligence.test` and `settlements.test` (150 s and up) into fast and slow groups so the regression sweep fits in CI.
