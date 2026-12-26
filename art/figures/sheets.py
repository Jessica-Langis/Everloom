"""Cut single poses from the owner's library sheets."""
from PIL import Image
import numpy as np

SHEETS={
 'creel':('New/Bearded Creel Carrier Walk Cycle.png',0),
 'fishers':('New/Maritime Fishermen Action Sprite Sheet-4.png',0),
 'smith':('New/Renaissance Blacksmith Animation Sprite Sheet-2.png',105),
 'flock':('New/Painterly Shepherd and Sheep Sprite Sheet-2.png',105),
 'heron':('Shared/Wildlife/Heron/Painterly Heron Animation Sprite Sheet.png',40),
}

def shapes(mask):
    """Connected shapes by flood fill, as lists of pixel coordinates."""
    todo=set(zip(*(a.tolist() for a in np.nonzero(mask))))
    while todo:
        stack=[todo.pop()]; found=[]
        while stack:
            y,x=stack.pop(); found.append((y,x))
            for q in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if q in todo: todo.remove(q); stack.append(q)
        yield found

def poses(lib,name,least=1500):
    """Poses in reading order: rows top to bottom, then left to right."""
    path,floor=SHEETS[name]
    rgba=np.array(Image.open(lib/path).convert('RGBA'))
    if floor:                       # these sheets carry a soft haze around each pose
        rgba[:,:,3]=np.clip((rgba[:,:,3].astype(float)-floor)*1.7,0,255)
    found=[]
    for pixels in shapes(rgba[:,:,3]>60):
        if len(pixels)<least: continue
        ys,xs=(np.array(a) for a in zip(*pixels))
        tile=rgba[ys.min():ys.max()+1,xs.min():xs.max()+1].copy()
        keep=np.zeros(tile.shape[:2],bool); keep[ys-ys.min(),xs-xs.min()]=True
        tile[:,:,3]*=keep
        found.append((xs.min(),ys.min(),Image.fromarray(tile)))
    found.sort(key=lambda f:f[1]+f[2].height)
    rows=[]
    for f in found:
        bottom=f[1]+f[2].height
        if rows and bottom-rows[-1][0]<45: rows[-1][1].append(f)
        else: rows.append((bottom,[f]))
    return [[f[2] for f in sorted(row,key=lambda f:f[0])] for _,row in rows]
