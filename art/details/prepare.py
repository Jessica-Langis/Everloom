"""Optional offline extraction from the owner board. Pillow, NumPy and SciPy."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import label, binary_fill_holes

out=Path(__file__).resolve().parent
shared=out.parents[2]/'Everloom Art Library'/'Shared'
source=Image.open(next(shared.rglob('Everloom Living Canvas Animation Sheets.png'))).convert('RGB')
atlas=Image.new('RGBA',(512,64*4))

def cell(row,index,rect,width,height,base=False):
    rgb=np.array(source.crop(rect),dtype=float)
    # Estimate the printed paper at each column. Keep the connected subject
    # and its dark interior, discarding ground flecks and adjacent lettering.
    paper=np.median(np.concatenate((rgb[0],rgb[-1],rgb[:,0],rgb[:,-1])),axis=0)
    dist=np.linalg.norm(rgb-paper,axis=2)
    ids,n=label(dist>23,np.ones((3,3)))
    body=ids==(np.argmax(np.bincount(ids.ravel())[1:])+1)
    alpha=np.clip((dist-14)/24,0,1)*body
    alpha[binary_fill_holes(body)&~body]=1
    im=Image.fromarray(np.dstack((rgb,alpha*255)).astype('uint8'))
    im=im.crop(im.getbbox())
    if not width:width=round(height*im.width/im.height)
    im=im.resize((width,height),Image.Resampling.LANCZOS)
    atlas.paste(im,(index*64+(64-width)//2,row*64+(62-height if base else (64-height)//2)))

# Front three-quarter arc, closest to profile first. Drop the rear view.
for row,(y,b,x) in enumerate([(149,202,[331,365,402,441,480,524]),
                               (312,366,[337,368,402,442,480,524]),
                               (479,533,[337,366,403,442,480,525])]):
    for i in range(5):
        j=4-i
        cell(row,i,(x[j],y,x[j+1],b),[37,31,27,24,21][i],51,True)
    if row<2:
        for i,(l,r) in enumerate([(795,836),(751,791)]):
            cell(row,5+i,(l,y+9,r,b-4),50,37,True)
def save(name):
    atlas.save(out/(name+'.webp'),lossless=True,method=5)

# Walking, head-on pivot and braking wings. Retain the existing larger
# detailed preening, fishing and flight cells.
for i,(l,r) in enumerate([(1116,1162),(1170,1212),(1426,1475),(1476,1523),(1322,1373),(1374,1425)]):
    cell(3,i,(l,182,r,233),41,45,True)
cell(3,6,(1436,309,1469,365),20,47,True)
cell(3,7,(1425,375,1472,426),52,49,True)
save('details')

atlas=Image.new('RGBA',(512,64*9))
def line(row,y,bounds,limits,w,h,base=False):
    for i,(l,r) in enumerate(zip(limits,limits[1:])):
        cell(row,i,(l,y,r,bounds),w,h,base)
line(0,771,795,[34,84,131,174,216,255,298,339],48,17)
line(1,814,829,[62,102,141,181,223],30,11)
line(2,850,871,[35,84,129,172,217,260,297,341],42,16)
line(3,769,797,[358,410,462,513,564,613,663],45,21,True)
line(4,821,846,[366,416,466,518,567,615,657],33,19,True)
line(5,613,637,[595,652,707,762,818,875,934],56,19)
line(6,610,638,[1024,1078,1132,1187,1243,1299,1354,1410],56,22)
line(7,936,981,[742,785,824,862,902,942,982],36,33)
line(8,936,987,[1231,1277,1325,1371,1416,1460],43,32,True)
save('visiting')
