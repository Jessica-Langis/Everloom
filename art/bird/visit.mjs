import {excursionEngine} from '../../engine/behavior.mjs'
import {resident,departure} from '../../engine/resident.mjs'
import {coastalWeather} from '../../study/weather.js'

import {nestingCalendar} from './nest.mjs'
export const oakNest=nestingCalendar(123)
const lip=[48,130],inside=[41,149]

// Coordinates on the existing 800 x 450 yard survey. One route per
// crossing, passing in front of the cottage from the old oak.
const rail=[[212,227.4],[227,227.5],[242,227.7]]
const gateRail=[[219,214],[234,222],[249,222]]
function gateContact(point){
  const i=rail.indexOf(point)
  return i<0?point:gateRail[i]
}
const stones=[[606,227],[626,225],[645,223]]

export function songbirdRoute(home,species,salt,perches,calendar){
  return excursionEngine({
    salt,interval:123,
    plan(ctx){
      const bird=resident(ctx.seed,home,species,salt)
      const nest=calendar?.(ctx.seed,ctx.time)
      if(nest && ctx.time===nest.launch-12){
        ctx.add({hidden:true},12)
        const young={id:bird.id+'/young/'+nest.block,scale:.88,young:true}
        ctx.add({...young,kind:'emerge',from:inside,to:lip,arc:0},1.24)
        ctx.add({...young,kind:'look',from:lip,to:lip,arc:0},2.2)
        ctx.add({...young,kind:'fly',from:lip,to:rail[0],arc:32},1.6)
        ctx.add({...young,kind:'perch',from:rail[0],to:rail[0],arc:0},4)
        ctx.add({...young,kind:'fly',from:rail[0],to:[830,112],arc:60},3.2)
        return
      }
      if(ctx.random()<.35)return
      ctx.add({hidden:true},3+ctx.random()*85)
      const day=departure(ctx,bird)
      if(day.shelter)return
      const wind=coastalWeather(ctx.time).strength
      const route=ctx.choose(perches.map(({weight},i)=>[i,weight(day,bird)]))
      const {points,moss}=perches[route]
      let point=[-30,98+ctx.random()*70]
      let carrying=false,left=false,food=false
      const stage=calendar?.(ctx.seed,ctx.time).stage
      const action=(kind,time,to=point,arc=0)=>{
        ctx.add({kind,from:point,to,arc,carrying,left,food,route,id:bird.id,scale:bird.scale},time)
        point=to
      }
      const fly=(to,arc)=>action('fly',.27+(to[0]-point[0])/(227+42*ctx.random()+21*wind),to,arc)
      const deliver=()=>{
        action('fly',.32+(point[0]-lip[0])/252,lip,44)
        action('perch',.72+ctx.random())
        action('enter',.68,inside)
        carrying=false
        left=false
        ctx.add({hidden:true},stage==='sit'?19:2.2)
        action('emerge',1.06,lip)
        action('look',.76+ctx.random())
        fly([830,104],48)
      }
      if((stage==='feed' && ctx.random()<.72) || (stage==='sit' && ctx.random()<.33)){
        point=[830,105+ctx.random()*80]
        left=true
        food=carrying=stage==='feed'
        deliver()
        return
      }
      fly(points[0],18+ctx.random()*22)
      const wait=()=>action('perch',.68+ctx.random()*1.8)
      wait()
      const stops=ctx.random()<.45?2:3
      for(let i=1;i<stops;i++){
        const choice=ctx.choose([['look',1+bird.caution],['preen',.56],['peck',day.hunger*2]])
        action(choice,choice==='peck'?.42:.45+ctx.random()*.8)
        action('hop',.19+ctx.random()*.08,points[i],5+ctx.random()*3)
        wait()
      }
      if(moss && stage==='build' && day.nesting && ctx.random()<.67){
        action('collect',.57)
        carrying=true
        left=true
        wait()
        deliver()
        return
      }else if(ctx.random()<day.hunger)action('peck',.5)
      fly([830,42+ctx.random()*88],39+ctx.random()*29)
    },
    pose(a,u){
      if(a.kind==='enter'||a.kind==='emerge'){
        // Rise behind the fixed rim, pause with just the head showing,
        // then spring forward onto the lining. Reverse for the dive in.
        const v=a.kind==='enter'?1-u:u
        const ease=t=>t*t*(3-2*t)
        const rise=ease(Math.min(1,v/.37))
        const jump=ease(Math.max(0,(v-.63)/.37))
        const x=inside[0]+(lip[0]-inside[0])*jump
        const y=inside[1]-12*rise-7*jump-5*Math.sin(Math.PI*jump)
        return {frame:0,x,y,u,airborne:v<.96,load:a.carrying}
      }
      const flying=a.kind==='fly',hop=a.kind==='hop'
      const arrival=flying && (a.from[0]<0 || a.left)
      // Constant cruise with a short braking interval or launch ramp.
      const ramp=z=>z<.3?z*z/.51:(z-.15)/.85
      const q=flying?(arrival?1-ramp(1-u):ramp(u)):u
      const lift=4*a.arc*q*(1-q)
      // Project the original route onto the replacement gate only when
      // posing. Keep the original landing schedule and flight distances.
      const from=gateContact(a.from),to=gateContact(a.to)
      const x=from[0]+(to[0]-from[0])*q
      const y=from[1]+(to[1]-from[1])*q-lift
      const elapsed=u*(a.end-a.start)
      const contact=arrival?a.end-a.start-elapsed:elapsed
      let frame=0
      if(flying){
        const beat=elapsed*9.4
        frame=contact<.045?8:contact<.105?12:contact<.18?7:
          beat%5>3.9?3:[6,5,4,5][Math.floor(beat*4)%4]
      }else if(hop)frame=u<.2 || u>.8?2:3
      else if(a.kind==='look')frame=1
      else if(a.kind==='preen')frame=10
      else if(a.kind==='collect'||a.kind==='peck')frame=u<.2||u>.8?2:9
      return {frame,x,y,u,airborne:hop||flying,arrival,
        load:a.carrying || (a.kind==='collect' && u>.6)}
    }
  })
}

export const yardBird=songbirdRoute('homestead','chickadee',54171,[
  {points:rail,weight:(_,bird)=>1+bird.preference},
  {points:stones,moss:true,weight:day=>day.nesting?2:1},
  {points:[[444,95],[459,92],[475,89]],weight:day=>day.nesting?0:.25}
],oakNest)
