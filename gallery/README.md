# The Sheltered Fold · three-view art review

**Approved visual foundation · 2026-12-12 · `c98c2ce`.** Open the gallery and select **Guided tour**. It starts from the regional painting, pulls back to the woven coast, then moves inward through the regional view to the yard. Use the arrows to take over. Pause and choose a view for direct comparisons. The gallery uses the original roof and ivy states without changing saved choices.

## What to preserve

Can you find the house from the roof break before you see its doorway? Does the mill lane carry your eye under the oak? Does the open slope leave room for the deer to be a second discovery? Check both directions for doubled rooflines and distracting shifts in the chimney. The dissolve aligns the roof opening at peak overlap. Trees and terrain are recomposed at each distance.

| View | Material and scale | Roof opening on 800 × 450 | Motion reference |
|---|---|---|---|
| [I · Tapestry](../study/art/coast.png) | Bordered weave, compressed drainage, small roof among slopes | 446, 291 | Fixed threads and passing shade |
| [II · Coast](fold.png) | Pastoral oil, distinct reeds and grazing silhouettes, yard screened by ridge | 536, 271 | Moving light over a still painting |
| [III · Homestead](../study/art/yard.png) | Local stone, broken tiles, individual grass heads | 509, 121 | Approved hare, verge, pool and shadow study |

One step takes 2.4 seconds. The tour holds the first two views for seven seconds each and the yard for twelve. Both transitions preserve aspect. The distant animals, boats and wheel are painted details only. Check the apparent animal scale against nearby habitat before adapting them for motion.

## Color references

Approximate sRGB samples from 18-pixel squares on the original plates. Use these for comparison in afternoon light. Keep the regional sea cooler than the hillside and let the tiles deepen as the viewer enters the yard.

| Material | Textile | Regional oil | Yard oil |
|---|---|---|---|
| Distance | Slate water #707a7f | Blue sea #677f9a | Hazy cliff #908d89 |
| Warm accent | Roof thread #766345 | Sunlit clay #91592f | Weathered clay #744828 |
| Shade | Muted foliage #625e49 | Olive shadow #5e5735 | Deep bark #3e2e19 |

## Provenance and reproduction

The two outer paintings come from Coastal Breeze. The new 1672 × 941 fold.png was generated with OpenAI image generation on 2026-12-12 using those two PNGs as references. Keep the originals for comparison. The compact file uses lossy WebP. The gallery adds no dependencies to the browser and writes no save data.

From the repository root, serve the root directory and visit /gallery/ or build a standalone review copy with Python and FFmpeg. The test uses Playwright and Chromium.

```sh
python3 study/package.py /tmp/Fold-review.html --compact --gallery
python3 gallery/check.py /tmp/Fold-review.html
```
