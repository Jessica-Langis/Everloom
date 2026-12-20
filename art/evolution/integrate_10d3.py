"""10D.3: pack the sheet 11 cells used by everyday and castle life into art/people/civic.webp.

Run from the repository root:  python art/evolution/integrate_10d3.py
Same conventions as integrate_10d1.py; each group is scaled by its own body height
(characters are framed independently). Selected for adjacent and seam overlap >= .6
(sequences.json for the walks, computed for millCarry: .87 .77 .84, seam .88).
Rejected: shepherd walk with flock (adjacent .55 and .53, seam .52), carriers that mix two
people (s09.033-041), stable, stable care and market cells (scenery or paired animals baked in),
servant stations with stone stands, miller stations with a fixed millstone, court and vista cells.
"""
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location('i1', Path(__file__).with_name('integrate_10d1.py'))
i1 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(i1)

GROUPS = {
    'millCarry': (['s11.011', 's11.012', 's11.013', 's11.014'], 'move', None),
    'servantWalk': (['s11.039', 's11.040', 's11.037', 's11.038'], 'move', None),
    'lordWalk': (['s11.049', 's11.047', 's11.050', 's11.048'], 'move', None),
    'ladyWalk': (['s11.052', 's11.053', 's11.054', 's11.055'], 'move', None),
}
if __name__ == '__main__':
    i1.build(GROUPS, 'civic', 'civic-cells', 'civicCells', '11')
