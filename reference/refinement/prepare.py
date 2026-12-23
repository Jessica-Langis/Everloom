"""Run from repository root. Keep original survey plates as immutable inputs."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import json
out=Path('art/refined')
def borrow(im,points,dx,dy,radius=2):
    mask=Image.new('L',im.size)
    ImageDraw.Draw(mask).polygon(points,255)
    im.paste(im.crop((dx,dy,dx+im.width,dy+im.height)),(0,0),mask.filter(ImageFilter.GaussianBlur(radius)))

def repair(im,key):
    if key in ('whole','panorama'):
        borrow(im,[(1069,227),(1078,212),(1127,213),(1128,241),(1068,245)],-4,32)
    elif key=='kingdom':
        # Tree line behind the gables. No keep pixels or roof peaks in this mask.
        borrow(im,[(321,295),(338,295),(346,329),(358,340),(356,397),(346,398),(342,410),(331,410),(324,389),(315,383),(305,383),(305,343),(316,332)],66,-17,1.2)
    else:
        borrow(im,[(1516,200),(1589,187),(1602,229),(1517,235)],-94,11)
sources={key:f'art/acrylic/{key}.webp' for key in ('whole','panorama','kingdom')}
sources.update(fold='gallery/fold.png',**{k:f'engine/{k}.webp' for k in ('spring','autumn','winter')})
for key,path in sources.items():
    im=Image.open(path).convert('RGB')
    repair(im,key)
    im.save(out/(key+'.webp'),quality=95,method=4)
