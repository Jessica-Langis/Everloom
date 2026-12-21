# Everloom · 10G.4A follow-up: decision board, registration investigation, Grove package

Preparation only. No production artwork, engine or runtime file changed; nothing was generated. Stopped for owner review.

- **Visual decision board:** [README](reference/10G.4A/board/README.md) · [1 plates](reference/10G.4A/board/01_plates_panorama_kingdom.jpg) · [2 Homestead layers](reference/10G.4A/board/02_homestead_perspectives.jpg) · [3 cottage designs A to D](reference/10G.4A/board/03_cottage_designs.jpg) · [4 all ten views](reference/10G.4A/board/04_all_views_day.jpg)
- **Registration investigation:** [report](reference/10G.4A/registration/README.md) · [deterministic reference script](reference/10G.4A/registration/register_plate.py) · [per-plate reports](reference/10G.4A/registration/reports)
- **Ancient Grove generation package:** [download zip, 11.6 MB](reference/10G.4A/grove-package.zip) · [brief](reference/10G.4A/grove-package/BRIEF.md) · [folder](reference/10G.4A/grove-package)

## Headline findings

1. **The committed `art/acrylic/*.webp` plates are not outputs of `register.sh`.** All five (panorama, kingdom, tournament, hollow, ancientSpring) are byte-identical to the raw generation PNG re-encoded with Pillow `quality=94, method=4`. The protected-polygon composite was never applied to them. In the polygons the shipped plates differ from the original paintings by 19 to 41 levels, versus 7 to 12 if the script were applied. ImageMagick version, wrong inputs and coordinate transforms are ruled out. A manual step outside the pipeline is the most likely cause, but the repository cannot show who or when. The 10G.3E document says the keep, village and Grove pool margins are retained; the pixels do not do that (panorama keep towers visibly differ).
2. **Erratum to the earlier audit:** the audit texts that say the Grove plate is a "masked composite" or that the script "does not reproduce" it are superseded by finding 1: the plate is the raw generation.
3. **Layers 1 and 2 do not draw a replacement cottage.** Only Layer 3 does. The Layer 2 cottage on screen is the painted plate pixels. This affects which asset "Layer 2 Homestead" benchmark means.

## Owner decisions needed

- **D1** canonical cottage (board 3). Not resolved here.
- **R1** keep the shipped plates as canonical and retire the script's polygons, or restore original regions (changes shipped pixels, needs re-approval).
- **R2** Grove: repaint with a geometry gate (assumed in the package) versus retain original oak hollow, pool margins and cascade.
- Confirm `art/acrylic/kingdom.webp` matches your Kingdom screenshot.

## Validation actually run

`python3 reference/10G.4A/check.py` (177 checks), `python3 reference/10G.3C/check.py`, `register_plate.py` on all five plates in both modes (raw mode byte-matches the committed files; `--protect` output is identical across two runs). Registration tests wrote only to the scratch directory. Limits: edge phase correlation is a screening metric (low confidence where paint is new), and the board/package were checked by eye on boards 2 and 3 and the landmark map only.
