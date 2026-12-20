import {hourOfDay} from '../../engine/night.mjs'
import {meadow} from '../../engine/meadow.mjs'
import {rainfall} from '../../engine/rainfall.mjs'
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
    stay('turn',.92)
    move(12)
  },
  pose:yardStep
})

// Reserve the mother's original schedule. A young follower can only trail
// an existing crossing. A solitary buck uses otherwise empty windows.
export const yardCompanion=excursionEngine({
  interval:yardDoe.interval,salt:91637,
  plan(ctx){
    const block=Math.floor(ctx.time/yardDoe.interval)
    const mother=yardDoe.plan(ctx.seed,block)
    const fawn=mother.length>0
    if(fawn && mother[1].encounter!=='pass')return
    const delay=fawn?mother[0].end-ctx.time+2.15+ctx.random()*.45:12+ctx.random()*128
    ctx.add({hidden:true},delay)
    const {phase,year}=meadow(ctx.seed,ctx.time)
    const hour=hourOfDay(ctx.time)
    if(hour<5 || hour>20 || rainfall(ctx.seed,ctx.time).rain>.48)return
    if(fawn?(phase<.2 || phase>.47 || ctx.random()>.48):
      (phase<.42 || phase>.81 || ctx.random()>.16))return
    const role=fawn?'fawn':'buck'
    const id=ctx.seed+'/yard/'+role+(fawn?'/'+year:'')
    const speed=fawn?(mother[1].to+60)/(mother[1].end-mother[1].start):29+ctx.random()*7
    let x=-72
    const add=(kind,to,seconds)=>{
      ctx.add({role,id,kind,from:x,to},seconds)
      x=to
    }
    const walk=to=>add('walk',to,Math.abs(to-x)/speed)
    walk(fawn?113+ctx.random()*12:147+ctx.random()*25)
    add('listen',x,fawn?.55+ctx.random()*.65:1.9+ctx.random()*3.4)
    walk(fawn?mother[1].to-9:197+ctx.random()*12)
    add('turn',x,fawn?.76:1.09)
    walk(10)
  },
  pose:yardStep
})

export function yardStep(a,u){
    const returning=a.to<a.from
    const x=a.from+(a.to-a.from)*u
    const phase=a.kind==='turn'?u*u*(3-2*u):returning?1:0
    const y=355-13*Math.min(1,Math.max(0,(x-95)/100))-34*phase-12*phase*Math.min(1,Math.max(0,(190-x)/100))
    return {x,y:y+(a.role==='fawn'?13*(1-phase):0),u,phase,returning}
}
