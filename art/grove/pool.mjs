import {excursionEngine} from '../../engine/behavior.mjs'
import {coastalWeather} from '../../study/weather.js'

const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export const poolLife={}
for(const [id,salt,interval,chance,min,span] of [
  ['frog',1723,107,.72,11,24],['dragonfly',8321,78,.8,9,5],
  ['butterfly',961,94,.76,10,7],['deer',2999,277,.42,8,5]
]){
  poolLife[id]=excursionEngine({
    salt,interval,
    plan(ctx){
      const delay=2+ctx.random()*(interval-min-span-4)
      const weather=coastalWeather(ctx.time+delay)
      const exposure=id==='butterfly'?weather.cover(290,330):id==='dragonfly'?weather.gust(580)*.5:0
      if(ctx.random()>chance*(1-.65*exposure))return
      ctx.add({hidden:true},delay)
      ctx.add({offset:ctx.random(),dip:ctx.random()<.65,reverse:ctx.random()<.5},min+span*ctx.random())
    },
    pose(a,u){return {u,visibility:smooth(Math.min(u,1-u)*12)}}
  })
}

function insect(c,image,cell,x,y,size,angle,fold){
  c.translate(x,y)
  c.rotate(angle)
  c.scale(cell===1?1:fold,cell===1?fold:1)
  c.drawImage(image,cell===1?627:0,cell===1?0:627,627,627,-size/2,-size/2,size,size)
}
export function pondActors(image,seed,t){
  const actors={}
  const f=poolLife.frog.sample(seed,t)
  if(f)actors.frog=c=>{
    const x=880+f.offset*14,y=698+(x-880)*.42
    c.clip(new Path2D('M856 655H929V719L858 690Z'))
    c.translate(x,y+19*(1-f.visibility))
    c.fillStyle='#251b1288'
    c.beginPath()
    c.ellipse(0,0,12,2,0,0,2*Math.PI)
    c.fill()
    c.drawImage(image,0,0,627,627,-18,-25-.42*Math.sin(4*t),36,36)
  }
  const d=poolLife.deer.sample(seed,t)
  if(d)actors.deer=c=>{
    // The far bank hides the lower body and feet.
    c.clip(new Path2D('M976 331H1110L1090 372L1084 386L1074 384L1057 390L1044 387L1034 390L1010 383Z'))
    const u=d.reverse?1-d.u:d.u
    c.translate(963+160*u,383+1.1*Math.sin(42*u))
    c.scale(d.reverse?-1:1,1)
    c.globalAlpha=.72*d.visibility
    c.drawImage(image,627,627,627,627,-24,-24,48,48)
  }
  const b=poolLife.butterfly.sample(seed,t)
  if(b)actors.butterfly=c=>{
    const fly=1-smooth((b.u-.26)*6)*smooth((.74-b.u)*6)
    const p=(b.u-.5)*fly
    const x=556+248*p+fly*13*Math.sin(3*t)
    const y=664-134*fly+fly*16*Math.sin(t*4.4)
    c.globalAlpha=.85*b.visibility
    insect(c,image,2,x,y,21,.5+fly*Math.sin(2*t),.18+.82*Math.abs(Math.sin(t*1.3+17.7*(b.elapsed-Math.min(.67,Math.max(.33,b.u))*(b.end-b.start)))))
  }
  const a=poolLife.dragonfly.sample(seed,t)
  if(a)actors.dragonfly=c=>{
    const dt=a.elapsed-(a.end-a.start)*.5
    const contactX=1130+a.offset*160,contactY=608+a.offset*28
    const dip=a.dip?1-smooth(Math.abs(dt)/.94):0
    const hover=1-dip
    const perch=smooth((a.u-.07)*10)*smooth((.35-a.u)*10)
    const x=contactX-9+hover*(-380*(a.u-.5)**3*4+6*Math.sin(4*t))
    const y=contactY-5-hover*(52+12*Math.sin(t*2.1))
    if(a.dip && dt>0 && dt<2.6){
      const u=dt/2.6
      c.strokeStyle='#ebd7a0'
      c.globalAlpha=.44*Math.sin(Math.PI*u)*(1-u)
      c.beginPath()
      c.ellipse(contactX,contactY,43*u,8*u,0,0,2*Math.PI)
      c.stroke()
    }
    c.globalAlpha=.82*a.visibility
    insect(c,image,1,x+(1300-x)*perch,y+(523-y)*perch,24,
      .5*dip+.08*Math.sin(2*t)*hover*(1-perch),
      .3+.37*Math.abs(Math.sin(69*t))*(1-perch)+.48*perch)
  }
  return actors
}
