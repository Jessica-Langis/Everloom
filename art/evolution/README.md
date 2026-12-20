# 10A artwork handoff

Start with [cells.tsv](cells.tsv). The four WebPs are offline candidates only.
The existing people, field and history atlases remain authoritative for shipped art.
No changes to landmark registration, runtime, saves, build or service worker.

## Provenance and reproduction

20 accessible uploads, 13 distinct ZIPs by SHA-256, 85 PNG occurrences,
56 distinct PNGs. [inventory.json](inventory.json) maps archive digests to every
filename occurrence and member hash. Follow historySource for the 39 exact
matches already surveyed in [history](../history/README.md), including the
people and field sources. The 17 new sheets have numeric IDs 0 through 16.
Both Medieval Merchant Animation Sprite Sheet-1 ZIPs (original and Copy)
exceeded the 32 MiB transfer cap. Neither archive was hashed. Mason contains
the ledger-matching Merchant 1 PNG and Shepherd contains Renaissance Merchant
Market 5. Additional contents of those two unavailable archives are unknown.

Keep originals in the external library. No source files are written by preparation.
From the root run `python art/evolution/prepare.py ../attachments` with one
copy of each of the 13 distinct ZIPs under that directory. Use Pillow 13.0.0,
NumPy 2.3.5 and SciPy 1.17.0. The first survey preserves upload multiplicity.
Rebuild checks the archive and sheet digest sets. The committed derivatives
and coordinates suffice for selection without the ZIPs.

## Registration

Each sNN.III identifies sheet NN and its zero-based connected component III.
[selection.txt](selection.txt) records reviewed groups and explicit frame order.
Ranges include both ends. The extractor isolates eight-connected alpha above
80 (161 on mills and 165 on caravans to remove haze), discards detached marks
under 500 pixels, and rescales surviving alpha. Fine reins, dust, stray tools
and detached highlights may be lost. [rejected.json](rejected.json) gives
98 excluded components with reasons and bounds. Every other component has
one row in cells.tsv. Source boxes are exclusive xyxy, atlas rectangles xywh
from top left. Use task to select the atlas in [atlases.json](atlases.json).
Source scale is 5/8 for sheets 07–12 and 15, otherwise 1/2, rounded per axis.
Allow three transparent pixels on all sides. Start with lower centre for ground
contact. Workstations, mounts and loads require individual contact offsets.
Use the hub for sails and surveyed corners for wall pieces.

## Assignment map

These are candidate matches for the [21 IDs and viewpoints](../ARCHITECTURE.md).
Group order describes variants. It does not assign condition thresholds.

| Task | Registry targets or activity | Sheets and groups | Constraints |
|---|---|---|---|
| 10B | fold.cottage, village.one, village.two, village.bank | 00 roof through door, 14 house and components, 16 dormer, beam, arch | Match pitch, flue and door. Whole houses are references until aligned. |
| 10B | keep.tower, keep.turret, keep.curtain, keep.gate | 02 tower, roof, curtain, battlements, gate, 16 arch | Preserve existing animated flags and skyline. |
| 10B | fold.mill, valley.mill, valley.windmill | 01 watermill, base, shaft, windmill, sails | Wheel variants include masonry and water. Need isolated wheel and backing. |
| 10B | fold.crossing, valley.crossing, village.crossing | 03 abutment, 16 arch | Full spans carry painted water. Require native deck masks. |
| 10B | lists.gallery, lists.rail, lists.approach, lists.fence | 04 gallery, bench, rail, approach, 03 fence, 14 fence | Check seat spacing and cloth overlap. |
| 10B/C | fold.garden, keep.garden, fold.lane | 02 garden, 03 gate, gardenWall and lane, 06 lane | Survey stone edges and perspective. |
| 10C | Fields and inherited remains | 05 fallow, cultivation, bed, plot, implements, growth, ruin, 06 foundations, well and shells, 13 remnant | Keep inherited stones during recovery. No approved new well site. |
| 10D | Patrols, arrivals, departures and work | 07 guards, runners and heralds, 08 migration, 09 daily life, 10 pack transport, 11 household and trades | Use population identities. Groups can contain multiple people. Gate attendants need clean separation. |
| 10E | Scheduled work only | 12 timber, stone, roof, smith and clearing, 13 scaffold and supplies, 14 mixed repairs, 15 trades and gardening, 16 scaffold and stock | Some stations include fixed embers or scenery. Use only with matching job and footing. |
| 10F | All four atlases | 350 architectural, 113 reclamation, 414 people and transport, 293 rebuilding | Review shadows, contrast, clipping, occlusion, cadence and concurrent loads at actual scale. |

## Review evidence and limits

