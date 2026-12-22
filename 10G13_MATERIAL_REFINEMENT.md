# 10G.13 — Tapestry-wide material refinement: result

**Outcome: no production painting was changed. The attempt failed the quality bar and I did not ship it.** Production art, `index.html` and `sw.js` are as at `842f671`; the lighting and whitewater commits stay independently releasable. This is a negative result with evidence, not a preparation document.

## What I built and tried
`reference/10G.13/refine.py` (plus `plates.py`, `run.py`) is a localized *brushwork and pigment transfer* from the approved library (`reference/10G.4B/library`, 252 materials cut from your sheets, plus the 12-cell impasto cloud atlas). For each region a class of real swatches (stone, sand, grass, cloud) is quilted into a feathered relief field; the plate keeps its own colour, light and silhouettes (edge-preserving base), and its fine detail is partly replaced by the swatch's knife structure and pigment variation. No procedural noise, no global filter, no sharpening. Regions are coarse polygons intersected with a colour affinity of the plate itself.

I ran it on four representative surfaces, looked at each result at 1:1 (`reference/10G.13/evidence/`), and kept none:
| Surface | Plate | Result |
|---|---|---|
| Rocks, cliff, wet sand | Shoreline Approach (photographic) | At a safe gain the rocks barely change. At a visible gain the sand swatches produce craquelure and cracks that spill into the surf, and the barnacled photographic rocks keep their photographic character. **Worse than the original** |
| Baked clouds | Coast (Fold) | Visible gain blows out highlights and breaks the horizon haze into scratches; a gentle gain changes nothing the eye can see. **Not improved** |
| Hillside grass | Coast (Fold) | Already hand-painted grass; the transfer is invisible. **Nothing to gain** |
| Baked clouds | Homestead sky | Cloud-cell relief leaves white splinters inside the soft clouds. **Worse than the original** |

## Why it fails (diagnosis)
Impasto is built from large, coherent ridge structure and colour planes; the swatches (200–600 px, torn-paper edges, one stroke scale) supply only fine relief. On plates that are already knife-painted that adds nothing. On plates that are photographic (Shoreline, Surf, Pond Approach, Sanctuary) the relief sits on top of photographic micro-detail and reads exactly as the "pasted-on texture overlay" your brief rules out; removing the photographic detail first, so that strokes replace it, needs stroke-level repainting, which is new artwork. Making it look right needs a different process than reuse, not better parameters.

## Plate-by-plate disposition (nothing generated, nothing changed)
| Plate | Status | Reason |
|---|---|---|
| Ancient Grove | unchanged (benchmark) | approved |
| Homestead yard | unchanged (benchmark) | sky transfer failed |
| Kingdom, Tournament | unchanged | already knife-painted at benchmark level (stroke-scale measure 8.2 and 6.6 against 3.7 for the Homestead); K1 package stands for any further masonry/vegetation work |
| Ancient Spring (production) | unchanged | already acrylic (the photographic original is rollback only) |
| Panorama | unchanged | grass, canopy and sky are already painted; K2 package stands |
| Coast (Fold) | unchanged | grass already painted; sky relief failed |
| Pond Approach, Shoreline, Surf, Sanctuary | **unchanged; the real gap** | photographic; relief transfer cannot fix them; needs repainting (Session 1C v4, Session 2, Session 3) |

## Surfaces that cannot be improved with existing materials
Photographic rock, water, coral and kelp in Shoreline, Surf, Pond Approach and Sanctuary; baked clouds in Coast, Panorama and Homestead; water-surface brushwork in every plate (the library holds only animated water sprites and calm-band swatches too small to tile convincingly); coral (no coral material exists in the library).

## Animated materials and Sanctuary kelp
The large left and right kelp strands are part of the 1674×939 plate, so they cannot be animated without removing them from the plate, which is repainting. The existing `kelpTip` sprite can be added beside them (a one-line change in `engine/sanctuary.mjs` plants; test image `evidence/sanctuary_kelp_sprite_test.jpg`) and its leaves match the plate's kelp; but that adds kelp rather than animating the painted strands, and the baked strands would still stand still beside it. Not applied: it changes the composition, which this brief says to protect. Decision for you if you want it.

## Memory and size
Unchanged because nothing shipped: bundle `index.html` 40,952,351 bytes (including the lighting and whitewater work), decoded plate memory the same.

## Recommendation
The tapestry's remaining stylistic gap is concentrated in four photographic plates. Reuse of the material library cannot close it; the honest path is the targeted repaints already packaged (Sessions 1C v4, 2, 3), in the order in `10G12_ARTWORK_QUEUE.md`. If you would rather not generate, the practical choice is to accept those four plates as they are and treat them as the deliberate "calmer" regions of the tapestry.

Not run: gates and the Node sweep (no production file changed, so there is nothing new to gate).
