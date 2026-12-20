"""Lightweight rendering and startup profile of a packaged Everloom build.

    python3 perf_probe.py PACKAGE/index.html [OUT.json] [frames] [scenario,indexes]

Headless Chromium paints with software canvas, so the numbers locate relative
cost between scenarios; they are NOT television or GPU measurements.
Needs the `chromium` executable on PATH (or playwright's) and the Python
playwright package. Isolated test worlds only; never touches viewer history."""
import json,sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

probe="""
nav.hidden=loading.hidden=true
const T0=performance.now()
const art=await loadPaintings()
window.loadMs=performance.now()-T0
const R0=performance.now()
const ctx=canvas.getContext('2d',{willReadFrequently:false});const raw=renderer(canvas,art),draw=composeTrip(canvas,raw)
window.rendererMs=performance.now()-R0
const log=[];advance(createWorld(0,2),60*864e5,log)
const era=e=>log.find(x=>x.id==='village'&&x.era===e&&x.kind!=='works').at
const ids=views.map(v=>v.id),ix=id=>ids.indexOf(id)
// First world millisecond whose civil hour is in [lo,hi] after ms.
const daylit=(ms,lo,hi)=>{for(let t=ms;t<ms+864e5;t+=30000){const h=hourOfDay(t/1000);if(h>=lo&&h<=hi)return t}return ms}
const pct=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(p*a.length))]
window.run=(name,view,ms,opts={})=>{
  const w=advance(createWorld(0,2),ms),base=w.through,frames=opts.frames||90,warm=15
  const obs=[],drw=[],ras=[],tot=[]
  for(let i=0;i<frames+warm;i++){
    const t0=performance.now()
    const scene=observe(progress(w,Math.round(base+i*16.7)))
    scene.borders=false      // as main.mjs: the interface is borderless
    if(opts.rough){scene.environment.sites[0].wind=1.1;scene.wind=1}
    const t1=performance.now()
    if(opts.frame)draw({...opts.frame,mix:opts.mix+i*(opts.sweep||0)/frames},scene);else draw(ix(view),scene)
    const t2=performance.now()
    ctx.getImageData(0,0,1,1)   // force the software rasteriser to finish this frame
    const t3=performance.now()
    if(i>=warm){obs.push(t1-t0);drw.push(t2-t1);ras.push(t3-t2);tot.push(t3-t0)}
  }
  const mem=performance.memory?performance.memory.usedJSHeapSize/1048576:null
  const r=x=>+x.toFixed(2)
  return {name,median:r(pct(tot,.5)),p95:r(pct(tot,.95)),max:r(Math.max(...tot)),observeMedian:r(pct(obs,.5)),drawMedian:r(pct(drw,.5)),rasterMedian:r(pct(ras,.5)),
    over33:tot.filter(v=>v>33.4).length,over16:tot.filter(v=>v>16.7).length,frames,heapMB:mem&&r(mem)}
}
window.scenarios=()=>{
  const day=era=>daylit(era+3600e3,10,12),night=era=>daylit(era+3600e3,21.5,22.5)
  const pros=daylit(3*864e5,10,12),coast=ix('coast')
  return [
    ['tapestry-prosperity','tapestry',pros],
    ['kingdom-reconstruction','kingdom',daylit(era('restoration')+3600e3,10,12)],
    ['tournament-prosperity','tournament',pros],
    ['coast-rough','coast',pros,{rough:1}],
    ['ancient-spring','ancientSpring',pros],
    ['sunken-sanctuary','sunkenSanctuary',pros],
    ['kingdom-night','kingdom',daylit(3*864e5,21.5,22.5)],
    ['transition-coast-to-sanctuary',null,pros,{frame:{from:coast,to:ix('sunkenSanctuary'),aligned:true,interrupted:false},mix:.2,sweep:.6}],
    ['transition-grove-to-spring',null,pros,{frame:{from:ix('grove'),to:ix('ancientSpring'),aligned:true,interrupted:false},mix:.2,sweep:.6}]
  ]
}
window.startup=()=>{
  // Reopening after a long absence: owed history is resolved in bounded steps.
  let w=advance(createWorld(0,2),3*864e5);const away=w.through+400*864e5
  const t0=performance.now();w=progress(w,away);const first=performance.now()-t0
  let calls=0,worst=0;const s0=performance.now()
  while(owed(w)&&calls<2000){const a=performance.now();w=settle(w);worst=Math.max(worst,performance.now()-a);calls++}
  return {absenceDays:400,firstProgressMs:+first.toFixed(1),settleCalls:calls,settleTotalMs:+(performance.now()-s0).toFixed(1),worstSettleCallMs:+worst.toFixed(1)}
}
</script>"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-precise-memory-info'])
    page=b.new_page(viewport=dict(width=1920,height=1080))
    page.on('pageerror',lambda e:print('PAGE ERROR',e))
    t=__import__('time').time()
    page.set_content(Path(sys.argv[1]).read_text().split('start().catch(')[0]+probe)
    page.wait_for_function('!!window.run',timeout=60000)
    result={'environment':{'browser':b.version,'viewport':'1920x1080','render':'headless software canvas','cpus':__import__('os').cpu_count()},
            'startup':{'loadPaintingsMs':round(page.evaluate('loadMs'),1),'rendererMs':round(page.evaluate('rendererMs'),1)}}
    result['startup'].update(page.evaluate('startup()'))
    result['scenarios']=[]
    n=int(sys.argv[3]) if len(sys.argv)>3 else 90
    only=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else range(9)
    for i in only:
        r=page.evaluate('([i,n])=>{const [name,view,ms,o]=scenarios()[i];return run(name,view,ms,{...(o||{}),frames:n})}',[i,n])
        print(json.dumps(r),flush=True);result['scenarios'].append(r)
    b.close()
if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(result,indent=1))
