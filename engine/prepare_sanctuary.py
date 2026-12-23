"""Rebuild the Sanctuary atlas from approved transparent paintings."""
from pathlib import Path
import json
import numpy as np
from PIL import Image
from scipy import ndimage

root = Path(__file__).resolve().parents[1]
background, one, three, two = sorted((root/'reference/sanctuary').glob('*.png'))
dest = root/'art/depths'
Image.open(background).save(dest/'ruins.webp', quality=98, method=6)
atlas = Image.new('RGBA',(1536,2048))
cells = {}
x = y = row = 0
# component, name, natural height in survey units, tip excursion
for file, selections in [
    (two, [(1,'broad',285,15),(5,'ribbon',185,13),(3,'narrow',152,11),
           (86,'fan',52,1.4),(102,'anemone',33,1.6),(92,'ledge',65,0),
           (115,'dollar',10,0),(125,'boulder',49,0)]),
    (one, [(2,'kelp',221,13),(4,'weed',128,9),(26,'shoot',55,4),
           (55,'plate',45,0),(57,'tubes',39,0),(69,'star',19,0),
           (61,'shell',11,0),(44,'hard',40,0)]),
    (three, [(91,'grass',32,2),(95,'meadow',25,1.5),(33,'soft',39,.8),
             (208,'arch',46,0)])]:
    pixels = np.array(Image.open(file))
    alpha = pixels[:,:,3]
    labels,_ = ndimage.label(alpha > 110)
    boxes = ndimage.find_objects(labels)
    for index,name,height,flex in selections:
        # A faint bridge connects both arches on sheet 3.
        if name=='arch':
            labels,_ = ndimage.label(alpha > 165)
            boxes = ndimage.find_objects(labels)
        ys,xs = boxes[index-1]
        region = slice(ys.start-3,ys.stop+3),slice(xs.start-3,xs.stop+3)
        tile = pixels[region].copy()
        mask = ndimage.binary_dilation(labels[region]==index,iterations=2)
        tile[:,:,3] = np.where(mask,np.clip((tile[:,:,3].astype(float)-34)*255/221,0,255),0)
        sprite = Image.fromarray(tile)
        w,h = sprite.size
        if x+w>1536:
            x,y,row = 0,y+row,0
        assert y+h<=2048 and not tile[[0,-1],:,3].any() and not tile[:,[0,-1],3].any()
        atlas.paste(sprite,(x,y))
        cells[name]=[x,y,w,h,height,flex]
        x+=w
        row=max(row,h)
bubble=Image.open(one).crop((1417,22,1452,57))
bubble.putalpha(bubble.getchannel('A').point(lambda a: a if a>15 else 0))
atlas.paste(bubble,(x,y))
cells['bubble']=[x,y,35,35,5,0]
atlas.crop((0,0,1536,y+row)).save(dest/'reef.webp',quality=96,method=6)
(root/'engine/reef.mjs').write_text('// Atlas x, y, width, height, survey height, tip travel. Bottom centre roots.\nexport const reefCells='+json.dumps(cells,indent=1).replace('[\n  ','[').replace(',\n  ',',').replace('\n ]',']')+'\n')