Reviewed extracted silhouettes on muted green and sampled final WebPs on dark
ground. Retained painted textures for small-scale use. Dense outlines on ruins
and small figures need a distance check before any close use. Collapse masks,
clean backgrounds, registration across views and owner review remain open.
Do not place people in Ancient Grove, Ancient Spring, Ocean or Sunken Sanctuary.

[sequences.json](sequences.json) orders 74 poses in 17 motion studies. Heights
are source pixels. Adjacent and seam scores measure intersection over union of
ground-centred alpha silhouettes. This caught a joined family in the father row.
Removed that frame, a mounted turn and a sack stop from movement lists.
The sprint has the weakest adjacent overlap (0.478). Check stride and seams
visually before looping. Other groups are stills or variants, including the
changing family composition, bending elder and different pack loads.
No animation timing, route, job trigger or loop is approved here.

WebP quality 89 with verified lossless alpha. Combined 4,516,000 bytes on disk,
26.35 MiB decoded RGBA before overhead. No runtime cost added. Select only
needed cells for a future build. Run `python art/evolution/verify.py` without
the archives to verify the handoff.

## 10B use

Ten cells were copied (cropped, feathered) into the shipped history atlas by `integrate_10b.py`. Rejections and gaps are in the [10B ledger](../ARCHITECTURE.md#10b--architectural-evolution-ledger). The four candidate atlases are unchanged.

## 10D.2 ledger (migration and transport)

Packed by [integrate_10d2.py](integrate_10d2.py) into `art/people/migrants.webp` and `migrant-cells.mjs`. Used: s08.006-009 family (seam .87), s08.002/000/004/005 father, s08.032-036 mother, s08.010/012/011/015/013 porter, s08.019-021 wagon (seam .84), s08.026/027/025 hand cart (seam .73), s10.005/007/008/009 bay pack horse (.73), s10.010-012 grey pack horse (.80). Scale k is 1.0 for every group (father body height 64, same 5/8 sheet scale). No cycle is approved by 10A for wagon, cart or pack cells; they loop only because adjacent and seam overlap are at least .6 in this pass. Rejected: s08.022-023 shortened wagons, s08.047-050 joined loading scenes, s08 unload, child, elder and handler stills, s08.073/071/076/074/072/068 pack horse poses (adjacent .62), s10 cart 43-48 (adjacent .57), s10 market and wagon mattes, riders, herd, workers.

## 10D.3 ledger (everyday and castle life)

Packed by [integrate_10d3.py](integrate_10d3.py) into `art/people/civic.webp`: s11.011-014 sack carrier (adjacent .87 .77 .84, seam .88), s11.039/040/037/038 basket servant (seam .70), s11.049/047/050/048 lord (.85), s11.052-055 lady (.82). Each group is scaled by its own body height (k .94 to 1.06). Rejected: s11 shepherd with flock (seam .52; the shepherd with flock already exists in people.webp), s09 carriers (two different people mixed), s11 millstone, stable, stable care, market and servant stand cells (fixed scenery or paired animals), court and vista cells, s12 smith (baked-in embers, 10E). Scale calibration for old cells is in `engine/scale.mjs`; the 10D.2 wagon and pack groups were re-scaled in `integrate_10d2.py` (K table).


## 10E artwork ledger

`integrate_10e.py` packs `art/people/works.webp` (512 x 964, lossless) from the committed 10E atlas only; no archive was re-extracted. Scale: workers from a standing or walking reference of the same sheet (sheet 12 `stoneWalk`, sheet 15 `stand15`); props by height in adults.

Used (sheet.component): stoneWalk 12.017-020; rubbleBarrow 12.041, 043, 044; brushClear 12.071, 072, 074, 073; weed 15.070, 071, 072, 067, 065; stand15 15.048; timberWalk 12.002, 003, 005, 006; sackWalk 12.039, 042, 040; sawWork 12.004, 008, 009; ladderUp 12.029, 028, 027, 026, 030; masonLay 12.024, 025, 023, 021, 022, 016; masonTap 15.019, 017, 018 (packed, not yet routed); benchWork 15.005, 007, 008, 009; beamWalk 15.002, 003, 006, 004 (packed, not yet routed); props scaffold 16.045, scaffoldTarp 13.004, timberStack 13.045, tileStack 13.049, stoneCart 13.025, crates 16.062, barrel 16.067, barrow 13.029 (packed, unused), hoist 13.007 (packed, unused).

Rejected, not adapted: whole-building scaffolds with baked masonry or arches (13.000-002, 14.001, 16.044, 16.046); roofer cells with a painted roof section (12.031-037, 15.026-034); smith, forge and anvil cells (baked fire or fixtures); stock, market and bench-with-millstone cells; sheet 14 figures (half-scale, small, not needed). Still needed: clean empty-handed walk cycles, a carrier return pose, collapse or breach art (none supplied), Homestead restoration plates (10G).
