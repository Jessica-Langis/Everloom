from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import numpy as np
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu'])
    print(b.version)
    page=b.new_page()
    import base64
    for k in "ABC":page.evaluate("([k,s])=>{window[k]=s}",[k,"data:image/png;base64,"+base64.b64encode(Path(k+".png").read_bytes()).decode()])
    print(page.evaluate("""async()=>{let c=document.createElement('canvas');c.width=1672;c.height=941;
    let g=c.getContext('2d',{willReadFrequently:true}),result={}
    for(let k of 'ABC'){let im=new Image();im.src=window[k];await im.decode()
    let t=[];for(let i=0;i<21;i++){let s=performance.now();g.drawImage(im,0,0,800,450);g.getImageData(0,0,1,1);t.push(performance.now()-s)}
    result[k]=t.sort((a,b)=>a-b)[10]}return result}"""))
    b.close()
for name in ['hop','moss']:
    a,c=[np.array(Image.open(name+'-'+k+'.png'),dtype=float) for k in 'AC']
    assert np.array_equal(a[:,:,3],c[:,:,3])
    print(name,np.any(a!=c,2).sum())
    if name=='hop':
        for z in [a,c]:
            frames=np.split(z[:,:,:3]*z[:,:,3:]/255,5,axis=1)
            print([round(float(abs(i-j).mean()),3) for i,j in zip(frames,frames[1:]+frames[:1])])
a,b,c=[np.asarray(Image.open(k+'.png').convert('L'),dtype=float) for k in 'ABC']
for x,y in [(1170,120),(601,356),(895,482),(495,507),(108,346),(1460,837),(440,345)]:
    print(x,y,[min((np.mean((a[y-40:y+40,x-40:x+40]-z[y-40+j:y+40+j,x-40+i:x+40+i])**2),i,j) for i in range(-3,4) for j in range(-3,4))[1:] for z in (b,c)])
