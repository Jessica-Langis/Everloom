import {yardFoot} from './scale.mjs'
import {inhabitants} from './population.mjs'
import {hareLife} from './hare-life.mjs'
import {skyHash} from './night.mjs'
import {blendPoses} from './horses.mjs'
import {faceWash} from './hare-painter.mjs'

// Every 144 x 112 cell has its body axis at 72 and its paw line at 108.
// The small shared blend buffer works in half-size atlas coordinates.
function stamp(c,sheet,i){
  c.drawImage(sheet,i%10*144,Math.floor(i/10)*112,144,112,-36,-54,72,56)
}
function between(c,sheet,a,b,u){
  if(u<=0 || a===b)return stamp(c,sheet,a)
  if(u>=1)return stamp(c,sheet,b)
  blendPoses(c,u,2,(g,j)=>stamp(g,sheet,j?b:a))
}
const clamp=v=>Math.min(1,Math.max(0,v))
function sequence(c,sheet,poses,p){
  const n=Math.floor(p),last=poses.length-1
  between(c,sheet,poses[n],poses[Math.min(n+1,last)],clamp((p-n-.22)/.56))
}
// Filter the small stamp, never the scene. The normal night wash follows.
const tones=Array.from({length:2},(_,far)=>Array.from({length:17},(_,i)=>
  'saturate('+(far?.77:.89)+') contrast('+(far?.86:.96)+') brightness('+(.62+i*.026)+')'))
function place(c,s,x,y,face,scale,shade,lift,far=false){
  c.save()
  c.translate(x,y)
  c.scale(face*scale,scale)
  c.fillStyle='#24170559'
  c.beginPath()
  c.ellipse(0,0,15-lift*.45,2,0,0,Math.PI*2)
  c.fill()
  c.translate(0,-lift)
  const light=(s.environment?.bright??.8)*(1-.28*(s.sky?.shade??0))
  c.filter=tones[+far][Math.round(16*clamp(.22+.76*light-.32*shade))]
}

// The presentation samples one shared excursion, including its hidden
// head and offscreen tail. No companion clock, pathfinding or save state.
const adult={dx:29,dy:6,lag:.055,young:false}
const kit={dx:-21,dy:12,lag:.08,young:true}
const sibling={dx:21,dy:6,lag:.04,young:true}
const single=[],pair=[adult],parent=[kit],family=[sibling,kit]
export function rabbitCompanions(seed,block){
  const r=skyHash(seed^0x72ab,block)
  return r<.54?single:r<.74?pair:r<.88?parent:family
}
const hop=[0,1,2,3,4],dash=[0,5,6,7,4]
const kitHop=[16,17,18,19,20],kitDash=[16,21,22,23,20]
const pivot=[8,12,29],kitPivot=[20,26,29]
const wash=[13,15,14],kitWash=[26,28,25]
// Only interrupt a stationary meal. Never change a hop, a bolt or a fox alarm.
export function yardVigilance(x,y,people){
  let level=0
  for(const p of people){
    const distance=Math.hypot(x-p.x,(y-yardFoot(p.x,p.y))*1.5)
    level=Math.max(level,clamp((112-distance)/54)*p.opacity)
  }
  return level
}
function rabbit(c,sheet,s,a,shade,member,people){
  const young=member?.young??false
  let x=a.x+(member?.dx??0),y=a.y+(member?.dy??0)
  // On a fast return the follower can be on the leading side of its
  // lane. Ease out longitudinal compression without crossing the adult.
  if(member && s.hare && a.to && a.start===s.hare.start){
    const sign=Math.sign(member.dx)
    const loss=(s.hare.x-a.x)*sign
    if(loss>0){
      const ratio=1-5*Math.tanh(loss/5)/loss
      x+=(s.hare.x-a.x)*ratio
      y+=(s.hare.y-a.y)*ratio
    }
  }
  const t=a.elapsed*(a.tempo??1)*(young?1.18:1)+(member?.lag??0)*62
  const u=a.elapsed/(a.end-a.start)
  const turn=a.kind==='turn'
  const face=turn&&u>.5?-a.direction:a.direction
  const p=a.to?clamp((a.phase-.21)/.57):0
  const lift=(a.kind==='sprint'?12:a.kind==='hop'?5:8)*4*p*(1-p)
  // Kits grow through the forage season without changing the family roll.
  const kitSize=.48+.17*clamp(((s.plants?.[0]?.phase??.3)-.15)/.63)
  place(c,s,x,y,face,(young?kitSize:.83)*(1+(y-350)*.001),shade(x,y),lift)
  if(a.to){
    const fast=a.kind==='sprint'
    sequence(c,sheet,young?(fast?kitDash:kitHop):(fast?dash:hop),clamp((a.phase-.1)/.8)*4)
  }else if(turn){
    sequence(c,sheet,young?kitPivot:pivot,4*Math.min(u,1-u))
  }else if(a.kind==='groom'){
    const f=faceWash(a.elapsed,a.end-a.start,(a.tempo??1)*(young?1.19:member ? .91 : 1))
    const poses=young?kitWash:wash
    between(c,sheet,poses[f.from-3],poses[f.to-3],f.mix)
  }else if(a.kind==='listen'){
    const lift=a.alarm?1:.5+.5*Math.sin(t*1.35)
    between(c,sheet,young?20:8,young?26:12,lift)
  }else if(a.kind==='rest'||a.kind==='hide'){
    c.scale(1,1+.012*Math.sin(t*2.7))
    stamp(c,sheet,young?27:14)
  }else{
    // Pause between mouthfuls on individual beats, including companions
    // that stop to browse while the adult tests the soil.
    const pause=clamp((Math.sin(t*1.13)+.22*Math.cos(t*2.8)-.51)*3)
    const pick=a.kind==='dig'?6:3.5
    const nibble=.5+.5*Math.sin(t*pick)
    const alert=yardVigilance(x,y,people)
    if(alert>0)between(c,sheet,young?24:9,young?26:12,alert)
    else if(pause>0)between(c,sheet,young?24:9,young?16:11,pause)
    else between(c,sheet,young?24:9,young?25:10,nibble)
  }
  c.restore()
}
export function yardRabbits(sheet){
  return (c,s,shade,legacy)=>{
    const block=Math.floor(s.seconds/hareLife.interval)
    const people=s.hare&&s.life?.homestead?inhabitants({id:'homestead'},s):[]
    if(s.hare?.kind==='dig' && legacy){
      // Only the original dig has a separate, planted scratching paw.
      const {x,y}=s.hare
      c.save()
      c.translate(x,y)
      c.scale(.74,.74)
      c.translate(-x,-y)
      legacy(c,s.seconds,true,shade,s.hare)
      c.restore()
    }else if(s.hare)rabbit(c,sheet,s,s.hare,shade,null,people)
    // Delay even the last exit. The plan's initial hidden interval is
    // longer than every lag and all final landings are beyond the frame.
    for(const member of rabbitCompanions(s.seed,block)){
      const time=s.seconds-member.lag
      if(time<block*hareLife.interval)continue
      const a=hareLife.sample(s.seed,time)
      if(a)rabbit(c,sheet,s,a,shade,member,people)
    }
  }
}

