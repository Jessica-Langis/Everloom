"""Build a self-contained art review and check reversible layers in Chromium."""
from pathlib import Path
from shutil import which
from base64 import b64encode
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
html="""<!doctype html><meta charset=utf-8><title>Everloom · The Root Hollow</title>
<style>body{background:#151912;color:#ecdab3;margin:0;text-align:center;font:18px Georgia}canvas{display:block;width:min(100%,155vh);margin:auto}nav{padding:14px}label{padding:8px;display:inline-block}</style>
<canvas width=1671 height=941></canvas><nav>G · The Root Hollow　</nav>
<script type=module>
"""+(root/'layers.mjs').read_text()+"""
const load=async src=>{const im=new Image();im.src=src;await im.decode();return im}
const c=document.querySelector('canvas').getContext('2d')
const paint=grovePainter(c,await load('BASE'),await load('ATLAS'))
const fields={}
for(const name of [...Object.keys(grove.plants),'shade','water']){
  const label=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox'
  box.checked=name in grove.plants
  fields[name]=box
  label.append(box,name)
  document.querySelector('nav').append(label)
  box.onchange=()=>paint({hide:Object.keys(fields).filter(k=>!fields[k].checked),
    light:+fields.shade.checked,current:7*fields.water.checked,ripple:.65*fields.water.checked})
}
paint()
window.review={paint,c,grove}
</script>"""
for key,file in [('BASE','hollow'),('ATLAS','botany')]:
    html=html.replace("'"+key+"'", "'data:image/png;base64,"+b64encode((root/(file+'.png')).read_bytes()).decode()+"'")
page=out/'Root-Hollow.html'
page.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport={'width':1671,'height':1080})
    p.set_content(page.read_text())
    p.wait_for_function('!!window.review')
    p.locator('canvas').screenshot(path=str(out/'Root-Hollow.png'))
    print(p.evaluate("""()=>{
      const {paint,c,grove}=review
      const read=()=>new Uint32Array(c.getImageData(0,0,1671,941).data.buffer)
      const base=read(),counts={}
      function check(k,state,x,y,w,h){
        paint(state)
        const next=read()
        let n=0
        for(let i=0;i<base.length;i++)if(base[i]!==next[i]){
          const a=i%1671,b=Math.floor(i/1671)
          if(a<x||a>x+w||b<y||b>y+h)throw Error(k+' leaked')
          n++
        }
        if(!n)throw Error(k+' invisible')
        counts[k]=n
        paint()
        if(read().some((v,i)=>v!==base[i]))throw Error(k+' persisted')
      }
      check('fern',{hide:['fern']},190,745,160,150)
      check('twig',{leaves:1},885,82,95,100)
      check('seedling',{growth:0},550,700,85,87)
      check('fungi',{decay:0},1145,425,45,48)
      check('flow',{current:7},965,410,110,140)
      check('ring',{ripple:.65},1015,560,90,20)
      check('shade',{light:1},290,615,560,230)
      for(const k in grove.slots)check(k,{actors:{[k]:g=>g.fillRect(0,0,1671,941)}},...({
        deer:[965,330,160,80],nest:[260,145,55,64],squirrel:[175,25,655,670],
        frog:[850,650,110,90],butterfly:[419,495,358,260],dragonfly:[890,470,570,200]
      })[k])
      return counts
    }"""))
