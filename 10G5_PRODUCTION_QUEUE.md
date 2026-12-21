# 10G.5 production queue

Base commit fd481bf. 21 proposed generation batches, about 26 new material/plate sheets plus 250 sprite-sheet outputs already specified in 10G.3C. Nothing is approved or generated. Manifest: `10G5_ARTWORK_MANIFEST.json`; prompts: `10G5_GENERATION_PROMPTS.md`.

## Recommended first five batches

| # | Batch | Why first |
|---|---|---|
| 1 | B01 Woodland materials | Largest material gap (oak, litter, bark, roots, dappled light, forest water). No dependency. Unblocks the Coast master and the seasonal set. |
| 2 | B05 Seasonal foreground and cold-season materials | Fixes the one known visual defect in what is already integrated (static foreground) and adds snow/frost/ice for every destination. |
| 3 | B07 Atmosphere supplement | Finishes the clouds already integrated in 10G.4D (sunset, storm, fog). Independent, low integration cost. |
| 4 | B03 Sanctuary plate set | Only plates never converted to acrylic. Independent of every other batch. |
| 5 | B02 Coast masked refinement | First real landscape refinement of a never-refined view; uses B01. |

## Order and dependencies

The requested order (1 to 9) is followed except where a dependency forces otherwise:

- **B01 before B02 and B05**: oak materials feed the Coast refinement and the seasonal foreground, although the brief lists vegetation third.
- **B04 (cottage set) is blocked** by D-COTTAGE (owner confirms the canonical cottage). Everything else proceeds without it; B08 rubble also waits on it for matching stone.
- **B06 forest water atlas** needs B01 (LT-02) and one small engine parameter change (`waterPainter(atlas)`); the existing atlas is retained.
- **Wildlife (round 2, 3)** and the Grove/Spring restyle follow the Grove-style materials; Grove plate itself is KEEP so no Grove master is needed.
- **Homestead household sprites (round 1)** can be produced but must not be re-enabled until the deferred population work (`10G5_DEFERRED_BUGS.md`).

## Queue by owner priority

### 1. Foundational landscape and architectural artwork

| Batch | Content | New sheets | Blocked by |
|---|---|---:|---|
| B02 | Coast masked refinement: One master plus masks; after B01. | 1 | - |
| B03 | Sanctuary plate set: Three plates in one session so pigment and brushwork match. | 3 | - |

### 2. Landmark continuity and destination perspectives

| Batch | Content | New sheets | Blocked by |
|---|---|---:|---|
| B04 | Fold cottage perspective set: Blocked until the owner confirms the canonical cottage. | 3 | D-COTTAGE |

### 3. Vegetation and seasonal variants

| Batch | Content | New sheets | Blocked by |
|---|---|---:|---|
| B01 | Woodland materials: Oak canopy, litter and humus, curved bark and roots, dappled light, dark forest water. Unblocks Grove-style woodland everywhere and the Coast master. | 6 | - |
| B05 | Seasonal foreground and cold-season materials: Fixes the static foreground and supplies snow/frost/ice. | 5 | - |
| B08 | Agriculture and civilization materials: Fields, rubble, weathered cloth. | 3 | - |

### 4. Water and atmospheric animation

| Batch | Content | New sheets | Blocked by |
|---|---|---:|---|
| B06 | Water and wetland: Reeds and the forest water atlas (after B01 LT-02). | 2 | - |
| B07 | Atmosphere supplement: Sunrise/sunset, storm, overcast, fog. | 2 | - |
| B20 | 10G.3C round 11: Plants, light and water: existing manifest, prompts and guides | 23 | - |

### 5. Wildlife

| Batch | Content | New sheets | Blocked by |
|---|---|---:|---|
| B11 | 10G.3C round 2: Land wildlife: existing manifest, prompts and guides | 21 | - |
| B12 | 10G.3C round 3: Birds and aquatic life: existing manifest, prompts and guides | 37 | - |

### 6. Inhabitants and transportation

| Batch | Content | New sheets | Blocked by |
|---|---|---:|---|
| B10 | 10G.3C round 1: Household and domestic animals: existing manifest, prompts and guides | 18 | - |
| B13 | 10G.3C round 4: Village, farm and children: existing manifest, prompts and guides | 22 | - |
| B14 | 10G.3C round 5: Crafts, merchants, court and mill: existing manifest, prompts and guides | 8 | - |
| B15 | 10G.3C round 6: Horses and livestock: existing manifest, prompts and guides | 12 | - |
| B16 | 10G.3C round 7: Guards and attendants: existing manifest, prompts and guides | 9 | - |
| B17 | 10G.3C round 8: Tournament and flags: existing manifest, prompts and guides | 5 | - |
| B18 | 10G.3C round 9: Transport and vessels: existing manifest, prompts and guides | 4 | - |
| B19 | 10G.3C round 10: Migration parties: existing manifest, prompts and guides | 4 | - |

### 7. Civilization lifecycle artwork

| Batch | Content | New sheets | Blocked by |
|---|---|---:|---|
| B21 | 10G.3C round 12: Works, damage, repair and remnants: existing manifest, prompts and guides | 87 | - |

