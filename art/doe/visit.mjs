import {excursionEngine} from '../../engine/behavior.mjs'

// Coordinates along the path are in native yard pixels. Keep the animal
// moving behind the oak and the stone outcrop until completely screened.
export const yardDoe=excursionEngine({
  interval:210,salt:74623,
  plan(ctx){
    if(ctx.random()>.58)return
    ctx.add({hidden:true},5+ctx.random()*160)
    const stop=220+ctx.random()*27
    const stride=39+ctx.random()*8
    const walk=(from,to)=>ctx.add({kind:'walk',from,to},(to-from)/stride)
    const wait=(kind,duration)=>ctx.add({kind,from:stop,to:stop},duration)
    walk(96,stop)
    wait('watch',1.2+ctx.random()*2)
    if(ctx.random()<.78){
      wait('browse',3.5+ctx.random()*4)
      wait('watch',1+ctx.random()*2)
    }
    walk(stop,445)
  },
  pose(a,u){return {x:a.from+(a.to-a.from)*u}}
})
