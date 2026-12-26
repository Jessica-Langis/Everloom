# Impasto cloud replacement

Every visible cloud now comes from `source/impasto-cloud-collection-3.png`
(a copy of *Everloom Art Library/New/Impasto Cloud Asset Collection-3*).

## Pipeline

1. `python reference/clouds/atlas.py` cuts 22 whole formations by alpha into
   `art/atmosphere/clouds.webp` and `clouds.mjs`. No repainting or filtering.
2. `python reference/clouds/sky.py` writes `art/atmosphere/sky-*.webp`: RGB is a
   clear wash sampled from each painting's own blue, alpha is the hand-traced sky.
3. `engine/sky.mjs` applies the wash once at load (originals are untouched) and
   draws atlas formations through the same alpha each frame.

## Sheets inspected

| Sheet | Decision |
| --- | --- |
| Impasto Cloud Asset Collection-3 | Used. Warm impasto, clean alpha. |
| 10G.4B Oil-Painted and Palette-Knife sheets | Not used: cooler style; several cells are quarantined because paint is cut off at the sheet edge. |
| Art Library Shared/Atmosphere references | Not used: smooth paint and baked checkerboard, no alpha. |

## Coverage

| Painting | Views |
| --- | --- |
| coast | framed cloth, transitions |
| fold / autumn / winter / spring | Untamed Coast, all seasons |
| panorama, whole, western, eastern | Whole Tapestry, East, Overview |
| kingdom, tournament | Forgotten Kingdom, Tournament Grounds |
| yard | Forgotten Homestead |
| shoreline approach | shoreline passage |

Ancient Grove, Ancient Spring, Sunken Sanctuary, pond and surf approaches show
no open sky and are unchanged.

## Retired

Vapor tiles, the woven tapestry cloud strip, the coast cloud bank, drifting
panorama banks, the painted sky margin, the western sky strip and the procedural
shoreline brushwork filter. `art/journeys/westernSky.webp` stays on disk for
rollback but is no longer packaged.

## Known limitations

- Clear sky between formations is a smooth wash without visible brushwork.
- Skies are generally more open than the original baked compositions.
- The sheet has no dedicated storm, rain, sunset or moonlit art. Storms add
  broad banks with a grey grade; sunset and night are colour grading only.
- The shoreline passage keeps the sun and a small halo; its painted rays are gone.
- Only the Kingdom river reflects cloud; the sea and pond do not.
- Skylines are traced by hand. New or re-registered paintings need new traces.
