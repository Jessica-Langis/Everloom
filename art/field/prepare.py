"""Offline extraction. Run with Pillow, NumPy and SciPy. Source order is pinned."""
from pathlib import Path
from zipfile import ZipFile
from PIL import Image, ImageOps
from scipy import ndimage
import numpy as np

root=Path(__file__).parent
archive=ZipFile(root/'source.zip')
# Rows are registered separately, sorted by opaque component rather than grid.
# Entries give source pose, target length in pixels and ground-axis fraction.
# A negative length reverses a left-facing original.
rows=[
 (0,[6]*4,[(0,80,.48),(1,84,.47),(2,97,.5),(3,75,.5),(5,80,.48),
            (7,84,.47),(8,99,.5),(10,85,.46),(12,78,.49),(14,83,.46),
            (15,84,.45),(16,81,.46),(18,59,.46),(19,60,.47),(20,72,.43),(21,62,.45)]),
 (6,[6]*3,[(0,80,.48),(1,83,.48),(2,99,.5),(3,74,.5),(5,81,.48),
            (7,86,.47),(8,100,.5),(10,81,.48),(12,83,.45),(13,82,.45),
            (14,60,.45),(15,81,.49),(16,64,.46),(17,57,.5)]),
 (2,[6]*4,[(i,112,.61) for i in range(6)]+[(6,110,.6),(7,109,.6),(8,108,.61),(9,110,.6),(10,112,.6),
            (11,111,.61),(12,111,.61),(13,104,.59),(14,92,.56),(15,55,.5),(21,81,.46),(22,87,.5)]),
 (3,[6,6,7],[(0,79,.46),(1,78,.47),(2,75,.46),(3,70,.45),(4,58,.46),(5,51,.46),
              (8,64,.45),(9,74,.45),(10,74,.45),(11,66,.45),(12,68,.45),(13,57,.47),(14,48,.48),(15,37,.5)]),
 (4,[8,8],[(i,w,.5) for i,w in enumerate([76,75,77,89,96,105,78,75,76,79,97,76,76,78,96,105])]),
 (1,[6]*3,[(i,w,.48) for i,w in enumerate([76,80,83,88,82,78,76,88,95,107,98,80,80,52,77,82,59,57])])
]
tiles=[]
for index,counts,poses in rows:
    image=np.array(Image.open(archive.open(archive.namelist()[index])))
    # The pale rabbit sheet has an opaque white floor and painted shadows.
    alpha=image[:,:,3].astype(float)
    if index==6:
        alpha=np.minimum(alpha,(207.-image[:,:,2])*4)
    labels,_=ndimage.label(alpha>124)
    parts=[(i,x,y) for i,(y,x) in enumerate(ndimage.find_objects(labels),1)
           if (x.stop-x.start)*(y.stop-y.start)>4500]
    assert len(parts)==sum(counts)
    ordered=[]
    for count in counts:
        ordered.extend(sorted(parts[:count],key=lambda p:p[1].start))
        parts=parts[count:]
    for number,length,anchor in poses:
        label,x,y=ordered[number]
        crop=image[y,x].copy()
        body=labels[y,x]==label
        # Discard floating flecks, neutralize edge contamination before reduction.
        mask=ndimage.binary_dilation(body)
        crop[:,:,3]=np.where(mask,np.clip((alpha[y,x]-68)*1.42,0,255),0)
        edge=mask & (crop[:,:,3]<248)
        nearest=ndimage.distance_transform_edt(~ndimage.binary_erosion(body),return_distances=False,return_indices=True)
        crop[edge,:3]=crop[nearest[0][edge],nearest[1][edge],:3]
        a=Image.fromarray(crop)
        if length<0:a=ImageOps.mirror(a)
        a=a.resize((abs(length),round(a.height*abs(length)/a.width)),Image.Resampling.LANCZOS)
        tile=Image.new('RGBA',(144,112))
        left=72-round(anchor*a.width)
        assert left>=2 and left+a.width<=142 and a.height<=107
        tile.paste(a,(left,108-a.height))
        tiles.append(tile)
atlas=Image.new('RGBA',(144*10,112*((len(tiles)+9)//10)))
for i,tile in enumerate(tiles):atlas.paste(tile,(144*(i%10),112*(i//10)))
atlas.save(root/'field.webp',quality=92,method=6)
print(len(tiles),'registered poses')