const walk=[30,31,32,33,34,35,30],lower=[41,36,37,38],foxTurn=[42,43,44,45]
export function foxStamp(c,sheet,s,x,y,face,height,pose,phase,age,turn=0,far=false,remaining=Infinity){
  place(c,s,x,y,face,height/37,far?.12:.34,0,far)
  if(pose==='walk'||pose==='run')sequence(c,sheet,walk,(phase%1)*6)
  else if(pose==='turn')sequence(c,sheet,foxTurn,turn*3)
  else if(pose==='graze'){
    if(Math.min(age,remaining)<.48)sequence(c,sheet,lower,Math.min(age,remaining)*3/.48)
    else between(c,sheet,38,39,.5+.5*Math.sin((age-.48)*5.7-Math.PI/2))
  }else if(pose==='look')between(c,sheet,41,42,.5+.5*Math.sin(age*2))
  else if(pose==='rest')stamp(c,sheet,47)
  else if(pose==='sit')between(c,sheet,46,47,clamp((age-2.6)/.72))
  else stamp(c,sheet,46)
  c.restore()
}
export function gateStamp(c,sheet,s,a){
  // 7D frame zero includes a short backward withdrawal. Keep the head
  // toward the scent while the feet cycle in reverse.
  const phase=(a.x*a.sign/28+20)%1
  const pose=!a.frame?'walk':a.frame===1?'look':'graze'
  foxStamp(c,sheet,s,0,0,a.sign,105,pose,phase,a.elapsed,0,false,a.end-a.start-a.elapsed)
}

const slow=[62,63,64,65,66,67,68,69],fast=[70,71,72,73,74,75,76,77]
const short=[78,79,80,81,82,83],long=[84,85,86,87,88,89]
const hareTurn=[58,59,60,61]
export function hareStamp(c,sheet,s,x,y,face,height,pose,phase,beat,turn,young,far){
  const run=pose==='run',moving=run||pose==='hop'||pose==='walk'
  const lift=moving?(run?10:6)*Math.sin(Math.PI*phase)**2:0
  place(c,s,x,y,face,height/44,far?.12:.24,lift,far)
  let i
  if(moving){
    const frames=young?(run?long:short):(run?fast:slow)
    i=frames[Math.floor(phase*frames.length)]
  }else if(pose==='turn')i=young?(turn>.6?95:94):hareTurn[Math.round(3*turn)]
  else if(pose==='graze')i=(young?92:54)+(Math.sin(beat*2.8)>0?1:0)
  else if(pose==='look')i=young?91:(Math.sin(beat)>0?52:53)
  else i=young?90:48
  stamp(c,sheet,i)
  c.restore()
}
