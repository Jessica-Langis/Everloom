import {holdCoast,rampCoast} from './heron.mjs'
import {meadow} from './meadow.mjs'
import {deerPainter} from '../art/doe/paint.mjs'
import {drawFoxPose} from '../art/fox/paint.mjs'
import {createHare} from '../study/hare.js'
import {fieldHare} from './hare-painter.mjs'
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
    ctx.add({hidden:true},4+ctx.random()*72)
    if(visibleNight(ctx.time)>0 || rainfall(ctx.seed,Math.max(0,ctx.time-18)).rain>.38 || ctx.random()>.68)return
    // The same bird crosses the western meadow before reaching the rail.
    // Travel between these disjoint habitats is off camera.
    ctx.add({kind:'cross',individual:'rail-bird'},14)
    ctx.add({hidden:true},12)
    ctx.add({kind:'fly',arrival:true,individual:'rail-bird'},2.8)
    ctx.add({kind:'look'},2+ctx.random()*3)
    ctx.add({kind:ctx.random()<.5?'preen':'look'},2+ctx.random()*3)
    ctx.add({kind:'fly',arrival:false},3.2)
  },
  pose(a,u){
    if(a.kind==='cross')return {x:-20+1390*u,y:235-41*u+9*Math.sin(u*10),
      frame:[6,5,4,5][Math.floor(a.start*3+u*168)%4],airborne:true,left:false,scale:1}
    const flying=a.kind==='fly',v=flying?(a.arrival?1-u:u):0
    const beat=Math.floor(u*(a.end-a.start)*13)%4
    const frame=flying?(v<.04?8:v<.09?7:[6,5,4,5][beat]):a.kind==='preen'?10:1
    return {individual:'rail-bird',frame,u,airborne:flying,left:false,scale:1,
      x:(a.arrival?-1:1)*v*v*300,y:-v*128-18*Math.sin(Math.PI*v)}
  }
})
function wingVisit(s,t){
  const seed=(s.seed^1039)>>>0
  const flight=poolLife.butterfly.sample(seed,t)
  return flight && rainfall(seed,flight.start).rain<=.28 && meadow(s.seed,flight.start).phase<=.86
}
export function kingdomVisitors(art){
  const bank=bankPainter(art)
  const bird=songbirdPainter(art.chickadee,railVisit)
  return (c,s,place)=>{
    const site=railSites[place],t=s.seconds
    if(place==='kingdom')bank(c,s)
    const visit=railVisit.sample(s.seed,t)
    if(place==='panorama' && visit?.kind==='cross'){
      c.save()
      c.translate(visit.x,visit.y)
      c.scale(.28,.28)
      c.translate(-visit.x,-visit.y)
      bird(c,s)
      c.restore()
    }
    if(!site)return
    if(visit && visit.kind!=='cross'){
      c.save()
      c.translate(...site.post)
      c.scale(site.scale,site.scale)
      // Extend the outer part of each flight to the edge of this view.
      const edge=(visit.arrival?site.post[0]:800-site.post[0])+20
      c.translate(visit.x*(edge/(300*site.scale)-1),0)
      bird(c,s)
      c.restore()
    }
    const seed=(s.seed^1039)>>>0
    if(!wingVisit(s,t))return
    const actor=pondActors(art.pool,seed,t,art.frog,art.dragonfly).butterfly
    c.save()
    c.translate(...site.flower)
    c.scale(site.wing,site.wing)
    c.translate(-556,-664)
    actor(c)
    c.restore()
  }
}
export function railCrossing(seed,t){
  return railVisit.sample(seed,t)?.kind==='cross'
}
export function railInterest(s,lead=0){
  const t=s.seconds+lead
  if(visibleNight(t)>0)return 0
  const bird=railVisit.sample(s.seed,t)
  const wings=wingVisit(s,t)
  return (bird?.kind==='look'?.13:bird?.arrival?.18:0)+(wings?.08:0)
}

