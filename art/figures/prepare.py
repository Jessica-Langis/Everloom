"""Rebuild the worker, flock and heron atlases from the owner's library sheets.

Each pose keeps the footing and size of the atlas it replaces, so no scene
coordinate changes. Run from the repository root:
    python art/figures/prepare.py "<Everloom Art Library>"
"""
from pathlib import Path
from hashlib import sha256
from statistics import median
import json, sys
from PIL import Image
from sheets import SHEETS, poses

here=Path(__file__).parent; art=here.parent; lib=Path(sys.argv[1])
OLD={'creel':art/'worksites/creel.webp','fishers':art/'worksites/fishers.webp',
     'flock':art/'worksites/flock.webp','heron':art/'journeys/wader.webp'}
CELL={'creel':(128,104),'fishers':(128,104),'flock':(128,104),'heron':(150,160)}
# Atlas cell -> (row, column) on the library sheet; each list shares one scale.
PICK={
 'creel':[{i:(0,i) for i in range(8)}],
 'fishers':[{i:(i//4,i%4) for i in range(8)},{8+i:(2,i) for i in range(4)},{12+i:(3,i) for i in range(3)}],
 'flock':[{0:(3,0),1:(3,1),2:(1,3)},
          {3:(4,0),4:(4,1),5:(4,3),6:(4,4),7:(4,7),8:(4,9),9:(4,11),10:(5,0),11:(5,6)}],
 'heron':[{0:(4,0),1:(4,11),11:(4,8)},{2:(1,1),3:(1,5),4:(1,7),5:(1,9)},
          {6:(2,3),7:(2,5),8:(3,3),9:(3,1),10:(3,9)}],
}
for name,groups in PICK.items():
    sheet=poses(lib,name)
    old=Image.open(OLD[name]).convert('RGBA'); w,h=CELL[name]
    atlas=Image.new('RGBA',old.size,(0,0,0,0))
    for group in groups:
        boxes={i:old.crop((i*w,0,(i+1)*w,h)).getchannel('A').point(lambda a:255 if a>60 else 0).getbbox() for i in group}
        scale=median(((b[2]-b[0])*(b[3]-b[1])/(sheet[r][c].width*sheet[r][c].height))**.5
                     for i,(r,c) in group.items() for b in [boxes[i]])
        if name=='heron' and 3 in group:
            # Feeding poses share a row with an upright bird; size them by it,
            # not by their own low outlines.
            stand=old.crop((0,0,w,h)).getchannel('A').point(lambda a:255 if a>60 else 0).getbbox()
            scale=(stand[3]-stand[1])/sheet[1][0].height
        for i,(r,c) in group.items():
            pose=sheet[r][c]; b=boxes[i]
            im=pose.resize((max(1,round(pose.width*scale)),max(1,round(pose.height*scale))),Image.Resampling.LANCZOS)
            cell=Image.new('RGBA',(w,h),(0,0,0,0))
            cell.paste(im,(round((b[0]+b[2]-im.width)/2),b[3]-im.height))
            atlas.paste(cell,(i*w,0))
    atlas.save(here/(name+'.webp'),quality=92,method=6)
    print(name,atlas.size,(here/(name+'.webp')).stat().st_size)
(here/'sources.json').write_text(json.dumps(
    {SHEETS[n][0]:sha256((lib/SHEETS[n][0]).read_bytes()).hexdigest() for n in PICK},indent=2)+'\n')
