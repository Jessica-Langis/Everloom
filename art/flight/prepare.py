"""Optional offline extraction of the flight atlas (Assignment 7A). Pillow, NumPy and SciPy.

Source: Everloom Art Library, Shared/Wildlife/Animation sheets/
"Medieval Bird Flight Sprite Sheet.png" (2172 x 724, cut-out RGBA). Pass an
explicit path as the first argument when the library is elsewhere.
Writes art/flight/flight.webp: six rows of 64 x 48 cells, every subject
facing right, wings in sheet order.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import label

out=Path(__file__).resolve().parent
name='Medieval Bird Flight Sprite Sheet.png'
path=Path(sys.argv[1]) if len(sys.argv)>1 else next((out.parents[2]/'Everloom Art Library'/'Shared').rglob(name))
source=np.array(Image.open(path).convert('RGBA'))
if source.shape[:2]!=(724,2172):raise ValueError('Unexpected flight sheet')
W,H=64,48
# Row, sheet boxes (top, bottom, left, right) from a component survey.
rows={
  'swallow':[(68,171,35,243),(7,173,249,440),(23,176,458,658),(4,166,676,888),(7,168,893,1085),(48,168,1102,1297)],
  'crow':[(211,371,16,284),(176,342,302,546),(164,342,544,789),(175,347,779,1009),(223,369,1017,1253)],
  'owl':[(397,567,4,195),(400,564,215,447),(361,540,424,648),(368,536,651,890),(403,556,904,1125)],
  'hawk':[(363,568,1141,1471),(377,586,1408,1631),(359,543,1630,1920),(390,564,1896,2160)],
  'sparrow':[(61,166,1336,1494),(2,139,1502,1654),(0,144,1662,1811),(8,159,1824,1982),(15,142,1991,2157)],
  'finch':[(620,698,18,151),(607,703,163,284),(597,714,288,419),(576,719,426,562)],
}
atlas=Image.new('RGBA',(W*6,H*len(rows)))
for r,(kind,boxes) in enumerate(rows.items()):
    cut=[]
    for t,b,l,rt in boxes:
        crop=source[t:b,l:rt].astype(float)
        # Keep the largest connected subject only; drop neighbouring slivers
        # and the faint coloured fringe left around the painted cut-out.
        ids,n=label(crop[...,3]>40,np.ones((3,3)))
        body=ids==(np.argmax(np.bincount(ids.ravel())[1:])+1)
        alpha=np.clip((crop[...,3]-40)/170,0,1)*body
        im=Image.fromarray(np.dstack((crop[...,:3],alpha*255)).astype('uint8'))
        cut.append(im.crop(im.getbbox()))
    # One scale per species keeps the wingbeat from pulsing in size.
    k=min(min((W-2)/im.width,(H-2)/im.height) for im in cut)
    for i,im in enumerate(cut):
        im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.Resampling.LANCZOS)
        atlas.paste(im,(i*W+(W-im.width)//2,r*H+(H-im.height)//2))
atlas.save(out/'flight.webp',lossless=True,method=5)
print('rows',list(rows))
