"""10E: pack the sheet 12-16 cells used by construction and restoration into art/people/works.webp.

Run from the repository root:  python art/evolution/integrate_10e.py
Same packer and conventions as integrate_10d1.py (no resampling, ground = bottom edge,
pivot from silhouette). Every worker group takes its scale from a standing or walking
reference of the same sheet (`ref`), never from its own bent-over silhouette, so a
stooping worker and a walking one stand at the same adult height.
Rejected here (baked-in scenery or fixtures): forge and smith cells, roofers with a
painted roof section, tool benches with a fixed millstone, stock and market shelves.
"""
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location('i1', Path(__file__).with_name('integrate_10d1.py'))
i1 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(i1)

GROUPS = {
    # increment 1: land clearance
    'stoneWalk': (['s12.017', 's12.018', 's12.019', 's12.020'], 'move', None),
    'rubbleBarrow': (['s12.041', 's12.043', 's12.044'], 'move', 'stoneWalk'),
    'brushClear': (['s12.071', 's12.072', 's12.074', 's12.073'], 'stance', 'stoneWalk'),
    'stand15': (['s15.048'], 'stance', None),
    'weed': (['s15.070', 's15.071', 's15.072', 's15.067', 's15.065'], 'stance', 'stand15'),
}
if __name__ == '__main__':
    i1.build(GROUPS, 'works', 'works-cells', 'worksCells', '12', sheet_file='10E.webp', task='10E')
