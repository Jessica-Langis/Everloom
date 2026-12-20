import {groveBirdLight} from '../bird/paint.mjs'
import {visibleNight,hourOfDay} from '../../engine/night.mjs'
import {excursionEngine} from '../../engine/behavior.mjs'
import {resident} from '../../engine/resident.mjs'
import {rainfall} from '../../engine/rainfall.mjs'
import {poolLife} from './pool.mjs'

// Visits begin after the squirrel and tit have gone to shelter. Their
// longest outings are under one minute. Do not interrupt either route.
const settleAt=1.56
export const owlFlightTime=3.3
const rootX=666,rootY=498
const brakeAt=1.275,extendFor=.126
const smoothOwl=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export const duskOwl=excursionEngine({
  interval:540,salt:30787,
  plan(ctx){
    const delay=10+ctx.random()*463
    const time=ctx.time+delay,hour=hourOfDay(time)
    if(hour>=4.5 && hour<19+1/60)return
    if((hour>=21.5||hour<4.5) && ctx.random()>.24)return
    // Admit a complete visit only in deep twilight or darker. Include
    // the longest possible hold so dawn never cuts off the departure.
    if(Math.min(visibleNight(time),visibleNight(time+39))<.35)return
    const owl=resident(ctx.seed,'G','owl',30787)
    if(ctx.random()>.16+.12*owl.preference||rainfall(ctx.seed,time).rain>.42)return
    ctx.add({hidden:true},delay)
    ctx.add({size:.84*owl.scale,scan:4+ctx.random()*2,hold:2+ctx.random()*3},21+ctx.random()*18)
  },
  pose(a,u){
    const duration=a.end-a.start,t=u*duration
    const leaving=t-(duration-owlFlightTime)
    if(t<settleAt){
      const v=t/settleAt
      // Brake and bring the feet forward over the root.
      const x=rootX-390*(1-v)*(1-.76*v)
      const y=rootY-168*(1-v)*(1+.28*v)
      return {x,y,phase:'arrive',flight:t,frame:t<brakeAt?8:t<1.46?11:12}
    }
    if(leaving>0){
      const v=leaving/owlFlightTime
      return {x:rootX+1170*v*(.38+.62*v),y:rootY-218*v-66*Math.sin(Math.PI*v),
        phase:'leave',flight:leaving,frame:leaving<extendFor?7:8}
    }
    const frame=t<settleAt+.13?12:t<settleAt+.29?4:
      leaving>-.105?6:leaving>-.22?5:leaving>-.51?4:0
    const look=smoothOwl((t-a.scan)/.37)*(1-smoothOwl((t-a.scan-a.hold)/.43))
    const watch=smoothOwl((leaving+3.7)/.42)*(1-smoothOwl((leaving+1.16)/.45))
    const blink=1-smoothOwl(Math.abs(t-3.2)/.113)
    const lean=1-smoothOwl(Math.abs(Math.min(t-settleAt-.29,-leaving-.51))/.21)
    return {x:rootX,y:rootY,phase:'perch',frame,lean,look:look+watch,blink}
  }
})

function owlCell(c,image,cell,x,y){
  c.drawImage(image,cell*200,0,200,128,-x,-y,200,128)
}
function glide(c,image,p){
  // Keep the painted head level. The far and near shoulders are separate
  // pivots on the same glide pose. Leave longer glides between power strokes.
  const t=p.flight
  const inbound=p.phase==='arrive'
  const power=inbound?smoothOwl((t-.55)/.56):
    1-smoothOwl((t-1.06)/.55)+.75*smoothOwl((t-2.25)/.33)
  // Meet both raised-wing poses with the same stroke and eye position.
  const beat=t-(inbound?brakeAt:extendFor)
  const lift=power*Math.cos(14*beat)+.08*Math.sin(5*t)
  const fold=1-smoothOwl(Math.abs(beat)/.26)
  c.translate(-84+(inbound?-19:9)*fold,-103+3*lift-24*fold)
  for(const far of [true,false]){
    c.save()
    const x=far?105:88,y=far?76:75
    c.translate(x,y)
    c.rotate((far?1:-1)*(.47-.56*lift))
    owlCell(c,image,far?10:9,x,y)
    c.restore()
    if(far)owlCell(c,image,8,0,0)
  }
}
function watchPond(c,image,p,attention){
  owlCell(c,image,0,66,116)
  const t=p.elapsed
  const yaw=Math.max(p.look,attention)
  c.translate(7+3*yaw,-81+.72*Math.sin(2.5*t)+2*attention+6*p.lean)
  c.rotate(.028*Math.sin(1.8*t)+.17*attention)
  c.scale(.51,.51)
  // Move the near eye continuously between the painted head angles.
  const position=yaw*2
  const eye=-7+24*yaw
  for(let i=0;i<3;i++){
    const weight=1-Math.abs(position-i)
    if(weight<=0)continue
    c.globalAlpha=i<position?Math.min(1,weight*2):smoothOwl((weight-.25)*2)
    owlCell(c,image,i+1,[65,134,102][i]-eye,45)
  }
  if(p.blink>0&&yaw<.05){
    c.globalAlpha=p.blink
    owlCell(c,image,13,86,55)
  }
}
const talons={4:[90,118],5:[103,119],6:[101,121],7:[94,120],11:[83,118],12:[93,116]}
export function owlActor(image,seed,t,scene){
  const p=duskOwl.sample(seed,t)
  if(!p)return
  // A real frog visit can draw a glance. Never start a second visit.
  const f=poolLife.frog.sample(seed,t)
  const attention=f?smoothOwl(f.elapsed/.65)*smoothOwl((f.end-t)/.55)*
    smoothOwl((p.elapsed-3.5)/.6)*smoothOwl((p.end-t-owlFlightTime-1)/.6):0
  return c=>{
    c.save()
    const distance=rootY-p.y
    if(distance<32){
      c.globalAlpha=.56*(1-distance/32)
      c.fillStyle='#221606'
      c.beginPath()
      c.ellipse(rootX-6,rootY,22,3,-.06,0,2*Math.PI)
      c.fill()
      c.globalAlpha=1
    }
    groveBirdLight(c,scene,p.x*800/1671,p.y*450/941)
    c.translate(p.x,p.y)
    c.scale(p.size,p.size)
    // Brief compression on landing and a forward lean before pushing off.
    if(p.lean)c.rotate(p.lean*(p.frame===4?-.145:.16))
    if(p.frame===8)glide(c,image,p)
    else if(!p.frame)watchPond(c,image,p,attention)
    else owlCell(c,image,p.frame,...talons[p.frame])
    c.restore()
  }
}
