"""Check the packaged master against its actual decoded textile, at native display size."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import sys

probe = """
nav.hidden=loading.hidden=true
const art=await loadPaintings(), draw=renderer(canvas,art)
const c=canvas.getContext('2d')
const read=()=>new Uint32Array(c.getImageData(0,0,1920,1080).data.buffer)
c.setTransform(2.4,0,0,2.4,0,0)
c.drawImage(art.coast,0,0,800,450)
const reference=read()
window.show=(key,t,rain=0)=>{
  const scene=observe(createWorld(0,0))
  scene.seconds=t
  scene.wind=coastalWeather(t).gust(552)
  scene.rain=scene.damp=rain
  scene.isolate=Boolean(key)
  scene.tapestryLayer=key
  draw(0,scene)
}
window.measure=(key)=>{
  const cloth=key==='weather'?null:key
  const samples=[0,5.1,14.7,45,121,272.4]
  let moved=0,border=0,rigid=0,changed=0,prior
  for(const t of samples){
    // The whole scene is now lit by the day cycle, so the unlit painting is
    // no longer a valid reference for weather. Compare rain against the same
    // instant without rain: only the cloth may differ.
    let base=reference
    if(key==='weather'){show(null,t,0);base=read()}
    show(cloth,t,key==='weather'?1:0)
    const data=read()
    for(let i=0;i<data.length;i++){
      if(data[i]===base[i])continue
      const x=(i%1920+.5)/1.6,y=(Math.floor(i/1920)+.5)/1.6
      changed++
      if(prior && data[i]!==prior[i])moved++
      // Weather spans the whole borderless picture (10G.5); only cloth layers
      // must stay inside the former frame.
      if(key!=='weather'&&(x<33||x>1167||y<43||y>632))border++
      if(key==='clouds' && (y>145 || (x>662 && y>117) || x>891))rigid++
      if(key==='wheel'){
        const dx=x*1672/1200-537,dy=y*941/675-484
        // Include antialiasing at the rim and along the bridge.
        if((dx/8.8)**2+(dy/14.6)**2>1 || dy>12+.5*dx)rigid++
      }else if(cloth && ((x>352&&x<401&&y>316&&y<356) ||
        (x>623&&x<711&&y>412&&y<452) ||
        (x>521&&x<543&&y>425&&y<457) ||
        (x>272&&x<336&&y>188&&y<224) ||
        (x>619&&x<679&&y>579&&y<591) ||
        (x>952&&x<977&&y>150&&y<188)))rigid++
    }
    prior=data
  }
  if(border||rigid||(key==='off'?changed:!moved))throw Error([key,border,rigid,changed,moved])
  show(cloth,0,key==='weather'?1:0)
  const restored=read()
  if(key==='clouds'){
    // Track a bank in open sky, including the first wrap of the strip.
    for(const start of [0,570]){
      show(key,start)
      const before=read()
      show(key,start+10)
      const after=read()
      function error(dx){
        let total=0
        for(let y=90;y<184;y+=2)for(let x=320;x<800;x+=2){
          const i=y*1920+x
          total+=Math.abs((before[i]>>8&255)-(after[i+dx]>>8&255))
        }
        return total
      }
      // 10F.3B.2: cloud speed now swells and fades (about 0.4 to 2.5 px/s) and the lower bank
      // is slower, so the drift is searched over a wider range of shifts.
      const best=Math.min(...Array.from({length:33},(_,i)=>error(6+i)))
      if(best>error(0)*.65)throw Error('Cloud drift lost at '+start)
    }
  }
  if(['sea','surf','river','estuary','falls'].includes(key)){
    // Require visible contrast over a short look, not just drift over minutes.
    show(key,.75)
    const next=read()
    let visible=0
    for(let i=0;i<next.length;i++){
      if(Math.abs((next[i]>>8&255)-(restored[i]>>8&255))>=12)visible++
    }
    if(visible<(key==='falls'?30:150))throw Error(key+' barely moves: '+visible)
  }
  show(null,99)
  show(cloth,0,key==='weather'?1:0)
  if(read().some((v,i)=>v!==restored[i]))throw Error('State leaked into '+key)
  return {moved,border,rigid}
}
"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport=dict(width=1920,height=1080))
    p.on('pageerror',lambda e:print(str(e)))
    html=Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').read_text()
    p.set_content(html.split('start().catch(')[0]+probe+'</script></html>')
    p.wait_for_function('!!window.measure',timeout=12000)
    for key in ['off','clouds','sea','surf','river','estuary','falls','grass','fern','flower','tree','sails','wheel','weather']:
        print(key,p.evaluate('key=>measure(key)',key))
    for t in [0,110,243]:
        p.evaluate('t=>show(null,t)',t)
        p.screenshot(path=f'/tmp/tapestry-{t}.png')
    b.close()
