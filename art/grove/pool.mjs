import {visibleNight,hourOfDay} from '../../engine/night.mjs'
import {excursionEngine} from '../../engine/behavior.mjs'
import {coastalWeather} from '../../study/weather.js'
import {meadow} from '../../engine/meadow.mjs'
import {rainfall} from '../../engine/rainfall.mjs'
import {frogPose,paintFrog} from '../animals/frog.mjs'
import {dragonflyPose,paintDragonfly} from '../animals/dragonfly.mjs'

const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export const poolLife={}
for(const [id,salt,interval,chance,min,span] of [
  ['frog',1723,107,.72,11,24],['dragonfly',8321,65,.88,9,5],
  ['butterfly',961,79,.86,10,7],['deer',2999,277,.42,8,5]
]){
  poolLife[id]=excursionEngine({
    salt,interval,
    plan(ctx){
      const delay=2+ctx.random()*(interval-min-span-4)
      const weather=coastalWeather(ctx.time+delay)
      const exposure=id==='butterfly'?weather.cover(290,330):id==='dragonfly'?weather.gust(580)*.5:0
      const hour=hourOfDay(ctx.time+delay)
      if((id==='dragonfly'||id==='butterfly') && visibleNight(ctx.time+delay)>0)return
      // Seasonal and weather availability (Assignment 5B). Insects fly from
      // late spring to early autumn and shelter from rain; frogs mostly lie
      // dormant through midwinter. Existing poses and routes are unchanged.
      const season=meadow(ctx.seed,ctx.time+delay).phase
      if(id==='dragonfly' && (season<.2 || season>.72))return
      if(id==='butterfly' && (season<.12 || season>.78))return
      if((id==='dragonfly'||id==='butterfly') && rainfall(ctx.seed,ctx.time+delay).rain>.3)return
      if(id==='frog' && season>.78 && season<.97 && ctx.random()<.85)return
      const activity=hour>=6&&hour<19.5?1:id==="frog"?1.25:id==="deer"?.65:0
      if(ctx.random()>=activity*chance*(1-.65*exposure))return
      ctx.add({hidden:true},delay)
      ctx.add({offset:ctx.random(),dip:ctx.random()<.65,reverse:ctx.random()<.5},min+span*ctx.random())
    },
    pose(a,u){return {u,visibility:smooth(Math.min(u,1-u)*12)}}
  })
}

export function butterfly(c,image,x,y,size,angle,fold){
  c.translate(x,y)
  c.rotate(angle)
  c.scale(fold,1)
  c.drawImage(image,0,627,627,627,-size/2,-size/2,size,size)
}
export function pondActors(image,seed,t,sheet,dragonfly){
  const actors={}
  const f=poolLife.frog.sample(seed,t)
  if(f)actors.frog=c=>paintFrog(c,sheet,frogPose(f))
  const d=poolLife.deer.sample(seed,t)
  if(d)actors.deer=c=>{
    // The far bank hides the lower body and feet.
    c.clip(new Path2D('M976 331H1110L1090 372L1084 386L1074 384L1057 390L1044 387L1034 390L1010 383Z'))
    const u=d.reverse?1-d.u:d.u
    c.translate(946+192*u,383+1.1*Math.sin(42*u))
    c.scale(d.reverse?-1:1,1)
    c.globalAlpha=.72
    c.drawImage(image,627,627,627,627,-24,-24,48,48)
  }
  const b=poolLife.butterfly.sample(seed,t)
  if(b)actors.butterfly=c=>{
    const fly=1-smooth((b.u-.26)*6)*smooth((.74-b.u)*6)
    const p=(b.u-.5)*fly
    const x=556+248*p+fly*13*Math.sin(3*t)
    // Fly below the foreground before the excursion ends, at every scale.
    const edge=1-smooth(Math.min(b.u,1-b.u)/.24)
    const y=664-134*fly+fly*16*Math.sin(t*4.4)+540*edge
    c.globalAlpha=.85
    butterfly(c,image,x,y,23,.5+fly*Math.sin(2*t),.18+.82*Math.abs(Math.sin(t*1.3+17.7*(b.elapsed-Math.min(.67,Math.max(.33,b.u))*(b.end-b.start)))))
  }
  const a=poolLife.dragonfly.sample(seed,t)
  if(a)actors.dragonfly=c=>paintDragonfly(c,dragonfly,dragonflyPose(a))
  return actors
}
