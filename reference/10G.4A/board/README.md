# Owner visual decision board

Built by `python3 reference/10G.4A/board.py` from existing exports and committed art only. Nothing regenerated.

1. [Panorama and Kingdom plates](01_plates_panorama_kingdom.jpg): registered identities. Your Kingdom screenshot is not in the repository, so please confirm `art/acrylic/kingdom.webp` is the same look.
2. [Homestead perspectives, Layers 1 to 3](02_homestead_perspectives.jpg): render, plate cottage and registered cut-out per layer.
3. [Four cottage designs, same display height](03_cottage_designs.jpg), labelled A to D.
4. [All ten daytime renders](04_all_views_day.jpg).

## What the board shows that the audit did not say clearly

- At runtime only **Layer 3** draws a replacement cottage (`hsHomestead`). In Layers 1 and 2 the cottage you see is the **plate's own painted cottage** (with a damaged roof, holes visible) plus roof-tile overlays; `hsCoast`, `hsTapestry` and `hsPanorama` are registered cut-outs that are not drawn (`engine/homestead-art.mjs`, `paintCottage` returns early for any view but `homestead`).
- So the Layer 2 benchmark you prefer may be the painted plate cottage (Board 2, middle) rather than `hsCoast` (design B). Please say which you mean.
- The plate cottages and the cut-outs are different houses in every layer.

## Decision requested (not made here)

**D1.** Which design is the canonical Fold cottage: A (Layer 3 cut-out), B (`hsCoast`), the plate-painted Layer 2 cottage, or another? IDs, cut-outs and plates are unchanged until you choose.
