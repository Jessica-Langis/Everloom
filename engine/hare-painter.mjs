import {plate,silhouette} from '../study/layers.js'

// Source rectangles and ground contacts of the nine supplemental poses.
// Scale the whole animal uniformly. Paw locations register consecutive poses.
const fieldPoses=[
  [39,95,340,275,364],[435,129,350,241,365],[857,96,367,274,364],
  [76,426,249,385,805],[489,419,261,392,805],[891,423,261,388,805],
  [42,962,341,243,1197],[433,924,373,282,1197],[916,827,215,381,1198]
]
// Speed affects the painted face wash only. Leave room to lower both paws
// before the planner changes behavior, even on short grooming visits.
export function faceWash(elapsed,duration,tempo){
  const rate=1.25*tempo
  const cycle=Math.floor(elapsed*rate/2.6)
  const start=(cycle*2.6+.94+.16*Math.sin(cycle*2.4))/rate
  const rest={from:3,to:3,mix:0}
  if(start+.96/rate+.14>duration)return rest
  const t=elapsed-start
  const poses=[3,4,5,4,3]
  for(let i=0;i<4;i++){
    const u=(t-[0,.32,.66,.96][i]/rate)/.042+.5
    if(u<0)return {from:poses[i],to:poses[i],mix:0}
    if(u<1)return {from:poses[i],to:poses[i+1],mix:u*u*(3-2*u)}
  }
  return rest
}

// Mix premultiplied pixels for just the handoff. No mesh or shape tween.
// Align feet in a fixed local box, using the same pivot as settled frames.
function washBuffer(){
  const image=plate(261,386),shadow=plate(261,386)
  const pose={image:image.canvas,shadow:shadow.canvas,ground:379}
  return (a,b,mix)=>{
    for(const [g,key] of [[image,'image'],[shadow,'shadow']]){
      g.clearRect(0,0,261,386)
      g.globalCompositeOperation='lighter'
      g.globalAlpha=1-mix
      g.drawImage(a[key],(261-a.image.width)/2,379-a.ground)
      g.globalAlpha=mix
      g.drawImage(b[key],(261-b.image.width)/2,379-b.ground)
    }
    return pose
  }
}

export function fieldHare(sheet){
  let wash
  const extra=fieldPoses.map(([x,y,w,h,ground])=>{
    const g=plate(w,h)
    g.drawImage(sheet,x,y,w,h,0,0,w,h)
    return {image:g.canvas,shadow:silhouette(g.canvas),ground:ground-y}
  })
  return (c,a,shade,frames,ears)=>{
    const {kind,x,y,elapsed,direction}=a
    const beat=elapsed*(a.tempo??1)
    const left=a.end-a.start-elapsed
    let pose,scale=.126,lift=0,face=direction
    if(a.to){
      // Keep the original sequence and compress the airborne arc for short hops.
      const n=Math.min(7,1+Math.floor(a.phase*7))
      pose=frames[n]
      scale=.142
      const u=Math.min(1,Math.max(0,(a.phase-.21)/.57))
      lift=(kind==='hop'?4:kind==='sprint'?10:7)*4*u*(1-u)
    }else if(kind==='listen'){
      pose=frames[0]
      scale=.142
    }else if(kind==='turn'){
      pose=extra[8]
    }else if(kind==='rest'||kind==='hide'){
      pose=extra[6]
    }else if(kind==='graze'){
      const nibble=Math.sin(beat*2.3)+.6*Math.sin(beat*3.9)
      pose=extra[Math.min(elapsed,left)<.32?2:nibble>.83?0:1]
    }else if(kind==='groom'){
      const {from,to,mix}=faceWash(elapsed,a.end-a.start,a.tempo)
      pose=extra[from]
      if(mix){
        wash??=washBuffer()
        pose=wash(pose,extra[to],mix)
      }
    }else if(kind==='dig'){
      pose=extra[7]
    }
    const {image,shadow}=pose
    const w=image.width*scale,h=image.height*scale
    const base=(pose.ground??image.height)*scale
    c.save()
    c.translate(x,y)
    c.scale(face,1)
    c.save()
    c.globalAlpha=(.49-shade(x,y)*.21)*(1-lift/18)
    c.transform(1,0,-.69*face,-.21,lift*.55*face,0)
    c.drawImage(shadow,-w/2,-base,w,h)
    c.restore()
    c.translate(-w/2,-base-lift)
    if(kind==='listen'){
      c.drawImage(image,0,92,image.width,image.height-92,0,92*scale,w,h-92*scale)
      c.translate(22,13.4)
      c.rotate(-.32*Math.exp(-((elapsed-a.listen)**2)/.045))
      c.drawImage(ears,-6.95,-13.4,74*scale,96*scale)
    }else if(kind==='dig'){
      // Pivot just the reaching forepaw. Hocks stay planted between scratches.
      c.scale(scale,scale)
      const paw=new Path2D('M201 211 Q240 210 298 227 L345 233 371 282 H300 L236 241Z')
      c.save()
      const outline=new Path2D(paw)
      outline.rect(0,0,image.width,image.height)
      c.clip(outline,'evenodd')
      c.drawImage(image,0,0)
      c.restore()
      c.translate(210,216)
      c.rotate(-.12*Math.max(0,Math.sin(beat*9))**2)
      c.translate(-210,-216)
      c.clip(paw)
      c.drawImage(image,0,0)
    }else c.drawImage(image,0,0,w,h)
    c.restore()
  }
}
