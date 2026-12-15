import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'
import {songbirdPainter} from '../art/bird/paint.mjs'
import {poolLife,pondActors} from '../art/grove/pool.mjs'

// Each rail is the same visit at a different viewing distance.
const railSites={
  kingdom:{post:[416,228],scale:.27,flower:[304,337],wing:.31},
  tournament:{post:[182,331],scale:.87,flower:[310,362],wing:.65}
}
const railVisit=excursionEngine({
  salt:5017,interval:123,
  plan(ctx){
    ctx.add({hidden:true},4+ctx.random()*85)
    if(visibleNight(ctx.time)>0 || rainfall(ctx.seed,ctx.time).rain>.38 || ctx.random()>.68)return
    ctx.add({kind:'fly',arrival:true},2.8)
    ctx.add({kind:'look'},2+ctx.random()*3)
    ctx.add({kind:ctx.random()<.5?'preen':'look'},2+ctx.random()*3)
    ctx.add({kind:'fly',arrival:false},3.2)
  },
  pose(a,u){
    const flying=a.kind==='fly',v=flying?(a.arrival?1-u:u):0
    const beat=Math.floor(u*(a.end-a.start)*13)%4
    const frame=flying?(v<.04?8:v<.09?7:[6,5,4,5][beat]):a.kind==='preen'?10:1
    return {frame,u,airborne:flying,left:false,scale:1,
      x:(a.arrival?-1:1)*v*v*300,y:-v*128-18*Math.sin(Math.PI*v),fade:Math.min(1,6*(1-v))}
  }
})
function wingVisit(s,t,bloom){
  if(bloom<.34 || s.rain>.28)return
  return poolLife.butterfly.sample((s.seed^1039)>>>0,t)
}
export function kingdomVisitors(art){
  const bird=songbirdPainter(art.chickadee,railVisit)
  return (c,s,place,bloom)=>{
    const site=railSites[place],t=s.seconds
    if(!site || visibleNight(t)>0)return
    const visit=railVisit.sample(s.seed,t)
    if(visit){
      c.save()
      c.translate(...site.post)
      c.scale(site.scale,site.scale)
      c.globalAlpha=visit.fade
      bird(c,s)
      c.restore()
    }
    const seed=(s.seed^1039)>>>0
    if(!wingVisit(s,t,bloom))return
    const actor=pondActors(art.pool,seed,t,art.frog,art.dragonfly).butterfly
    c.save()
    c.translate(...site.flower)
    c.scale(site.wing,site.wing)
    c.translate(-556,-664)
    actor(c)
    c.restore()
  }
}
export function railInterest(s,lead=0){
  const t=s.seconds+lead
  if(visibleNight(t)>0)return 0
  const bird=railVisit.sample(s.seed,t)
  const env=s.environment
  const wings=wingVisit(s,t,env?(.27+.73*env.thorn.flower)*(1-env.oak.bare):.65)
  return (bird?.kind==='look'?.13:bird?.arrival?.18:0)+(wings?.08:0)
}
