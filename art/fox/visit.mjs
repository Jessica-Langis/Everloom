import {lightOffset,skyHash,hourOfDay} from '../../engine/night.mjs'
import {excursionEngine} from '../../engine/behavior.mjs'
import {rainfall} from '../../engine/rainfall.mjs'

// A fox travels the far side of the closed gate. No path through the yard.
export const gateFox=excursionEngine({
  interval:330,salt:73093,
  plan(ctx){
    if(ctx.random()>.23)return
    const delay=18+ctx.random()*204
    const t=ctx.time+delay,hour=hourOfDay(t)
    // Foxes keep to dusk and night; the rare daytime visit is an independent draw.
    if(hour>=4.5 && hour<17.5 && skyHash(ctx.seed^40213,Math.floor(ctx.time/330))>.02)return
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
    // Most visits come to the gate, test the air and sniff where rabbits
    // were feeding. Some investigate a second spot, double back or simply
    // pass. Every stop stays inside the surveyed lane behind the fence.
    const sniff=()=>step(ctx.random()<.6?2:3,1.4+ctx.random()*2)
    const visit=ctx.random()
    if(visit<.8){
      walk(226-14*sign+ctx.random()*2)
      step(1,.65+ctx.random())
      sniff()
      if(visit<.45){
        // Continue exploring along the fence, away from the first stop.
        walk(x+sign*(9+ctx.random()*16))
        step(1,.5+ctx.random()*.6)
        sniff()
      }else if(visit<.6){
        // Hesitate, withdraw a few steps, then return to the first scent.
        const mark=x
        walk(x-sign*(8+ctx.random()*10))
        step(1,.8+ctx.random()*.9)
        walk(mark+sign*(2+ctx.random()*3))
        sniff()
      }
      step(1,.6+ctx.random()*.9)
    }
    walk(230+64*sign)
  },
  pose(a,u){
    const x=a.from+(a.to-a.from)*u
    return {x,stride:Math.abs(x-a.from)*Math.PI/10}
  }
})
