"""Build a self-contained art review and check reversible layers in Chromium."""
from pathlib import Path
from shutil import which
from base64 import b64encode
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
from hashlib import sha256
for line in (root/'approved.sha256').read_text().splitlines():
    digest,name=line.split()
    if sha256((root/name).read_bytes()).hexdigest()!=digest:
        raise ValueError('Approved image changed '+name)
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
html="""<!doctype html><meta charset=utf-8><title>Everloom · The Root Hollow</title>
<style>body{background:#151912;color:#ecdab3;margin:0;text-align:center;font:18px Georgia}canvas{display:block;width:min(100%,155vh);margin:auto}nav{padding:14px}label{padding:8px;display:inline-block}</style>
<canvas width=1671 height=941></canvas><nav>G · The Root Hollow　</nav>
<script type=module>
"""+(root/'woodwater.mjs').read_text()+(root/'understory.mjs').read_text()+(root/'layers.mjs').read_text().split('\n',2)[2]+"""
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
    html=html.replace("'"+key+"'", "'data:image/png;base64,"+b64encode(((root.parent/'grass' if file=='botany' else root)/(file+'.png')).read_bytes()).decode()+"'")
page=out/'Root-Hollow.html'
page.write_text(html)
motion=html[:html.index('const fields=')]+(root/'../../study/weather.js').read_text()+(root/'motion.mjs').read_text()+"""
const button=document.createElement('button')
document.querySelector('nav').append(button)
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches, t=0,last=0
function label(){button.textContent=running?'Pause':'Play'}
label()
button.onclick=()=>{running=!running;label()}
function frame(ms){
  if(running)t+=(ms-last)/1000
  last=ms
  if(running)paint(groveMotion(t,coastalWeather(t)))
  requestAnimationFrame(frame)
}
paint()
window.layer=(only,t)=>paint({environment:{only,t,weather:coastalWeather(t),seed:13}})
window.sample=seconds=>{running=false;label();paint(groveMotion(seconds,coastalWeather(seconds)))}
last=performance.now()
requestAnimationFrame(frame)
</script>"""
(out/'Root-Hollow-Motion.html').write_text(motion)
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
        deer:[965,330,160,80],nest:[260,145,55,64],squirrel:[175,0,660,695],
        owl:[416,133,1255,416],frog:[829,597,382,118],butterfly:[419,495,358,260],dragonfly:[689,487,982,249]
      })[k])
      return counts
    }"""))

    p.set_content(motion)
    p.wait_for_function('!!window.sample')
    p.evaluate('''()=>{
      const ctx=document.querySelector('canvas').getContext('2d')
      const read=t=>{sample(t);return new Uint32Array(ctx.getImageData(0,0,1671,941).data.buffer)}
      const bounds={
        brook:[960,413,1135,569],surface:[820,558,1610,715],
        drift:[1180,698,1370,796],light:[380,365,1590,880],
        wind:[35,0,1671,901],fall:[900,70,1460,720]
      }
      const pixels=()=>new Uint32Array(ctx.getImageData(0,0,1671,941).data.buffer)
      layer('off',0)
      const still=pixels()
      for(const [key,[left,top,right,bottom]] of Object.entries(bounds)){
        layer(key,0)
        const initial=pixels()
        let moved=0
        for(const t of [1,3,5,9,14,28,41,93,165]){
          layer(key,t)
          const next=pixels()
          for(let i=0;i<next.length;i++){
            if(next[i]!==initial[i])moved++
            if(next[i]===still[i])continue
            const x=i%1671,y=Math.floor(i/1671)
            if(x<left||x>right||y<top||y>bottom||
              (x<450&&y<615)||(x>455&&x<783&&y>515&&y<651)||
              (x>1130&&x<1360&&y>421&&y<470))
              throw Error(key+' outside bounds '+x+','+y)
          }
        }
        if(!moved)throw Error('no motion '+key)
        layer('off',0)
        if(pixels().some((v,i)=>v!==still[i]))throw Error(key+' leaked')
      }
      // Inlet alpha must not leave ghosts at the original leaf positions.
      for(const t of [0,15,44]){
        layer('drift',t)
        const leaves=pixels()
        const combined=read(t)
        for(let y=716;y<780;y++)for(let x=1230;x<1325;x++){
          const i=y*1671+x
          if(leaves[i]!==combined[i])throw Error('leaf underpainting changed')
        }
      }
      const start=read(0)
      read(51)
      if(read(0).some((v,i)=>v!==start[i]))throw Error('clock restoration')
    }''')
    wildlife=motion.replace('const button=',(root/'../../engine/behavior.mjs').read_text()+
        'const {meadow,rainfall}=(()=>{'+(root/'../../engine/meadow.mjs').read_text().replace('export ','')+
        (root/'../../engine/rainfall.mjs').read_text().replace('export ','')+';return {meadow,rainfall}})();'+
        (root/'../../engine/resident.mjs').read_text().split('\n',2)[2]+
        (root.parent/'animals'/'visitors.mjs').read_text().split('\n',2)[2]+"""
const acorn=await load('data:image/png;base64,"""+b64encode((root.parent/'grass'/'acorn.png').read_bytes()).decode()+"""')
const sprites=await load('data:image/png;base64,"""+b64encode((root.parent/'animals'/'visitors.png').read_bytes()).decode()+"""')
const turn=await load('data:image/png;base64,"""+b64encode((root/'turn.png').read_bytes()).decode()+"""')
let seed=13
function scene(time){
  paint({...groveMotion(time,coastalWeather(time),seed),actors:groveActors(sprites,turn,seed,time,acorn)})
}
for(const [name,start] of [['Nest',36.8],['Roots',216],['Limb',52],['Free observation',0]]){
  const jump=document.createElement('button')
  jump.textContent=name
  document.querySelector('nav').append(jump)
  jump.onclick=()=>{seed=start?13:Math.floor(Math.random()*2147483647);t=start;running=true;label()}
}
const button=""").replace('paint(groveMotion(t,coastalWeather(t)))','scene(t)').replace(
        'paint(groveMotion(seconds,coastalWeather(seconds)))','scene(seconds)').replace(' t=0,last',' t=36.8,last')
    (out/'Grove-Visitors.html').write_text(wildlife)
    p=b.new_page(viewport={"width":1671,"height":1080})
    p.set_content(wildlife)
    p.wait_for_function('!!window.sample')
    for time in [38,55,58,60.8,220,223]:
        p.evaluate('t=>sample(t)',time)
        p.screenshot(path=str(out/f'view{time}.png'),clip=dict(
            x=200 if time==38 else 370,y=100 if time==38 else 440 if time<100 else 0,width=350,height=200))
    poolcode=(root.parent/'animals'/'frog.mjs').read_text()+(root.parent/'animals'/'dragonfly.mjs').read_text()+(root/'pool.mjs').read_text().split('\n',5)[5]
    poolcode+=''.join(line for line in (root/'owl.mjs').read_text().splitlines(True) if not line.startswith('import '))
    ecology=wildlife.replace('let seed=13',poolcode+"""
const pond=await load('data:image/png;base64,"""+b64encode((root/'pool.png').read_bytes()).decode()+"""')
const owl=await load('data:image/png;base64,"""+b64encode((root.parent/'animals'/'owl.png').read_bytes()).decode()+"""')
const dragonfly=await load('data:image/png;base64,"""+b64encode((root.parent/'animals'/'dragonfly.png').read_bytes()).decode()+"""')
const bullfrog=await load('data:image/png;base64,"""+b64encode((root.parent/'animals'/'frog.png').read_bytes()).decode()+"""')
let seed=13""").replace('actors:groveActors(sprites,turn,seed,time,acorn)',
        'actors:{owl:owlActor(owl,seed,time),...groveActors(sprites,turn,seed,time,acorn),...pondActors(pond,seed,time,bullfrog,dragonfly)}').replace(
        "['Nest',36.8]", "['Owl',45493],['Frog',131],['Swim',136],['Return',795],['Dragonfly',213],['Butterfly',338],['Deer',293],['Nest',36.8]").replace(' t=36.8,last',' t=213,last')
    (out/'Grove-Pool.html').write_text(ecology)
    p=b.new_page(viewport={"width":1671,"height":1080})
    p.set_content(ecology.replace('let seed=13', """
window.wingClearance=()=>{
  // Sweep every phase in both directions near the dip, with no body or ring.
  const tile=document.createElement('canvas')
  tile.width=tile.height=144
  const ctx=tile.getContext('2d',{willReadFrequently:true})
  for(const reverse of [false,true])for(const elapsed of [5.82,5.9,5.98,6,6.05,6.12,6.18]){
    const pose=dragonflyPose({elapsed,start:0,end:12,reverse,dip:true,offset:.5})
    ctx.setTransform(2,0,0,2,72,72+2*(pose.y-pose.contactY))
    for(let k=0;k<48;k++){
      ctx.clearRect(-36,-72,72,144)
      pose.beat=k*Math.PI/24
      dragonWings(ctx,dragonfly,pose,true)
      dragonWings(ctx,dragonfly,pose,false)
      const pixels=ctx.getImageData(0,0,144,144).data
      let bottom=-1
      for(let i=pixels.length-1;i>=3;i-=4)if(pixels[i]>24){bottom=Math.floor(i/576);break}
      if(bottom<0 || bottom>72)throw Error('Missing or submerged dragonfly wing')
    }
  }
}
let seed=13"""))
    p.wait_for_function('!!window.sample')
    p.evaluate('wingClearance()')
    for name,t,x,y in [('owl',45498,536,379),('frog',131,775,590),('leap',134.56,808,555),('swim',138,930,572),('butterfly',344,444,560),('deer',299,915,275),('dip',218.63,1140,520),('ring',219.1,1140,520),('reed',221.8,1390,585)]:
        p.evaluate('t=>sample(t)',t)
        p.screenshot(path=str(out/f'{name}.png'),clip=dict(x=x,y=y,width=256,height=160))
