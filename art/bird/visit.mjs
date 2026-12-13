import {excursionEngine} from '../../engine/behavior.mjs'
import {resident,departure} from '../../engine/resident.mjs'
import {coastalWeather} from '../../study/weather.js'

// Coordinates on the existing 800 x 450 yard survey. One route per
// crossing, passing in front of the cottage from the old oak.
const rail=[[212,227.4],[227,227.5],[242,227.7]]
const stones=[[606,227],[626,225],[645,223]]

export function songbirdRoute(home,species,salt,perches){
  return excursionEngine({
    salt,interval:123,
    plan(ctx){
      const bird=resident(ctx.seed,home,species,salt)
      if(ctx.random()<.35)return
      ctx.add({hidden:true},3+ctx.random()*85)
      const day=departure(ctx,bird)
      if(day.shelter)return
      const wind=coastalWeather(ctx.time).strength
      const route=ctx.choose(perches.map(({weight},i)=>[i,weight(day,bird)]))
      const {points,moss}=perches[route]
      let point=[-30,98+ctx.random()*70]
      let carrying=false
      const action=(kind,time,to=point,arc=0)=>{
        ctx.add({kind,from:point,to,arc,carrying,route,id:bird.id,scale:bird.scale},time)
        point=to
      }
      const fly=(to,arc)=>action('fly',.27+(to[0]-point[0])/(227+42*ctx.random()+21*wind),to,arc)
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
      if(moss && day.nesting && ctx.random()<.67){
        action('collect',.57)
        carrying=true
        wait()
      }else if(ctx.random()<day.hunger)action('peck',.5)
      fly([830,42+ctx.random()*88],39+ctx.random()*29)
    },
    pose(a,u){
      const flying=a.kind==='fly',hop=a.kind==='hop'
      const arrival=flying && a.from[0]<0
      // Constant cruise with a short braking interval or launch ramp.
      const ramp=z=>z<.3?z*z/.51:(z-.15)/.85
      const q=flying?(arrival?1-ramp(1-u):ramp(u)):u
      const lift=4*a.arc*q*(1-q)
      const x=a.from[0]+(a.to[0]-a.from[0])*q
      const y=a.from[1]+(a.to[1]-a.from[1])*q-lift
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
  {points:stones,moss:true,weight:day=>day.nesting?2:1}
])
