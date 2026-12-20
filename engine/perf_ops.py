"""Canvas operation census for one packaged scenario (see perf_probe.py list).

    python3 perf_ops.py PACKAGE/index.html SCENARIO_INDEX [frames]

Counts per frame: calls and device pixels covered by drawImage, fillRect, fill,
stroke and clip, plus filter and non-source-over composite use. Software raster
cost follows pixels covered, so this ranks heavy layers without a GPU."""
import json,sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
src=Path(__file__).with_name('perf_probe.py').read_text()
probe=src.split('probe="""')[1].split('</script>"""')[0]+'</script>'
patch=r"""
window.census={};window.census_on=false
const P=CanvasRenderingContext2D.prototype
const area=(c,w,h)=>{const m=c.getTransform();return Math.abs(w*h*(m.a*m.d-m.b*m.c))}
const bump=(k,px)=>{if(!census_on)return;const e=census[k]??={calls:0,px:0};e.calls++;e.px+=px
  // Attribute large fills and draws to their caller so the heavy layer can be named.
  if(px>3e5&&(k==='fillRect'||k==='drawImage')){const f=(new Error().stack.split('\n')[3]||'').trim().replace(/^at /,'').slice(0,60)
    const q=census['  by '+k+': '+f]??={calls:0,px:0};q.calls++;q.px+=px}}
const wrap=(name,measure)=>{const o=P[name];P[name]=function(...a){bump(name,measure(this,a));return o.apply(this,a)}}
wrap('drawImage',(c,a)=>a.length>=9?area(c,a[7],a[8]):a.length>=5?area(c,a[3],a[4]):area(c,a[0].width||0,a[0].height||0))
wrap('fillRect',(c,a)=>area(c,a[2],a[3]))
for(const n of ['fill','stroke','clip'])wrap(n,c=>0)
wrap('getImageData',(c,a)=>a[2]*a[3]);wrap('putImageData',(c,a)=>a[0].width*a[0].height)
const fd=Object.getOwnPropertyDescriptor(P,'filter')
Object.defineProperty(P,'filter',{set(v){if(v!=='none')bump('filter='+v.slice(0,12),0);fd.set.call(this,v)},get(){return fd.get.call(this)}})
const gd=Object.getOwnPropertyDescriptor(P,'globalCompositeOperation')
Object.defineProperty(P,'globalCompositeOperation',{set(v){if(v!=='source-over')bump('composite='+v,0);gd.set.call(this,v)},get(){return gd.get.call(this)}})
"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    page=b.new_page(viewport=dict(width=1920,height=1080))
    page.set_content(Path(sys.argv[1]).read_text().split('start().catch(')[0]+probe)
    page.wait_for_function('!!window.run',timeout=60000)
    page.evaluate(patch)
    i=int(sys.argv[2]);n=int(sys.argv[3]) if len(sys.argv)>3 else 30
    page.evaluate('([i])=>{const [name,view,ms,o]=scenarios()[i];run(name,view,ms,{...(o||{}),frames:5})}',[i])
    page.evaluate('()=>{census_on=true}')
    r=page.evaluate('([i,n])=>{const [name,view,ms,o]=scenarios()[i];run(name,view,ms,{...(o||{}),frames:n});census_on=false;return census}',[i,n])
    # warm-up frames inside run() are counted too: run() renders frames+15
    per=n+15
    print('per frame (canvas = %d px at 1920x1080 = 2.07 Mpx)'%(1920*1080))
    for k,v in sorted(r.items(),key=lambda a:-a[1]['px']-a[1]['calls']*1000)[:22]:
        print('%-26s %7.0f calls  %8.2f Mpx'%(k,v['calls']/per,v['px']/per/1e6))
    b.close()