// The western bank meets the cropped edge under the Coast-facing trees.
// One visitor owns the route at a time. Entry and exit lie outside the lens.
export const bankVisit=excursionEngine({
  salt:21913,interval:212,
  plan(ctx){
    ctx.add({hidden:true},8+ctx.random()*109)
    const dark=visibleNight(ctx.time),wet=rainfall(ctx.seed,Math.max(0,ctx.time-18)).rain
    if(wet>.62 || ctx.random()<.23)return
    const winter=meadow(ctx.seed,ctx.time).phase>.78
    const species=ctx.choose([['deer',3],['fox',1+dark*4],['hare',(winter?1:3)*(1-dark)],['bird',(winter?1:3)*(1-dark)]])
    const end=125+ctx.random()*23
    const travel=species==='bird'?3.4:species==='hare'?7:12
    ctx.add({species,from:33,to:end},travel)
    ctx.add({species,from:end,to:end},6+ctx.random()*15)
    ctx.add({species,from:end,to:33},travel)
  },
  pose(a,u){
    const walking=a.from!==a.to,back=a.to<a.from
    const x=a.from+(a.to-a.from)*u
    const y=262+(x-33)*.19-(walking && a.species==='bird'?48*Math.sin(Math.PI*u):0)
    return {x,y,u,walking,back}
  }
})
function bankPainter(art){
  let deer,hare
  const bird=songbirdPainter(art.chickadee,{sample(seed,t){
    const a=bankVisit.sample(seed,t)
    return {x:0,y:0,u:a.u,elapsed:a.elapsed,kind:a.walking?'fly':'look',
      frame:a.walking?[6,5,4,5][Math.floor(t*13)%4]:1,airborne:a.walking,scale:1}
  }})
  return (c,s)=>{
    const a=bankVisit.sample(s.seed,s.seconds)
    if(!a)return
    const {x,y,walking,back,elapsed,species}=a
    const scale={deer:.41,fox:.124,hare:.31,bird:.45}[species]
    c.save()
    c.translate(x,y)
    c.scale(back?-scale:scale,scale)
    if(species==='deer'){
      deer??=deerPainter(art.doe,null,'doe')
      const distance=Math.abs(x-a.from)/scale
      c.translate(-distance,0)
      deer(c,{...a,x:distance,y:0,phase:0,from:0,kind:walking?'walk':'graze'})
    }else if(species==='fox'){
      drawFoxPose(c,art.fox,{sign:1,frame:walking?0:2,stride:elapsed*8,elapsed})
    }else if(species==='hare'){
      hare??=createHare(art.sheet,fieldHare(art.forage))
      hare(c,s.seconds,true,()=>0,{...a,x:0,y:0,direction:1,to:walking,kind:walking?'hop':'graze',phase:(elapsed*1.6)%1})
    }else bird(c,s)
    c.restore()
  }
}

// The rock lies inside the cropped Kingdom aperture (right edge x=736).
// Keep both flight endpoints beyond it, even with the border disabled.
export function riverHeron(c,art,s){
  const age=(s.seconds+37*(s.seed%11))%319
  if(age>=201)return
  const landing=age<4,leaving=age>197
  const u=landing?1-age/4:leaving?(age-197)/4:0
  const step=holdCoast(age,54,4,66,4)
  const walking=step>0 && step<1
  const preen=holdCoast(age,97,1,6,1)
  const fish=holdCoast(age,142,2,4,2)
  const frame=u>0?(u<.09?6:[7,8,9,8][Math.floor(age*6)%4]):
    preen>.45?11:fish>.78?4:fish>.38?3:fish>0?2:walking?(Math.sin(age*6)>0?5:0):
    Math.sin(age*.41)>.94?1:0
  const x=689-7*step+88*u
  const y=376-32*u-13*Math.sin(u*Math.PI)-Number(walking)*.6*Math.abs(Math.sin(age*5))
  c.save()
  c.translate(x,y)
  c.scale(leaving?1:-1,1)
  c.rotate(u?0:.035*Math.sin(age*.85)+.08*fish)
  c.drawImage(art.wader,150*frame,0,150,160,-21,-44+13*rampCoast(u/.09),42,44)
  c.restore()
}