### 8. Underwater environments and transitions

| Batch | Content | New sheets | Blocked by |
|---|---|---:|---|
| B09 | Underwater materials: With or after B03. | 1 | - |

### 9. Borders and finishing details

KEEP: borders are default off and compatible. No generation.

## Batch detail

| Batch | Assets | New sheets |
|---|---|---:|
| B01 | G5-VG-01, G5-VG-02, G5-VG-03, G5-LT-01, G5-LT-02 | 6 |
| B02 | G5-PL-01 | 1 |
| B03 | G5-PL-02 | 3 |
| B04 | G5-LM-01 | 3 |
| B05 | G5-SE-01, G5-SN-01 | 5 |
| B06 | G5-VG-04, G5-WA-01 | 2 |
| B07 | G5-AT-01 | 2 |
| B08 | G5-VG-05, G5-CV-01, G5-CV-02 | 3 |
| B09 | G5-UW-01 | 1 |
| B10 | G5-SP-R01 | 18 |
| B11 | G5-SP-R02 | 21 |
| B12 | G5-SP-R03 | 37 |
| B13 | G5-SP-R04 | 22 |
| B14 | G5-SP-R05 | 8 |
| B15 | G5-SP-R06 | 12 |
| B16 | G5-SP-R07 | 9 |
| B17 | G5-SP-R08 | 5 |
| B18 | G5-SP-R09 | 4 |
| B19 | G5-SP-R10 | 4 |
| B20 | G5-SP-R11 | 23 |
| B21 | G5-SP-R12 | 87 |

## 10G.3C rounds (existing manifest)

| Round | Theme | Batches | Ready | Ref prepared | Retained | Outputs | Main destinations |
|---|---|---:|---:|---:|---:|---:|---|
| R01 | Household and domestic animals | 21 | 18 | 0 | 3 | 18 | homestead 18 |
| R02 | Land wildlife | 22 | 21 | 1 | 0 | 21 | Homestead / Grove / field 12, Homestead / art/doe/paint.mjs 2, renderer.mjs / buck 1, engine/hare-painter.mjs 1 |
| R03 | Birds and aquatic life | 39 | 37 | 0 | 2 | 37 | spring-survey / sanctuary 11, spring-survey / sanctuary / small-visits 8, small-visits / panorama 6, art/bird/paint.mjs 2 |
| R04 | Village, farm and children | 22 | 22 | 0 | 0 | 22 | population / village and kingdom 8, kingdom 5, tournament 4, panorama 2 |
| R05 | Crafts, merchants, court and mill | 8 | 8 | 0 | 0 | 8 | kingdom 5, population / village and kingdom 2, coast, panorama 1 |
| R06 | Horses and livestock | 18 | 12 | 6 | 0 | 12 | pastures / panorama / engine/horses.mjs 10, panorama / kingdom 3, route 2, panorama 2 |
| R07 | Guards and attendants | 9 | 9 | 0 | 0 | 9 | kingdom 5, castle / patrol / tournament 3, kingdom, tournament 1 |
| R08 | Tournament and flags | 12 | 5 | 7 | 0 | 5 | engine/kingdom.mjs flagStrip 7, tournament 4, population / village and kingdom 1 |
| R09 | Transport and vessels | 11 | 4 | 7 | 0 | 4 | engine/sea-motion.mjs 5, engine/tapestry.mjs wovenBoat 2, route 2, population / village and kingdom 1 |
| R10 | Migration parties | 4 | 4 | 0 | 0 | 4 | route 2, homestead, route 2 |
| R11 | Plants, light and water | 38 | 23 | 1 | 14 | 23 | grove / ground / kingdom / meadow 6, engine/valley-motion.mjs 2, renderer.mjs / acorn 1, renderer.mjs / anemone 1 |
| R12 | Works, damage, repair and remnants | 122 | 87 | 4 | 31 | 87 | engine/historical-art.mjs 49, repair sites 13, homestead 9, Homestead / household and works 9 |

Batch ids B10 to B21 are rounds 1 to 12 in order. The grouping in the priority table puts the wildlife rounds (2, 3 = B11, B12), inhabitants and transport (1, 4 to 10), civilization (round 12 = B21) and water/plants (round 11 = B20) where the brief wants them.

## Status update (10G.7 + Session 1)

- **B01 Woodland materials: AVAILABLE** (10G.6 library, 38 prepared items; 5 source sheets re-uploaded and confirmed identical). Under the whole-scene repaint strategy they are style references, not patches.
- Queue order is now by coordinated repaint session. **Session 1 = Ancient Grove + pond approach + Ancient Spring**, packaged and ready for the owner: `reference/10G.7/Everloom_Session1_Grove_Spring.zip` (built by `reference/10G.7/session1.py`). Status: *package ready; paintings not yet generated or approved*.
- Next sessions (not yet packaged as zips): Coast, Sunken Sanctuary (3 plates), Tournament, Homestead seasons, animated water. Per-scene folders already exist in `reference/10G.7/`.
