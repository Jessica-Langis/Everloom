"""Save-free light study. Supply packaged index and output HTML paths."""
from pathlib import Path
import sys
source,target=map(Path,sys.argv[1:])
target.parent.mkdir(exist_ok=True,parents=True)
target.write_text(source.read_text().split('start().catch(')[0]+"""
{
 document.title='Everloom · The Night World'
 const draw=renderer(canvas,await loadPaintings())
 const origin=createWorld(0,1)
 let v=3,t=828960,last=performance.now()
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
 for(const [name,at] of Object.entries({'Moonlight':828960,'Day':790000,'Golden hour':811800,'Sunset':814000,'Blue hour':817000,'Midnight':835320,'Sunrise':857000,'Aurora · Coast':5248920,'Meteors · Coast':3690840,'Sea glow · Coast':12759720,'Owl · Grove':41264})){
   moments.add(new Option(name,at))
 }
 moments.onchange=()=>{
   t=Number(moments.value)
   if(t>1000000)select(1)
   if(t===41264)select(3)
 }
 nav.append(moments)
 const hint=document.createElement('output')
 hint.textContent='Tap the painting or press M to hide or show controls'
 nav.append(hint)
 canvas.onclick=()=>nav.hidden=!nav.hidden
 window.onkeydown=e=>{if(e.key.toLowerCase()==='m')canvas.click()}
 select(3)
 loading.hidden=true
 nav.hidden=false
 function frame(now){
   t+=(now-last)/1000
   last=now
   draw(v,observe(advance(origin,Math.round((t-1)*1000))))
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
</script></html>""")
