# Artwork review after 10H.5

Batches 6A and 6B completed the first two entries below. The bridge uses
the registered insert in art/structure. The panorama uses local hill and
foliage samples on the live eastern overlay, so the four repairs receive
the season of the actual artwork. Their masks and donor coordinates come
from panoramaRepairs in engine/banners.mjs. No generation was used for them.
The original frames, poles and building state rules remain in place.

Regenerate the crops and masks with `python3 reference/10H5/packages.py`. In a
mask, white is the only area to paint; everything else must stay as it is.
Reference file names end in the crop's top-left corner in plate pixels.

Common to every request: classical acrylic impasto, lit from the upper left, the
same camera and scale as the reference, no pixel art, no cartoon outline, no
baked background on anything with transparency. Deliver one object per cell.

| Folder | Destination and identity | Deliver | Must stay unchanged |
|---|---|---|---|
| `kingdom-arch-banner` | Kingdom, `kingdom.banner5`: the cloth on the bridge arch | Opaque repaint of the masked area with the banner gone (1672 x 941 plate) | Arch ring, voussoirs, water, parapet |
| `panorama-small-cloths` | Whole Tapestry, `flag1` to `flag3`, `banner0` | The same, one repaint per mask | Roofs, poles, skyline |
| `mill-activity` | Coast, the carrier on the Fold mill road (`current-carrier`) | Transparent cycles for loading (6 frames), unloading (6), and a hand cart moving (8), with the cart separate from the person | The carrier's clothes, build and sack; the road and mill |
| `stable-activity` | Kingdom stable yard (`current-stable`) | Transparent 8-frame grooming and leading cycles with one horse throughout: same coat, markings, tack and proportions | The yard, the groom's identity, adult height about 9 units of 800 |
| `dolphin-turning` | Sunken Sanctuary dolphin (`current-cycle`, cells 256 x 176) | Transparent turn (8 frames) and bank (4), same animal, same pivot, no water | The 12-frame swim cycle and the two glide poses |
| `homestead-states` | The cottage, close and Coast | Optional registered paint-overs of the masked cottage: one prosperous, one abandoned (sagging tiles, open rafters, slipped shutters) | Roof outline, chimney position, foundations, garden wall, trees |

## Prompts

- **Arch banner / small cloths:** "Using this crop as the exact source, remove only
  the hanging cloth inside the white mask and continue the stonework (or roof and
  sky) behind it in the same acrylic impasto brushwork. Change nothing outside
  the mask. Same size, no new objects."
- **Mill:** "Sprite sheet of this same miller, three-quarter view from slightly
  above, acrylic impasto, transparent background: lifting a sack from a hand
  cart, then setting it down, then pulling the empty cart. Equal cells, feet on
  one baseline, identical identity and scale in every frame."
- **Stable:** "Sprite sheet of one bay horse and one groom matching the reference,
  three-quarter distant view, acrylic impasto, transparent background: eight
  frames brushing, eight frames leading at a walk. The horse's markings, mane and
  proportions are identical in every frame; hooves on one baseline."
- **Dolphin:** "The same dolphin as this cycle, acrylic impasto, true
  transparency, no water or splash: eight frames turning from right-facing to
  left-facing, four frames banking. Same body length and pivot in every cell."
- **Cottage:** "Repaint only the masked cottage in this crop, keeping its roof
  outline, chimney, openings and stone footing exactly in place, in the same
  acrylic impasto. Version A: well kept. Version B: long abandoned, tiles slipped
  and missing, rafters showing, shutters hanging, moss and ivy. Transparent
  outside the mask."
