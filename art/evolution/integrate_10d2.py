"""10D.2: pack the sheet 08 and 10 cells used by migration and transport into art/people/migrants.webp.

Run from the repository root:  python art/evolution/integrate_10d2.py
Same conventions as integrate_10d1.py. Reference scale for all groups is the
father (one figure) (same 5/8 sheet scale), so wagons, carts and pack animals keep the
proportion they have on the sheet. Selected for adjacent overlap >= .6 and seam >= .6.
Rejected: joined loading scenes, wagon/market mattes, cart group s10 43-48 (adjacent .57),
unpack, child sprints, elder bends, standing handlers (no cycle).
"""
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location('i1', Path(__file__).with_name('integrate_10d1.py'))
i1 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(i1)

GROUPS = {
    'kinFamily': (['s08.006', 's08.007', 's08.008', 's08.009'], 'move', 'kinFather'),
    'kinFather': (['s08.002', 's08.000', 's08.004', 's08.005'], 'move', None),
    'kinMother': (['s08.032', 's08.033', 's08.034', 's08.035', 's08.036'], 'move', 'kinFather'),
    'kinPorter': (['s08.010', 's08.012', 's08.011', 's08.015', 's08.013'], 'move', 'kinFather'),
    'haulWagon': (['s08.019', 's08.020', 's08.021'], 'move', 'kinFather'),
    'haulCart': (['s08.026', 's08.027', 's08.025'], 'move', 'kinFather'),
    'packBay': (['s10.005', 's10.007', 's10.008', 's10.009'], 'move', 'kinFather'),
    'packGrey': (['s10.010', 's10.011', 's10.012'], 'move', 'kinFather'),
}
if __name__ == '__main__':
    i1.build(GROUPS, 'migrants', 'migrant-cells', 'migrantCells', '08')
