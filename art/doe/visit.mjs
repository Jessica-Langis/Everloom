import {excursionEngine} from '../../engine/behavior.mjs'

// Ground coordinates in the 800 x 450 yard. A shallow loop skirts the roots
// on the near side, then returns behind the trunk on the gate side.
export const yardDoe=excursionEngine({
  interval:210,salt:74623,
  plan(ctx){
    if(ctx.random()>.58)return
    ctx.add({hidden:true},5+ctx.random()*128)
    const encounter=ctx.choose([['pass',5],['graze',4],['rest',1]])
    const speed=36+ctx.random()*8
    const turn=199+ctx.random()*23
    let x=-60
    const move=to=>{
      ctx.add({kind:'walk',encounter,from:x,to},Math.abs(to-x)/speed)
      x=to
    }
    const stay=(kind,duration)=>ctx.add({kind,encounter,from:x,to:x},duration)
    if(encounter==='rest'){
      move(79+ctx.random()*16)
      stay('settle',1.4)
      stay('rest',14+ctx.random()*15)
      stay('rise',1.5)
    }else if(encounter==='graze'){
      move(155+ctx.random()*23)
      stay('graze',4+ctx.random()*4)
    }
    move(turn)
    stay('turn',1.65)
    move(12)
  },
  pose(a,u){
    const returning=a.to<a.from
    const x=a.from+(a.to-a.from)*u
    const phase=a.kind==='turn'?u*u*(3-2*u): returning?1:0
    const y=355-13*Math.min(1,Math.max(0,(x-95)/100))-34*phase-12*phase*Math.min(1,Math.max(0,(190-x)/100))
    return {x,y,u,phase,returning}
  }
})
