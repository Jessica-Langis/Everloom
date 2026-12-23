"""Crop identical native rectangles from both packaged renderer captures."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import sys

out=Path(sys.argv[1])
files=[Image.open(out/(name+'.jpg')) for name in ('before','after')]
panels=out/'comparisons'
panels.mkdir(exist_ok=True)
font=ImageFont.truetype('DejaVuSans.ttf',18)
title=ImageFont.truetype('DejaVuSerif.ttf',26)
regions={'Full panorama':(0,0,1920,1080),'Foreground meadow':(0,680,1920,1080),
         'Ancient Grove':(545,201,1190,501),'Homestead':(346,463,900,704),
         'Coastline':(0,270,474,530),'Kingdom and bridges':(1145,252,1706,611),
         'Tournament Grounds':(1470,370,1850,531),'Mountains and sky':(0,0,1920,382),
         'Rivers and streams':(20,401,1860,700),'Mill and riverbank':(189,407,685,623),
         'Eastern river':(1237,450,1807,690),'Rolling hills':(511,391,1160,621)}
for name,box in regions.items():
    w,h=box[2]-box[0],box[3]-box[1]
    proof=Image.new('RGB',(w+32,2*h+157),'#142729')
    d=ImageDraw.Draw(proof)
    d.text((16,12),name,font=title,fill='#fff4d8')
    for i,im in enumerate(files):
        y=53+i*(h+46)
        d.text((16,y),['BEFORE','AFTER'][i],font=font,fill='#b4d6c6')
        proof.paste(im.crop(box),(16,y+29))
    proof.save(panels/(name+'.jpg'),quality=96,subsampling=0)
