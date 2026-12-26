"""Pack foreground grasses, flowers and loose leaves from the owner's library sheets.
Run from the repository root: python art/wind/prepare.py "<Everloom Art Library>" """
from pathlib import Path
from hashlib import sha256
import sys, json
import numpy as np
from PIL import Image

def label(mask):
    """Connected shapes by flood fill; returns labels and their bounding slices."""
    labels=np.zeros(mask.shape,int); boxes=[]
    todo=set(zip(*(a.tolist() for a in np.nonzero(mask))))
    while todo:
        stack=[todo.pop()]; found=[]
        while stack:
            y,x=stack.pop(); found.append((y,x))
            for q in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if q in todo: todo.remove(q); stack.append(q)
        ys,xs=zip(*found); n=len(boxes)+1; labels[ys,xs]=n
        boxes.append((slice(min(ys),max(ys)+1),slice(min(xs),max(xs)+1)))
    return labels,boxes

lib=Path(sys.argv[1]); here=Path(__file__).parent
NATURE='New/Painterly Nature Elements Sheet-6.png'
OAK='New/Painterly Oak Foliage Sprite Sheet-1.png'

def pieces(rgba,least):
    labels,boxes=label(rgba[:,:,3]>60)
    out=[]
    for n,(v,u) in enumerate(boxes,1):
        mask=labels[v,u]==n
        if mask.sum()<least: continue
        tile=rgba[v,u].copy(); tile[:,:,3]*=mask
        out.append((u.start,v.start,u.stop-u.start,v.stop-v.start,int(mask.sum()),tile))
    return out

nature=np.array(Image.open(lib/NATURE).convert('RGBA'))
r,g,b=(nature[:,:,i].astype(int) for i in range(3))
paper=np.minimum(np.minimum(r,g),b)
spread=np.maximum(np.maximum(r,g),b)-paper
alpha=np.where(spread<26,np.clip((228-paper)*10,0,255),255)
nature[:,:,3]=alpha
# Grasses, flowering clumps and ferns stand in the lower two rows of the sheet.
plants=[p for p in pieces(nature,2500) if p[1]>p[3]*0 and p[1]+p[3]>800]
plants=sorted(plants,key=lambda p:p[0])[:8]
oak=np.array(Image.open(lib/OAK).convert('RGBA'))
oak[:,:,3]=np.clip((oak[:,:,3].astype(float)-90)*1.8,0,255)
leaves=sorted([p for p in pieces(oak,250) if p[1]>800 and p[2]<110 and p[3]<110],key=lambda p:p[0])[:6]

CELL=192
atlas=Image.new('RGBA',(CELL*8,CELL*2),(0,0,0,0))
for row,group,size in ((0,plants,CELL),(1,leaves,64)):
    for i,p in enumerate(group):
        im=Image.fromarray(p[5]); im.thumbnail((size-4,size-4),Image.Resampling.LANCZOS)
        atlas.paste(im,(i*CELL+(CELL-im.width)//2,row*CELL+CELL-im.height))
atlas.save(here/'breeze.webp',quality=90,method=6)
(here/'sources.json').write_text(json.dumps({n:sha256((lib/n).read_bytes()).hexdigest() for n in (NATURE,OAK)},indent=2)+'\n')
print(len(plants),len(leaves),(here/'breeze.webp').stat().st_size)
