"""Draw independent Coast systems over a frozen Fold and check their bounds."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from shutil import which
import tempfile

with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[1])) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=which('chromium'))
    page=b.new_page(viewport=dict(width=1672,height=941))
    page.goto(f'http://127.0.0.1:{server.server_port}/README.md')
    page.evaluate("""async()=>{
      const {coastMotion}=await import('/engine/coast-motion.mjs')
      const art=new Image()
      art.src='/gallery/fold.png'
      await art.decode()
      const draw=coastMotion(art)
      const canvas=document.createElement('canvas')
      document.body.replaceChildren(canvas)
      document.body.style.margin=0
      canvas.width=1672
      canvas.height=941
      const c=canvas.getContext('2d',{willReadFrequently:true})
      window.render=(key,t)=>{
        c.resetTransform()
        c.drawImage(art,0,0)
        c.scale(1672/800,941/450)
        draw(c,t,art,key)
      }
      const snap=()=>new Uint32Array(c.getImageData(0,0,1672,941).data.buffer)
      window.check=([key,boxes])=>{
        render('off',0)
        const plain=snap()
        render(key,0)
        const a=snap()
        render(key,15)
        const z=snap()
        render(key,0)
        const repeat=snap()
        let moved=0
        for(let i=0;i<a.length;i++){
          if(a[i]!==repeat[i])throw Error(key+' state leak')
          if(a[i]===z[i] && a[i]===plain[i])continue
          const x=i%1672,y=Math.floor(i/1672)
          if(!boxes.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b))throw Error([key,x,y])
          if(a[i]!==z[i])moved++
        }
        if(!moved)throw Error(key+' frozen')
        return moved
      }
    }""")
    bounds=dict(bird=[[65,665,151,808]],river=[[0,360,380,780]],falls=[[996,210,1260,349]],
        sea=[[0,199,484,355]],sails=[[0,220,222,285]],mill=[[420,400,483,464]],
        deer=[[1250,275,1350,325]],clouds=[[0,0,961,196]],
        grass=[[300,585,1600,870]],reed=[[0,505,345,750]],tree=[[487,0,1672,568]])
    for key,boxes in bounds.items():
        print(key,page.evaluate('arg=>check(arg)',[key,boxes]))
    with tempfile.TemporaryDirectory() as d:
        for t in [0,10,15,23.5,27]:
            page.evaluate('t=>render(null,t)',t)
            for k,(x,y,w,h) in dict(bird=(58,661,99,146),deer=(1258,280,106,48),wheel=(417,394,70,74)).items():
                page.screenshot(path=f'{d}/{k}{t}.png',clip=dict(x=x,y=y,width=w,height=h))
        from subprocess import run
        for k in ['bird','deer','wheel']:
            run(['montage',*sorted(Path(d).glob(k+'*.png')),'-tile','5x1','-geometry','+0+0','/tmp/'+k+'poses.png'],check=True)
    b.close()
    server.shutdown()
