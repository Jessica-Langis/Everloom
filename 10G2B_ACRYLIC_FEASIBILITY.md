# 10G.2B · Forgotten Homestead

**Retain the existing painting.** At scene scale B adds little. At detail scale C trades away precisely the broken edges that make A convincing. The smaller files reflect lost detail. Stop here for owner review.

[Scene comparison](reference/10G.2B/overview.png) · [Six enlarged details](reference/10G.2B/detail.png) · [Rabbit](reference/10G.2B/sprite.png) · [Roof moss](reference/10G.2B/overlay.png)

Full resolution · [A](reference/10G.2B/A.png) · [B](reference/10G.2B/B.png) · [C](reference/10G.2B/C.png) · [Original yard master](study/art/yard.png)

## What the pictures show

The approved landscape sets bright, irregular ridges against quieter passages. Notice how the waterfall breaks into separate marks while the far hills hold together. The six supplied scenes repeat that depth cue, particularly in the grass against the cottage and the banks of the forest pools. Their sunsets, tree positions and architecture were excluded from the experiment.

| Option | Assessment |
|---|---|
| A · retain | The individual tile lips, bark fissures, tiny blossoms and reflected twigs already read as distinct materials. Less raised pigment than the target. Best overall. |
| Offline processing | Pillow and NumPy can redistribute existing color with no browser code. A global texture or contrast pass would also accent the distant inlet and sky. Rejected on artistic grounds without making a fourth image. |
| B and C · material regions | Soft hand-drawn regions steer short samples along tiles, timber, trunk, grass and water. Local color differences suggest ridges without new illumination. B mixes 44% of C’s change. C groups tiles but drags bark vertically through branches, streaks the meadow and merges pond highlights. Masks are approximate. Neither creates convincing irregular paint deposits. |
| AI preparation | Untested. Use references to plan marks or prepare isolated texture swatches. A whole replacement risks moving eaves, shadows and occluders. Reject generated geometry. |
| Hybrid | If art direction is reopened, trial hand-selected dry-brush accents on a locked roof crop using existing coverage and original luminance as guides. Compare under moss and night before expanding. No evidence that adding another processing pass would recover the missing marks, so no D or runtime maps. |

## Scope and evidence

Base a4ea8be. Reviewed project direction, architecture, decisions, 10G audit, art registration and atlas documentation, build and preparation scripts. CLAUDE.md absent at base and at the [read-only external audit](https://github.com/Jessica-Langis/Everloom/blob/33baa8899385c72eee8114ae611c3dd3923d47b4/10G1B_EXTERNAL_ARTISTIC_RENDERING_AUDIT.md). Used AGENTS.md. The audit's baked-first proposal motivated this test. Its four perspective assets are cutouts. Only the active close-up was tested.

A is the native static source composite of study/art/yard.png and art/homestead/homestead.webp at (422,51) per layers.mjs and homestead-art.mjs. It excludes runtime effects and build recompression. B and C are flattened review copies only. All 1672 × 941, with no coordinate transformation, added lighting, weather or season. Mean absolute RGB changes from A were 2.70 and 6.13 levels out of 255. Seven 80 × 80 grayscale patches at chimney, eave, door, gate, oak, pond and distant coast each matched best at **(0,0)** for both variants over ±3 px integer offsets by mean squared error. This samples registration, not exact edge fidelity. No other view, seasonal swap, dynamic occlusion, restoration transition or weather cycle was exercised.

**Derived tests.** Separate transparent PNG pairs accompany the boards. Rabbit hop cells 0–4 from field.webp retain 144 × 112 each, pivot (72,108), all paw pixels’ alpha and the original frame order. Fur processing is confined to opaque interiors. RoofMoss from wear-homestead.webp uses (560,0,558,209) at (591,158). Its translucent pigment follows local alpha variation with RGB unchanged below alpha 76. The board uses full layer strength. All alpha bytes matched for both pairs, preserving footprints and silhouettes. RGB changed at 6,536 rabbit and 11,627 moss pixels. PNG bytes A → C were 58,887 → 57,946 and 85,940 → 87,910 respectively.

No obvious new fringe on light or dark grounds or rectangular seam on the roof. Mean absolute premultiplied RGB changes between successive poses including loop closure were 10.59/11.74/14.42/7.75/7.11 before and 10.81/11.92/14.61/7.86/7.34 after. Small increases across all transitions, no isolated spike. This strip test cannot rule out shimmer during live blends. The effect is too small to justify conversion.

### Measured costs

| Review copy | PNG bytes | WebP q77 bytes | WebP q95 bytes | q95 decode ms | Canvas ms |
|---|---:|---:|---:|---:|---:|
| A | 3,403,873 | 403,672 | 877,708 | 114.2 | 1.3 |
| B | 3,238,442 | 355,938 | 839,930 | 106.9 | 1.2 |
| C | 2,997,918 | 304,338 | 727,240 | 59.5 | 1.2 |

Run python study.py then python check.py in reference/10G.2B with Pillow, NumPy, SciPy, DejaVu Sans, Playwright and system Chromium. Pillow in-memory WebP decode medians over 11 loads. Headless Chromium 156 software Canvas 2D medians over 21 decoded PNG draws at 800 × 450 including one pixel readback. Timings vary with host load. Differences do not establish a speed gain. Each RGBA buffer requires 6,293,408 bytes by calculation. Production uses separate layers and FFmpeg, so these figures do not predict package savings, full frame time or TV performance.

## Production effort · estimates only

Ranges are planning judgments per future sheet or view, overlap and should not be summed. Time one real batch before investing.

| Priority and task | Existing automation and remaining work | Proposed change | Saving / setup | Risk and decision |
|---|---|---|---|---|
| 1 · regression and overlay alignment | plates.py fits landmarks, wear.py projects parts, pack.py records rectangles, engine review scripts capture scenes. Artists inspect residuals and seams. | Add paired crop, alpha diff and placement checks to existing reviews using layers.mjs. | 15–30 min/view · 3–5 h | Misses subtle light mismatch. Worth doing with human review. |
| 2 · extraction and cleanup | segment.py finds components. field/prepare.py removes floors, fills edge colors and orders selected poses. Touching shapes and pale fur need judgment. | Reuse component boxes in numbered contact sheets with dark/light mattes and flagged merges. | 15–35 min/sheet · 3–6 h | Fine hairs can vanish. Keep overrides. Worth doing. |
| 3 · frame alignment and pivots | Field tiles enforce margins and paw baseline. Pose choice, length and anchor fractions are manual. | Show baseline and neighboring pose ghosts on the same review sheet. | 10–20 min/sheet · 2–4 h | Airborne poses float if auto-snapped. Worth preview only. |
| 4 · packing and encoding | sprites.py, pack.py and build.py already emit atlases, coordinates and WebP. Codec tradeoffs need inspection. | Report byte deltas and decoded edge crops on changed sheets only. | 5–10 min/build · 2–3 h | Lossy color bleed. Conditional on frequent rebuilds, retain packers. |
| 5 · color and texture | plates.py neutralizes baked glow. Artists match material and lighting by eye. | Keep matched crops beside the reference, avoid automatic transfer. | 0–5 min/view · under 1 h | Palette drift and reduced detail. Skip automatic conversion. |

No production changes, audit merge, deployment or approval implied.
