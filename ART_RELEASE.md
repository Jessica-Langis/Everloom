# Active artwork and release records

Use ART_RELEASE.csv for the named engine/artwork.mjs registry. Paths are relative to engine. Hashes cover the original file before release encoding. The loader also uses unregistered legacy files from build.py. Prior trace counts describe drawImage ancestry in 3c1c96b, not visibility, correct cropping or deletion eligibility. Refresh changed rows when replacing sources. Record the source hash and dimensions, packer and selected cells, runtime condition, scene evidence and any unresolved rights separately.

## Current decisions superseding earlier studies

- Homestead residents and work props are enabled. Review suppression remains local. All ten Coast plant cells have sites. Brick, worn road and timber are masked relief. Four near views use seasonal botanical and litter accents.
- The public release omits five inactive frames and ten registrations already skipped by loadPaintings. Keep originals for studies and rollback. Leave hidden destinations and their dependencies alone.
- Source classification from the reconciled 305-sheet register is 20 in use, 111 partial, 92 alternatives, 64 references, 12 holds and six disabled. Retain held and alternate sheets outside active selection until a scene comparison shows a benefit. Never infer removal from an absent trace. Preserve archives and alternate trees. Use the committed repository as the release source.
- The sixteen finished actor and animal canvases are shared read-only between standalone seasonal loads. Do not paint seasonal effects into them. Mutable scene canvases are rebuilt. The cache has no save or network dependency.

## Tournament reproduction

The two listsArt input rows refer to Everloom Art Library/New beside the repository. These are project-supplied sources. Independent rights verification remains open. From the repository root run python art/tournament/pack_lists.py with Pillow 12.3.0 and NumPy 2.3.2 (verified combination). Compare the atlas hash with the listsArt registry row. The build uses the committed atlas without needing that external library.

The packer records crop rectangles and alpha thresholds. Four 256 by 192 mounted poses per team occupy rows starting at y=0 and 192. Eight 128 by 192 seated cells start at y=384. The final row at y=576 holds two grounded poses per team. population.mjs uses the a uniform mounted pivot and the original lance for red and blue knights. grandstand.mjs selects seats during attendance. A staged joust confirmed both groups. Hand and hoof alignment remain for the movement review.

## Session 2 release notes

The final seasonal pass uses white, pink and violet primrose crops, fiddleheads, litter and twigs at fixed sites. See ART_RELEASE.csv for the additional source hashes. Flower masking is feathered in the yard. A render-only projection places household feet and equipment on the current doorstep and grass. Legacy routes, calendar and saved geometry remain unchanged.

Water inventory clarification for finding 38. The historical still-only statement does not cover all active water art. The Grove water pack selects 16 light-column, 11 calm-surface, 12 creek-step and 12 pour cells from sheet 50. The shared ocean pack selects 16 ridge, 16 breaker and 12 wash cells from sheet 31. Sheet 391 contributes selected living detail. A packed cell does not guarantee a visible encounter. No hidden destination changes.

### Release check after the marine art updates

Run `python engine/art_release_test.py` from the repository root. It compares the named registrations with the inventory, verifies each source hash and decoded dimensions, and leaves the external listsArt input records to the packer. This check uses the build's Pillow dependency. It does not read a save or require the external art library.

The visibility column identifies the source role, known pose ranges or the code that selects them. Ranges are zero based. A named range is evidence of selection logic only. Source crop quality, licensing, archive duplicates and visibility in every state require separate review. The historical trace column is unchanged. Hidden approach records remain outside this review.
