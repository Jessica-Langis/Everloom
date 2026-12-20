"""Check canopy and atmospheric motion and seek stability in the packaged application."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

probe="""
loading.hidden=nav.hidden=true
const art=await loadPaintings()
const ctx=canvas.getContext('2d',{willReadFrequently:true})
const render=renderer(canvas,art)
const shot=()=>new Uint32Array(ctx.getImageData(0,0,1920,1080).data.buffer)
const sceneAt=t=>observe(advance(createWorld(0,1),Math.round(t*1000)))
window.verifySite=i=>{
  const scene=sceneAt(878960)
  const canopy=livingPainter(i,[art.coast,art.fold,art.yard,art.hollow][i],art.botany)
  function marks(sample){
    ctx.reset()
    ctx.setTransform(2.4,0,0,2.4,0,0)
    if(!i)clothInterior(ctx)
    canopy(ctx,sample,800,450)
    return shot()
  }
  function fog(t){
    ctx.reset()
    ctx.scale(3.2,3.2)
    if(!i){
      ctx.scale(.75,.75)
      clothInterior(ctx)
      ctx.scale(4/3,4/3)
    }
    morningBanks(ctx,i,t,.76,0)
    return shot()
  }
  function air(t){
    ctx.reset()
    ctx.scale(2.4,2.4)
    if(!i)clothInterior(ctx)
    ctx.scale(4/3,4/3)
    const s=sceneAt(t)
    paintAtmosphere(ctx,i,s,coastalWeather(s.seconds))
    if(!ctx.imageSmoothingEnabled || ctx.globalAlpha!==1 || Math.abs(ctx.getTransform().a-3.2)>.001)throw Error('air state')
    return shot()
  }
  // Pinned to morning daylight under the unified 21,600 s world day (light above .55,
  // visible vapour, no rain). The earlier values dated from the 14,400 s day and
  // now fall at night, where beams and shade correctly vanish.
  const start=[885084,259334,1532898,885021][i]
  const lit=air(start),shaded=air(start+10)
  let changed=0
  for(let p=0;p<lit.length;p++){
    const x=p%1920,y=Math.floor(p/1920)
    if(!i && (x<50||y<66||x>1870||y>1014) && (lit[p]||shaded[p]))throw Error('air border')
    if(Math.abs((lit[p]>>>24)-(shaded[p]>>>24))>10)changed++
  }
  if(changed<5000)throw Error('atmosphere motion '+[i,changed])
  const wrap=Math.round(frontEnd(start)*1000)/1000
  const l=air(wrap-.001),r=air(wrap+.001)
  if(l.some((v,j)=>Math.abs((v>>>24)-(r[j]>>>24))>6))throw Error('cloud seam '+i)
  const early=fog(255721),later=fog(255728)
  let drift=0,extent=0
  for(let p=0;p<early.length;p++){
    const density=early[p]>>>24
    if(density>10)extent++
    if(Math.abs(density-(later[p]>>>24))>15)drift++
    if(density && p>=1920*900)throw Error('foreground mist')
  }
  if(drift<5000 || extent>early.length*.35)throw Error('mist '+[i,drift,extent])
  const a=marks(scene),b=marks(sceneAt(878961.4))
  let moved=0
  for(let p=0;p<a.length;p++){
    const x=p%1920,y=Math.floor(p/1920)
    if(!i && (x<50||y<66||x>1870||y>1014) && (a[p]||b[p]))throw Error('border')
    if(y<620 && a[p]!==b[p] && (a[p]>>>24)>90)moved++
  }
  if(moved<500)throw Error('motion '+moved)
  ctx.reset()
  render(i,scene)
  const before=shot()
  for(const t of [2062835,255720,1560380,3450395])render((i+1)%4,sceneAt(t))
  render(i,sceneAt(2062835))
  render(i,sceneAt(878960))
  if(shot().some((v,j)=>v!==before[j]))throw Error('seek '+i)
  return {moved,changed}
}
</script>"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    page=b.new_page(viewport=dict(width=1920,height=1080))
    page.on('pageerror',lambda e:print(e))
    page.set_content(Path(sys.argv[1]).read_text().split('start().catch(')[0]+probe)
    page.wait_for_function('!!window.verifySite')
    for i in range(4):
        print(i,page.evaluate('i=>verifySite(i)',i),flush=True)
    b.close()
