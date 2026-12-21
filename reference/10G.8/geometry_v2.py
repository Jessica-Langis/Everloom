"""Ancient Grove repaint (10G.8): the geometry the engine now uses on art/acrylic/hollow.webp, in native 1671 x 941 pixels
unless noted. Every string below is also asserted to be present in the engine source by check.py, so this record cannot drift."""
POOL = 'M665 600L870 594L1100 604L1310 606L1470 612L1560 632L1671 652V740L1560 754L1490 766L1380 760L1290 764L1200 772L1130 748L1100 738L1030 738L1000 752L950 745L920 727L800 703L670 683Z'
FALL_STREAKS = 'M1148 490L1150 584M1176 488L1182 592M1205 482L1212 595M1228 484L1236 596M1268 490L1272 584'
SLOTS = {  # art/grove/layers.mjs
    'deer': 'M870 368H1120L1105 425L1080 442L1040 446L990 446L930 446L880 436Z',
    'nest': 'M402 188L440 184Q462 206 446 230L412 234L400 212Z',
    'squirrel': 'M470 20H900V130L470 170ZM370 520H770L850 740L370 700Z',
    'owl': 'M520 100H1671V700H640L585 650L540 590L515 500L505 400L510 300L525 200Z',
    'frog': 'M790 600H1210V740L960 748L930 752L790 735Z',
    'butterfly': 'M420 600H800V860H420Z',
    'dragonfly': 'M650 500H1671V760H960L900 730L800 705L650 690Z'}
PLANTS = {'brackets': (1400, 395), 'fern': (231, 875), 'twig': (938, 94), 'seedling': (592, 772)}   # fern/twig/seedling unchanged
RIPPLE = (1215, 614)
LANDMARKS = [  # (label, old, new, note)
    ('Hollow oak knot / nest slot centre', (285, 175), (425, 210), 'spiral knot with dark hole; the tit rises from it'),
    ('Fern attachment', (231, 875), (231, 875), 'unchanged: lands in the lower-left ferns'),
    ('Twig attachment', (938, 94), (938, 94), 'unchanged: at the foot of the oak limb among leaves'),
    ('Seedling attachment', (592, 772), (592, 772), 'unchanged: leaf-litter floor beside the root'),
    ('Bracket fungi attachment', (1167, 449), (1400, 395), 'moved onto the mossy top of the fallen log (the old spot is now the lip rocks beside the fall)'),
    ('Owl perch root', (666, 498), (700, 680), 'upper edge of the raised root at the pond (the old spot is now forest floor)'),
    ('Pond ripple origin', (1060, 569), (1215, 606), 'foot of the central curtain'),
    ('Dive entry to Ancient Spring', (1211, 640), (1211, 640), 'unchanged [580,306] u800: open water 40 px below the splash'),
]
WATERFALL = {'upstream_lip_y': (462, 472), 'curtains_x': [(1142, 1150), (1160, 1200), (1200, 1245), (1255, 1285), (1290, 1300)], 'lip_y': (478, 490), 'foot_y': (585, 605), 'overall_x': (1100, 1310)}
ROOT_EDGE = 'y = 622 + .27 (x - 474)   (art/animals/visitors.mjs rootEdge; same line in engine/succession.mjs burial)'
LIMB_EDGE = 'y = 118 - .12 (x - 510)   (art/animals/visitors.mjs limbEdge)'
# engine strings that must be present (file, text)
SOURCE_ASSERTS = [
    ('art/grove/layers.mjs', POOL), ('art/grove/layers.mjs', FALL_STREAKS), ('art/grove/woodwater.mjs', POOL),
    *[('art/grove/layers.mjs', f"{k}:'{v}'") for k, v in SLOTS.items()],
    ('art/grove/layers.mjs', 'brackets:[3,315,290,1400,395,.061,0]'), ('art/grove/layers.mjs', 'c.ellipse(1215,614,90*ripple,12*ripple,0,0,2*Math.PI)'),
    ('art/grove/owl.mjs', 'const rootX=700,rootY=680'), ('art/animals/frog.mjs', 'ground=714+(bank-864)*.3'),
    ('art/animals/dragonfly.mjs', 'const reedX=1545,reedY=712'), ('art/animals/visitors.mjs', 'c.translate(425,257-19*bird.lift)'),
    ('art/animals/visitors.mjs', 'export const rootEdge=x=>622+.27*(x-474)'), ('art/animals/visitors.mjs', 'export const limbEdge=x=>118-.12*(x-510)'),
    ('engine/succession.mjs', 'y:622+.27*(paw-474)'), ('engine/navigation.mjs', "['Falls through the leaves',575,235,.19]"),
    ('engine/underwater.mjs', 'water:{entry:[580,306]'),
]
