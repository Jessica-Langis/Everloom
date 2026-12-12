"""Run the packaged renderer with a frozen world and no storage or autoplay."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import sys

probe = """async benchmark=>{
  const art=await loadPaintings()
  const draw=renderer(canvas,art)
  const ctx=canvas.getContext('2d')
  const normal=plate(1280,720)
  function shot(c){
    normal.reset()
    normal.drawImage(c.canvas,0,0,1280,720)
    return [c,normal].map(g=>new Uint32Array(
      g.getImageData(0,0,g.canvas.width,g.canvas.height).data.buffer))
  }
  const scene=observe(createWorld(0,0))
  scene.growth=true
  const visit=hareLife.plan(0,0).find(a=>a.kind==='rest')
  const pose=visit.start+1
  Object.assign(scene,observe(advance(createWorld(0,0),Math.round(pose*1000))),
    seasonFor(scene,0,7*86400),{growth:true})
  if(!scene.hare) throw Error('Expected hare')
  if(benchmark){
    const samples=[]
    for(let i=0;i<100;i++){
      scene.seconds=pose+i/60
      const start=performance.now()
      draw(2,scene)
      ctx.getImageData(0,0,1,1)
      if(i>=20)samples.push(performance.now()-start)
    }
    samples.sort((a,b)=>a-b)
    return {median:samples[40],p95:samples[75]}
  }
  const mask=plate(1920,1080)
  const original=ctx.drawImage
  let roots=[], contactsOnly=false
  ctx.drawImage=function(image,...args){
    const m=this.getTransform()
    if(image===art.verge && (m.c!==0 || m.e!==0)) throw Error('Verge moved')
    if(image instanceof HTMLCanvasElement && image.width===160 && image.height===32){
      mask.setTransform(m)
      mask.drawImage(image,...args)
      roots.push([m.e,m.f,0])
    }
    if(!contactsOnly && image instanceof HTMLCanvasElement && m.d>0 &&
       ((image.width===320 && image.height===160) ||
        (image.width===610 && image.height===561))){
      mask.setTransform(m)
      mask.drawImage(image,...args)
      roots.push([m.e,m.f,args[1]+args[3]])
    }
    original.call(this,image,...args)
  }
  const results=[]
  for(const depth of [0,.75,1,1.5,1.9,2]){
    for(const t of (depth===2?[pose,3,9,14,21]:[pose])){
      scene.seconds=t
      mask.reset()
      roots=[]
      draw(depth,{...scene,plantMotion:0})
      const still=shot(ctx), fixed=JSON.stringify(roots)
      roots=[]
      draw(depth,scene)
      if(fixed!==JSON.stringify(roots)||roots.some(r=>r[2]!==0))throw Error('Root moved')
      const moving=shot(ctx)
      // Preserve even 1/255 coverage during display resampling.
      const alpha=mask.getImageData(0,0,1920,1080)
      for(let i=3;i<alpha.data.length;i+=4)if(alpha.data[i])alpha.data[i]=255
      mask.putImageData(alpha,0,0)
      const coverage=shot(mask)
      for(const [size,a] of still.entries()){
        let changed=0,leak=0
        for(let i=0;i<a.length;i++){
          if(a[i]===moving[size][i])continue
          changed++
          if(!coverage[size][i])leak++
        }
        if(leak || (depth<=1 ? changed!==0 : !changed))throw Error([depth,t,changed,leak])
        results.push([depth,t,size,changed,leak])
      }
    }
  }
  // In the fern-only pass only the projected shade can change.
  contactsOnly=true
  mask.reset()
  roots=[]
  scene.growth=false
  scene.plants=scene.plants.map(()=>({foliage:1,bloom:0,seedheads:0,winter:0}))
  draw(2,{...scene,plantMotion:0})
  const fixedFern=shot(ctx)[0], anchors=JSON.stringify(roots)
  roots=[]
  draw(2,scene)
  const shade=shot(mask)[0], movingFern=shot(ctx)[0]
  if(roots.length!==3 || JSON.stringify(roots)!==anchors)throw Error('Root drift')
  if(!movingFern.some((v,i)=>v!==fixedFern[i]))throw Error('No shade motion')
  if(movingFern.some((v,i)=>v!==fixedFern[i] && !shade[i]))throw Error('Fern drift')
  return results
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for name in sys.argv[1:] or ['index.html']:
        page=browser.new_page(viewport=dict(width=1920,height=1080))
        html=Path(name).read_text().split('start().catch(')[0]
        page.set_content(html+'window.probe='+probe+'</script></html>')
        page.wait_for_function("!!window.probe")
        print(browser.version,name,page.evaluate('probe(true)'))
        if name=='index.html' or 'function stemSlope(' in html:
            print(page.evaluate('probe(false)'))
        page.close()
    browser.close()
