"""Pack the two supplied tournament sheets. Run from the repo root with Pillow and numpy."""
from pathlib import Path
import hashlib
import numpy as np
from PIL import Image
dest=Path(__file__).resolve().parent
library=dest.parents[2]/'Everloom Art Library'/'New'
def sheet(name,prefix):
    source=library/name
    if not hashlib.sha256(source.read_bytes()).hexdigest().startswith(prefix):
        raise ValueError('Sheet revision changed: '+name)
    return Image.open(source).convert('RGBA')

crowd=sheet('Medieval Tournament Spectator Sprite Sheet-2.png','2cdec43f97c96f6fa66a')
riders=sheet('Painterly Knight Horse Sprite Sheet-3.png','edbe93bf45a259ab604d')
# Two team strips, then eight seated figures. Neutralize paper haze, leaving
# a soft edge. All four poses per team use the same lane and ground line.
atlas=Image.new('RGBA',(1024,768))
def key(im,low,high):
    a=np.array(im)
    a[:,:,3]=np.clip((a[:,:,3].astype(float)-low)*255/(high-low),0,255)
    return Image.fromarray(a)
poses=[(25,249,287,453),(572,246,838,442),(1108,246,1364,442),(1649,246,1898,447),
       (42,4,286,225),(310,4,549,225)]
for i,(x,y,r,b) in enumerate(poses):
    red=key(riders.crop((x,y,r,b)),110,218)
    # Dye cloth and plume only. Keep warm gold trim and the silver horse.
    a=np.array(red).astype(float)
    R,G,B=a[:,:,:3].copy().transpose(2,0,1)
    blend=np.clip((R-G-22)/35,0,1)*np.clip((R-B-34)/37,0,1)*np.clip((34-(G-B))/19,0,1)
    dye=np.stack([B*.69+6,G*.85+R*.23,R*.93+16],axis=2)
    a[:,:,:3]+=(dye-a[:,:,:3])*blend[:,:,None]
    for j,pose in enumerate([red,Image.fromarray(np.clip(a,0,255).astype('uint8'))]):
        # Preserve aspect and baseline. The bottom row pairs two quiet poses per team.
        pose.thumbnail((256,192),Image.Resampling.LANCZOS)
        left,top=(256*i,192*j) if i<4 else (256*(2*j+i-4),576)
        atlas.paste(pose,(left+(256-pose.width)//2,top+192-pose.height))
for i,(l,t,r) in enumerate([(11,706,130),(132,705,234),(235,705,335),(336,686,437),
                            (466,710,563),(565,709,657),(659,709,746),(747,689,835)]):
    actor=key(crowd.crop((l,t,r,880)),49,212)
    # Suppress bench overhang at the crop boundaries.
    actor.thumbnail((115,184),Image.Resampling.LANCZOS)
    atlas.paste(actor,(128*i+(128-actor.width)//2,576-actor.height))
atlas.save(dest/'lists.webp',lossless=True,method=6)
