"""python reference/whole/review.py BEFORE.html AFTER.html OUTPUT [--video]"""
import base64, json, sys, subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright

probe="""
{
const art=await loadPaintings(),draw=renderer(canvas,art),trip=composeTrip(canvas,draw)
const g=canvas.getContext('2d'),ix=id=>views.findIndex(v=>v.id===id),wide=ix('overview')
let scene,epoch
window.setMoment=(t,hour)=>{
  const world=progress(createWorld(0,42),(t-42)*1000)
  scene=relight(observe(world),hour)
  scene.borders=false
  epoch=scene.seconds
  const m=scene.environment.memory.sites[0]
  return {epoch,hour,rain:scene.rain,phase:scene.plants[0].phase,snow:m.snowCover,ice:m.ice,soil:m.moisture,frost:m.frost}
}
setMoment(777600,12)
const shot=document.createElement('canvas')
window.frame=([id,t,mix,cut])=>{
  scene.seconds=epoch+t
  if(mix===null)draw(ix(id),scene)
  else trip({from:wide,to:ix(id),aligned:true,mix},scene)
  if(!cut)return canvas.toDataURL('image/jpeg',.96).split(',')[1]
  const [x,y,w,h,target]=cut
  if(shot.width!==target){shot.width=target;shot.height=Math.round(target*h/w)}
  shot.getContext('2d').drawImage(canvas,x,y,w,h,0,0,shot.width,shot.height)
  return shot.toDataURL('image/jpeg',.93).split(',')[1]
}
window.timing=()=>{
  const times=[]
  for(let j=-8;j<48;j++){
    scene.seconds=epoch+j*.05
    const start=performance.now()
    draw(wide,scene)
    g.getImageData(955,540,1,1)
    if(j>=0)times.push(performance.now()-start)
  }
  times.sort((a,b)=>a-b)
  return [times[24],times[45]]
}
draw(wide,scene)
}
</script>"""
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

out=Path(sys.argv[3])
out.mkdir(exist_ok=True)
stats={}
with TemporaryDirectory() as tmp,ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=tmp)) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=which('chromium'))
    for label,path in zip(['before','after'],sys.argv[1:3]):
        page=b.new_page()
        errors=[]
        page.on('pageerror',lambda e: (print(e,flush=True),errors.append(str(e))))
        html=Path(path).read_text().partition('start().catch(')[0]
        Path(tmp,label+'.html').write_text(html+probe)
        # Drain the same preparation jobs in both builds before sampling.
        page.add_init_script('window.requestIdleCallback=f=>setTimeout(()=>f({timeRemaining:()=>10}),0)')
        page.goto(f'http://127.0.0.1:{server.server_port}/{label}.html',timeout=90000)
        page.wait_for_function('!!window.timing',timeout=90000)
        page.wait_for_timeout(3000)
        for name in ['overview','tapestry','east','homestead','coast','kingdom','tournament','grove']:
            page.evaluate("id=>frame([id,0,null,[0,0,10,10,10]])",name)
        page.wait_for_timeout(2000)
        def frame(view='overview',t=0,mix=None,cut=None):
            return base64.b64decode(page.evaluate('a=>frame(a)',[view,t,mix,cut]))
        for view in ['overview','tapestry','east','homestead','coast','kingdom','tournament','grove']:
            pix=frame(view)
            if view=='overview':
                (out/(label+'.jpg')).write_bytes(pix)
            elif label=='before':
                Path(tmp,view+'.jpg').write_bytes(pix)
            else:
                stats[view]=pix==Path(tmp,view+'.jpg').read_bytes()
                if not stats[view]: (out/('previous-'+view+'.jpg')).write_bytes(Path(tmp,view+'.jpg').read_bytes())
                (out/(view+'.jpg')).write_bytes(pix)
        print(label,stats,flush=True)
        stats[label]=page.evaluate('timing()')
        print(label,stats[label],flush=True)
        if label=='after':
            for view in ['east','tapestry']:
                for mix in [.25,.5,.75,1]:
                    data=frame(view,0,mix)
                    if mix==1: assert data==(out/(view+'.jpg')).read_bytes()
                    else: (out/f'{view}-{mix}.jpg').write_bytes(data)
            for name,t,h in [('golden',777600,18.1),('night',777600,0),('spring',476000,12),
                             ('autumn',1690000,12),('winter',2063700,12),('rain',796880,12),('summer',777600,12)]:
                stats[name]=page.evaluate('a=>setMoment(...a)',[t,h])
                (out/(name+'.jpg')).write_bytes(frame())
            (out/'measurements.json').write_text(json.dumps(stats,indent=2))
            if '--video' in sys.argv:
                for name,cut in [('movement',[0,0,1920,1080,1920]),('wildlife',[1280,576,384,216,768])]:
                    if name=='wildlife': page.evaluate('setMoment(777694,12)')
                    proc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','20','-i','-','-threads','2','-pix_fmt','yuv420p','-crf','16',str(out/(name+'.mp4'))],stdin=subprocess.PIPE)
                    for i in range(120):
                        proc.stdin.write(frame(t=i/20,cut=cut))
                    proc.stdin.close()
                    assert proc.wait()==0
        assert not errors
        page.close()
    b.close()
