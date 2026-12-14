import {lightOffset,skyHash} from '../../engine/night.mjs'
import {excursionEngine} from '../../engine/behavior.mjs'
import {rainfall} from '../../engine/rainfall.mjs'

// A fox travels the far side of the closed gate. No path through the yard.
export const gateFox=excursionEngine({
  interval:330,salt:73093,
  plan(ctx){
    if(ctx.random()>.23)return
    const delay=18+ctx.random()*204
    const t=ctx.time+delay,hour=(8+t/3600)%24
    if(hour>=4.5 && hour<17.5)return
    if((hour>20||hour<4.5) && ctx.random()>.21)return
    if(rainfall(ctx.seed,t).rain>.46)return
    // Independent draw keeps retained routes and rabbit cues identical.
    if(Math.abs(lightOffset(t))>6.5 && skyHash(ctx.seed^73093,Math.floor(ctx.time/330))>.22)return
    ctx.add({hidden:true},delay)
    const sign=ctx.random()<.5?1:-1
    const speed=29+ctx.random()*9
    let x=230-64*sign
    const step=(frame,duration,to=x)=>{
      ctx.add({frame,sign,from:x,to},duration)
      x=to
    }
    const walk=to=>step(0,Math.abs(to-x)/speed,to)
    if(ctx.random()<.8){
      walk(226-14*sign+ctx.random()*2)
      step(1,.65+ctx.random())
      step(ctx.random()<.6?2:3,1.4+ctx.random()*2)
      step(1,.6+ctx.random()*.9)
    }
    walk(230+64*sign)
  },
  pose(a,u){
    const x=a.from+(a.to-a.from)*u
    return {x,stride:Math.abs(x-a.from)*Math.PI/10}
  }
})
