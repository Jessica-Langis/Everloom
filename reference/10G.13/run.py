import sys; sys.path.insert(0, 'reference/10G.13')
import refine, plates
from PIL import Image
key = sys.argv[1]; out = sys.argv[2]
src, regs = plates.PLATES[key]
im, rep = refine.refine(src, regs); im.save(out); print(rep)
