"""Check the packaged doe against the identical scene with its atlas hidden."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

probe = """
loading.hidden=nav.hidden=true
const art=await loadPaintings()
// Check facial landmarks after build compression as well as extraction.
const profile=document.createElement('canvas')
profile.width=art.buck.width
profile.height=art.buck.height
const profileCtx=profile.getContext('2d',{willReadFrequently:true})
profileCtx.drawImage(art.buck,0,0)
for(const [x,y] of [[79,26],[82,31],[88,32]]){
  if(profileCtx.getImageData(x,y,1,1).data[3]<200)throw Error('Missing buck face '+[x,y])
}
// At four texels per local unit the joint is at (40,44). Feather
// only the buried top. The load-bearing core must never show terrain.
for(const coat of [null,art.buck])for(const rear of [true,false])for(const far of [true,false]){
  const tile=legPaint(art.doe,rear,far,true,coat)
  const paint=tile.getContext('2d')
  const alpha=y=>paint.getImageData(40,44+y*4,1,1).data[3]
  if(alpha(-6)>60 || alpha(-4)>=alpha(-2))throw Error('Hard upper leg edge')
  for(let y=0;y<19;y++)if(alpha(y)<250)throw Error('Transparent upper leg '+y)
}
const draw=renderer(canvas,art)
const context=canvas.getContext('2d')
const blank=document.createElement('canvas')
blank.width=art.doe.width
blank.height=art.doe.height
const control=renderer(canvas,{...art,doe:blank})
// Compare silhouette coverage 1 ms either side of each handoff. A whole
// sprite flip used to change more than 4,700 equivalent opaque pixels.
window.turnChanges=seed=>{
  const turn=yardDoe.plan(seed,0).find(a=>a.kind==='turn')
  const c=document.createElement('canvas')
  c.width=c.height=320
  const ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.setTransform(2.4,0,0,2.4,-380,-540)
  const paint=doePainter(art.doe)
  function pixels(seconds){
    ctx.clearRect(0,0,800,450)
    paint(ctx,{seed,seconds})
    return ctx.getImageData(0,0,320,320).data
  }
  // Compare all colour channels after moving to a different pose and back.
  // A procedural texture that changed with the frame would shimmer here.
  const stride=turn.start-.32
  const first=pixels(stride)
  pixels(turn.start+.65)
  const replay=pixels(stride)
  if(!first.some(value=>value) || first.some((value,i)=>value!==replay[i]))
    throw Error('Doe stride changed on replay')
  return [turn.start,(turn.start+turn.end)/2,turn.end].map(t=>{
    const before=pixels(t-.001),after=pixels(t+.001)
    let delta=0,total=0
    for(let i=3;i<after.length;i+=4){
      delta+=Math.abs(before[i]-after[i])
      total+=before[i]
    }
    return delta/total
  })
}
window.checkDoe=(time,depth,seed=1)=>{
  const scene=observe(advance(createWorld(0,seed),Math.round((time-seed)*1000)))
  const pixels=()=>context.getImageData(0,0,1920,1080).data
  control(depth,scene)
  const before=pixels()
  draw(depth,scene)
  const after=pixels()
  let count=0
  for(let i=0;i<after.length;i+=4){
    if(after[i]===before[i] && after[i+1]===before[i+1] && after[i+2]===before[i+2])continue
    const x=(i/4)%1920,y=Math.floor(i/7680)
    if(x>690 || y<515 || y>880)throw Error('Outside oak route '+[x,y])
    count++
  }
  return count
}
</script>
"""
html=Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport=dict(width=1920,height=1080))
    page.on('pageerror',lambda error: print(error,flush=True))
    page.set_content(html.split('start().catch(')[0]+probe)
    page.wait_for_function('!!window.checkDoe')
    for seed in [1,3,8]:
        changes=page.evaluate('s=>turnChanges(s)',seed)
        assert all(0<=value<.06 for value in changes),changes
    for seed,t,visible in [(1,120,False),(1,125,True),(1,129,True),(1,133.45,True),(1,133.8,True),(1,136,True),(1,139.9,False),(1,141,False),(3,85,True),(8,122.2,True),(8,130,True),(8,143,True)]:
        count=page.evaluate('([t,s])=>checkDoe(t,2,s)',[t,seed])
        print(t,count,flush=True)
        assert (count>0)==visible
        if len(sys.argv)>2:
            page.screenshot(path=str(Path(sys.argv[2])/f'doe-{t}.png'))
    for view in [0,1,3]:
        assert page.evaluate('v=>checkDoe(129,v)',view)==0
    browser.close()
