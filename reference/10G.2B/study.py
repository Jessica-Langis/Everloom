"""Run here with Pillow, NumPy and SciPy. Only writes review copies."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np
from scipy.ndimage import minimum_filter
from pathlib import Path
import io,time,statistics
root=Path('../..')
hs=root/'art/homestead'
yard=Image.open(root/'study/art/yard.png').convert('RGBA')
yard.alpha_composite(Image.open(hs/'homestead.webp'),(422,51))
a=yard.convert('RGB')
def data(im):return np.asarray(im,dtype='f')
def rgb(x):return Image.fromarray(np.clip(x+.5,0,255).astype('uint8'))
def blur(im,r):return data(im.filter(ImageFilter.GaussianBlur(r)))
# Short strokes sample existing pigment. Limit contrast across boundaries.
def paint(im,dx,dy,n):
    x=data(im)
    mid=blur(im,1)
    line=sum(np.roll(mid,(i*dy,i*dx),(0,1)) for i in range(-n,n+1))/(2*n+1)
    low=blur(im,5)
    pigment=line-low
    tone=pigment.mean(2,keepdims=True)
    return np.clip(.68*(line-x)+.84*pigment+.2*tone*np.array([1,.4,-.4],dtype='f'),-24,24)
x=data(a)
delta=np.zeros_like(x)
def area(points,stroke,gain):
    mask=Image.new('L',a.size)
    ImageDraw.Draw(mask).polygon([(2*u,2*v) for u,v in points],255)
    box=mask.getbbox()
    l,t,r,b=box
    p=(max(l-20,0),max(t-20,0),min(r+20,a.width),min(b+20,a.height))
    l,t,r,b=p
    w=blur(mask.crop(p),5)[:,:,None]/255
    d=delta[t:b,l:r]
    d+=w*(gain*paint(a.crop(p),*stroke)-d)
area([(0,0),(836,0),(836,297),(647,292),(318,240),(300,149),(95,145),(0,277)],(1,1,1),.65)
area([(96,137),(242,117),(280,64),(405,71),(446,0),(535,0),(488,86),(345,109),(295,150)],(2,0,3),.25)
area([(165,168),(296,170),(279,202),(224,188)],(2,0,3),.43)
area([(0,0),(69,0),(80,255),(147,337),(0,329)],(0,2,2),1)
area([(0,360),(166,292),(836,296),(836,470),(0,470)],(1,-2,2),1.12)
area([(606,449),(730,408),(836,403),(836,470)],(2,0,3),.85)
area([(89,251),(300,223),(309,181),(589,52),(680,229),(836,216),(836,283),(93,288)],(1,0,1),.72)
area([(297,184),(360,107),(598,89),(551,171)],(1,-1,2),.92)
area([(427,199),(465,199),(465,278),(427,278)],(0,2,2),.95)
for u,v in [(286,413),(467,552),(556,687)]:
    area([(u,245),(v,230),(v,295),(u,295)],(0,1,1),.55)
delta[:10]=delta[-10:]=0
delta[:,:10]=delta[:,-10:]=0
for i in range(10):
    delta[[10+i,-11-i]]*=i/10
    delta[:,[10+i,-11-i]]*=i/10
plates=[a,rgb(x+.44*delta),rgb(x+delta)]
labels=['A   /   Production','B   /   Subtle','C   /   Acrylic study']
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',21)
def board(name,rows,titles):
    w,h=rows[0][1][0].size
    out=Image.new('RGB',((w+12)*len(titles)+12,54+(h+48)*len(rows)),'#172526')
    draw=ImageDraw.Draw(out)
    for j,title in enumerate(titles):draw.text((15+j*(w+12),13),title,'white',font)
    for i,(caption,images) in enumerate(rows):
        y=54+i*(h+48)
        draw.text((15,y),caption,'#edc487',font)
        for j,img in enumerate(images):out.paste(img,(12+j*(w+12),y+34))
    out.save(name+'.png')
for k,im in zip('ABC',plates):
    im.save(k+'.png')
    sizes=[]
    for q in (77,95):
        f=io.BytesIO()
        im.save(f,'WEBP',quality=q)
        sizes.append(f.tell())
    times=[]
    for _ in range(11):
        start=time.perf_counter()
        Image.open(io.BytesIO(f.getvalue())).load()
        times.append((time.perf_counter()-start)*1000)
    print(k,sizes,statistics.median(times),np.abs(data(im)-x).mean())
board('overview',[('Forgotten Homestead   /   static plates',[im.resize((694,391)) for im in plates])],labels)
board('detail',[(s,[im.crop((u,v,u+250,v+116)).resize((625,290)) for im in plates]) for s,u,v in [
('Tile and chimney',975,106),('Masonry, door and blooms',730,432),('Oak and canopy',12,76),('Meadow',654,708),('Pond edge',1404,812),('Sky and distant inlet',358,255)]],labels)
def derived(im,stroke,name):
    im.save(name+'-A.png')
    alpha=im.getchannel('A')
    w=np.clip((minimum_filter(data(alpha),7)-245)/10,0,1)
    base=im.convert('RGB')
    if name=="moss":
        w=np.clip((data(alpha)-75)/150,0,1)
    effect=paint(base,*stroke) if name=="hop" else np.clip((data(alpha)-blur(alpha,3))[:,:,None]*.45,-18,18)
    out=rgb(data(base)+.72*w[:,:,None]*effect)
    out.putalpha(alpha)
    out.save(name+'-C.png')
    assert out.size==im.size and out.getchannel('A').tobytes()==alpha.tobytes()
    diff=np.abs(data(im)-data(out))
    assert not diff[w==0].any()
    print(name,[(round(d.mean(),3),d.max()) for d in np.split(diff,5 if name=='hop' else 1,axis=1)])
    return [im,out]
hop=derived(Image.open(root/'art/field/field.webp').crop((0,0,720,112)),(1,0,1),'hop')
def mat(im,color):
    bg=Image.new('RGBA',im.size,color)
    bg.alpha_composite(im)
    return bg.convert('RGB').resize((1440,224))
board('sprite',[(s,[mat(im,c)]) for c in ['#ebe1c5','#283434'] for s,im in zip(['Original   /   hop 0–4','Treated   /   hop 0–4'],hop)],['Rabbit    /    2x    /    shared paw line'])
wear=derived(Image.open(hs/'wear-homestead.webp').crop((560,0,1118,209)),(1,-1,1),'moss')
def roof(im,layer):
    bg=im.convert('RGBA')
    if layer:bg.alpha_composite(layer,(591,158))
    return bg.convert('RGB').crop((567,139,1173,388)).resize((909,374))
board('overlay',[(s,[roof(im,m) for im,m in zip(plates[::2],pair)]) for s,pair in [('Bare roof',[None,None]),('Roof moss at full opacity',wear)]],[labels[0],labels[2]])
