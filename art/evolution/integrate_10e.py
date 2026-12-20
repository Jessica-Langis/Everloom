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
    # increments 2-5: deliveries, staging, residential and infrastructure repair
    'timberWalk': (['s12.002', 's12.003', 's12.005', 's12.006'], 'move', 'stoneWalk'),
    'sackWalk': (['s12.039', 's12.042', 's12.040'], 'move', 'stoneWalk'),
    'sawWork': (['s12.004', 's12.008', 's12.009'], 'stance', 'stoneWalk'),
    'ladderUp': (['s12.029', 's12.028', 's12.027', 's12.026', 's12.030'], 'stance', 'stoneWalk'),
    'masonLay': (['s12.024', 's12.025', 's12.023', 's12.021', 's12.022', 's12.016'], 'stance', 'stoneWalk'),
    'masonTap': (['s15.019', 's15.017', 's15.018'], 'stance', 'stand15'),
    'benchWork': (['s15.005', 's15.007', 's15.008', 's15.009'], 'stance', 'stand15'),
    'beamWalk': (['s15.002', 's15.003', 's15.006', 's15.004'], 'move', 'stand15'),
    # Props: height in adults (1.0 = one standing adult, 64 people units)
    'scaffold': (['s16.045'], 'stance', 2.2),
    'scaffoldTarp': (['s13.004'], 'stance', 2.2),
    'timberStack': (['s13.045'], 'stance', .3),
    'tileStack': (['s13.049'], 'stance', .2),
    'stoneCart': (['s13.025'], 'stance', .75),
    'crates': (['s16.062'], 'stance', .85),
    'barrel': (['s16.067'], 'stance', .5),
    'barrow': (['s13.029'], 'stance', .6),
    'hoist': (['s13.007'], 'stance', 2.0),
}
if __name__ == '__main__':
    i1.build(GROUPS, 'works', 'works-cells', 'worksCells', '12', sheet_file='10E.webp', task='10E')
