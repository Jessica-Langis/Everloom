# Ancient Grove material correspondence map (10G.4B)

Preparation only. The Grove is not repainted or integrated. Regions are approximate hand-placed outlines on the current plate `art/acrylic/hollow.webp` (1671x941); protected geometry comes from `reference/10G.4A/grove-package/geometry.json`. Data: [correspondence.json](correspondence.json).

[Regions on the plate](regions_on_plate.jpg) · [Candidates per region](candidates.jpg)

Usage path: **offline** means bake into the registered plate (the plate is what the engine samples for canopy, water and leaves). **runtime** means the region is animated from the plate by existing systems; the candidate would still be applied offline, and nothing new is drawn at runtime.

| # | Region | Path | Best candidates (palette gap, 0 = match) | Constraint |
|---|---|---|---|---|
| 1 | Oak trunk and arch | offline | `tre.bark-oak-moss-edge` (22), `tre.bark-moss-patches` (31), `tre.bark-lichen-grey` (39), `tre.bark-rough-dark` (41) | nest knot (285,175) and owl root (666,498) stay put; curved bark missing |
| 2 | Hollow knot | offline | `tre.bark-knot` (39) | nest slot protected; reference only |
| 3 | Upper limbs | offline | `tre.bark-rough-dark` (57) | thin limbs; colour/stroke reference |
| 4 | Canopy foliage | offline | `veg.maple-leaf-litter` (63), `veg.broadleaf-green-small` (82) | 21 moving crowns; **oak leaves missing** |
| 5 | Light gaps (no open sky) | offline | none suitable (clouds gap 368 to 402) | plate shows no sky; need dappled light |
| 6 | Distant clearing | offline | paint only | deer slot protected |
| 7 | Forest floor | offline | `veg.moss-carpet` (42), `veg.maple-leaf-litter` (58), `veg.groundcover-leaf-dark` (80) | seedling (592,772); **oak litter, dark humus missing** |
| 8 | Mossy roots and bank | offline | `tre.moss-on-bark-patch` (23), `veg.moss-mound-a/b` (33), `tre.moss-clump-lichen-b` (43), `tre.bark-lichen-patch` (45) | strongest match in the library |
| 9 | Ferns and fiddleheads | offline | `veg.fern-golden` (54), `veg.fiddlehead-pair` (51), `veg.fern-green` (59) | specimen at (231,875) is a runtime sprite |
| 10 | Pool-margin wildflowers | offline | `veg.primrose-violet` (55), `veg.daisy-white` (64), `veg.flower-carpet-white` (63) | sheet flowers are larger than plate flowers (scale 0.3 to 0.5) |
| 11 | Fallen log and fungi | offline | `tre.bracket-fungi-on-moss-bark` (35), `tre.moss-on-bark-patch` (37) | fungi specimen at (1167,449) is a runtime sprite |
| 12 | Bank stones | offline | `mas.rock-face-moss` (19), `mas.boulder-lichen-orange` (38), `mas.river-pebbles-mixed` (41) | **no standing stones in the painting** |
| 13 | Stream and cascade | runtime | `wat.cascade-moss-rocks-a` (30), `wat.cascade-rocks-a` (49), `wat.cascade-moss-rocks-b` (50) | animated by woodwater.mjs from plate pigment; sheet water is brighter blue |
| 14 | Pool and reflections | runtime | `wat.pool-sunset-glint` (88), `wat.pool-glint-reflection` (101), `wat.water-calm-bands-b` (141), `wat.pool-reflection-layers` (169) | pool outline, ripple origin, dive entry (1211,640) protected; **dark green reflections missing** |
| 15 | Lily pads (new element) | offline | `wat.lily-pads-flowers` (98) | not in the painting; owner decision only |

Missing materials that prevent a convincing refinement are listed in [../README.md](../README.md): oak leaves and litter, dappled light, dark forest water, dark humus, curved limb bark.
