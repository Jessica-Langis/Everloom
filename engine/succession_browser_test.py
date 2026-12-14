"""Probe both ground painters independently in the packaged application."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

probe="""
loading.hidden=nav.hidden=true
const art=await loadPaintings()
const ctx=canvas.getContext('2d',{willReadFrequently:true})
const shot=()=>new Uint32Array(ctx.getImageData(0,0,1920,1080).data.buffer)
window.checkGround=view=>{
  const layer=groundPainter(view,art)
  function sample(days,seed=1){
    ctx.reset()
    ctx.scale(3.2,3.2)
    const s=observe(advance(createWorld(0,seed),Math.round(days*86400000)))
    layer(ctx,s)
    if(ctx.globalAlpha!==1 || Math.abs(ctx.getTransform().a-3.2)>.001)throw Error('leaking state')
    return shot()
  }
  if(sample(0).some(Boolean))throw Error('traces before birth')
  const spring=sample(35)
  const peak=sample(20)
  const old=sample(54)
  const excluded=view===2?
    [[402,197,438,270],[184,225,257,274],[335,188,356,216],[643,397,793,438]]:
    [[429,268,713,333],[462,199,543,248],[113,46,172,118]]
  for(const [l,t,r,b] of excluded){
    for(let y=Math.ceil(t*2.4);y<b*2.4;y++)for(let x=Math.ceil(l*2.4);x<r*2.4;x++){
      const k=1920*y+x
      if(peak[k]||spring[k]||old[k])throw Error('protected area '+[view,x,y])
    }
  }
  let area=0,change=0
  for(let k=0;k<peak.length;k++){
    if((old[k]>>>24)>30)area++
    if(Math.abs((spring[k]>>>24)-(peak[k]>>>24))>32)change++
  }
  if(area<10000 || area>old.length*.15 || change<4000)throw Error('ground coverage '+[area,change])
  for(const seed of [0,992,4294967295])sample(720,seed)
  if(sample(35).some((v,k)=>v!==spring[k]))throw Error('history depends on prior camera visits')
  return {area,change}
}
</script>"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page()
    p.on('pageerror',lambda e:print(e))
    p.set_content(Path(sys.argv[1]).read_text().split('start().catch(')[0]+probe)
    p.wait_for_function('!!window.checkGround')
    for view in [2,3]:
        print(view,p.evaluate('checkGround',view),flush=True)
    b.close()
