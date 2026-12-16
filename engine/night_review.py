"""Save-free light study. Supply packaged index and output HTML paths."""
from pathlib import Path
import sys
source,target=map(Path,sys.argv[1:])
prefix,marker,_=source.read_text().partition('start().catch(')
if not marker or source.resolve()==target.resolve():
    raise ValueError('Supply a packaged application and a separate review path')
target.parent.mkdir(exist_ok=True,parents=True)
target.write_text(prefix+"""
{
 document.title='Everloom · The Night World'
 const draw=renderer(canvas,await loadPaintings())
 const origin=createWorld(0,1)
 // Scene seconds include the seed offset. Start at 08:00 on cycle 51.
 const cycle=14400, base=50*cycle
 let v=3,t=base+10800,last=performance.now(),running=true
 nav.replaceChildren()
 const scenes=[]
 for(const name of ['Tapestry','Coast','Homestead','Grove']){
   const b=document.createElement('button')
   scenes.push(b)
   b.textContent=name
   b.onclick=()=>select(scenes.indexOf(b))
   nav.append(b)
 }
 function select(i){
   v=i
   scenes.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 }
 const moments=document.createElement('select')
 moments.style='font:inherit;background:#1c2929;color:inherit;padding:6px'
 moments.ariaLabel='Time of observation'
 const stops=[
   ['Moonlight',base+10800],['Morning',base],['Noon',base+2400],
   ['Golden hour',base+5550],['Sunset',base+6000],['Blue hour',base+6720],
   ['Midnight',base+9600],['Predawn',base+12500],['Sunrise',base+13200],
   ['Next morning',base+cycle],['Aurora · Coast',1246320,1],
   ['Meteors · Coast',615119.476,1],['Sea glow · Coast',844080,1],
   ['Owl · Grove',2918988,3]
 ]
 for(const [name,at] of stops)moments.add(new Option(name,at))
 const seek=document.createElement('input')
 seek.type='range'
 seek.min=0
 seek.max=cycle
 seek.ariaLabel='Seconds from 08:00'
 const play=document.createElement('button')
 function playback(on){
   running=on
   play.textContent=on?'Pause':'Play'
   last=performance.now()
 }
 play.onclick=()=>playback(!running)
 playback(true)
 moments.onchange=()=>{
   const [,at,view]=stops[moments.selectedIndex]
   t=at
   if(view!==undefined)select(view)
   last=performance.now()
 }
 seek.oninput=()=>{
   playback(false)
   moments.selectedIndex=-1
   t=base+Number(seek.value)
 }
 nav.append(moments,seek,play)
 const hint=document.createElement('output')
 nav.append(hint)
 canvas.onclick=()=>nav.hidden=!nav.hidden
 window.onkeydown=e=>{if(e.key.toLowerCase()==='m')canvas.click()}
 select(3)
 loading.hidden=true
 nav.hidden=false
 let paintedTime,paintedView
 function frame(now){
   if(running)t+=Math.max(0,now-last)/1000
   seek.value=t===base+cycle?cycle:Math.floor(t%cycle)
   const minutes=Math.floor(t/10+480)%1440
   hint.textContent=[Math.floor(minutes/60),minutes%60].map(x=>String(x).padStart(2,'0')).join(':')+' · M hides controls'
   last=now
   if(paintedTime!==t || paintedView!==v){
     draw(v,observe(advance(origin,Math.round((t-1)*1000))))
     paintedTime=t
     paintedView=v
   }
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
</script></html>""")
