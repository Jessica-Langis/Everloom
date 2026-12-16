import {blendPoses} from './horses.mjs'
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
    if(a.kind==='cross')return {x:-20+1420*u,y:235-41*u+9*Math.sin(u*10),
      frame:[6,5,4,5][Math.floor(a.start*3+u*168)%4],airborne:true,left:false,scale:1}
    const flying=a.kind==='fly',v=flying?(a.arrival?1-u:u):0
    const beat=Math.floor(u*(a.end-a.start)*13)%4
    const frame=flying?(v<.04?8:v<.09?7:[6,5,4,5][beat]):a.kind==='preen'?10:1
    return {individual:'rail-bird',frame,u,airborne:flying,left:false,scale:1,
      x:(a.arrival?-1:1)*v*v*300,y:-v*128-18*Math.sin(Math.PI*v)}
  }
})
export function wingVisit(s,t){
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
      if(Math.floor(visit.start)%4===0){
        c.translate(-53,24*Math.sin(t*1.2))
        bird(c,s)
        c.translate(-64,-27)
        bird(c,s)
      }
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
    const y=bankGround(x)-(walking && a.species==='bird'?48*Math.sin(Math.PI*u):0)
    return {x,y,u,walking,back}
  }
})
// Ground line of the western bank route, Kingdom painting coordinates.
export function bankGround(x){return 262+(x-33)*.19}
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
export function waderVisit(seed,t){
  const clock=t+37*(seed%11)
  const age=clock%319,cycle=Math.floor(clock/319)
  const strike=142+8*Math.sin(cycle*7+seed)
  return {age,strike,start:t-age,fishing:Math.sin(cycle*2.17+seed*.74)>-.54}
}

export function riverHeron(c,art,s){
  const {age,strike,fishing}=waderVisit(s.seed,s.seconds)
  if(age>=201)return
  const landing=age<4,leaving=age>197
  const u=landing?1-age/4:leaving?(age-197)/4:0
  const walk=holdCoast(age,54,5,124,5)
  const foot=walk*4,step=Math.floor(foot),swing=rampCoast((foot-step-.16)/.76)
  const preen=holdCoast(age,96,1.3,6,1.1)
  const fish=fishing?holdCoast(age,strike-3,2.9,.18,1.2):0
  const pivot=holdCoast(age,180,.95,.3,.95)
  const x=689-2.6*(step+swing)+88*u*(.44+.56*u)
  const y=376-32*u-7*Math.sin(u*Math.PI)-.42*Math.sin(Math.PI*swing)
  c.save()
  if(fishing && age>strike && age<strike+2.5){
    const q=(age-strike)/2.5
    c.save()
    c.globalAlpha=.55*(1-q)
    c.lineWidth=.58
    c.strokeStyle='#f7dfaf'
    c.beginPath()
    c.ellipse(665,376,2+11*q,.6+2*q,0,0,2*Math.PI)
    c.stroke()
    c.restore()
  }
  c.translate(x,y)
  if(!u){
    c.fillStyle='#2b211d66'
    c.beginPath()
    c.ellipse(0,0,5.1,1,0,0,Math.PI*2)
    c.fill()
  }
  c.scale(age>181.1?1:-1,1)
  if(pivot>.58 || (walk>0 && walk<1) || (u>.04 && u<.13)){
    const pose=pivot>.58?6:u?7:[0,1,2,4,5,3][Math.min(5,Math.floor(swing*6))]
    c.drawImage(art.details,pose*64,192,64,64,-21,-40.7,42,42)
  }else if(u){
    const phase=u<.13?0:age*7
    const wings=[7,8,9,10,9,8]
    blendPoses(c,phase,6,(g,j)=>g.drawImage(art.wader,(u<.13?6:wings[j])*150,0,150,160,-21,-43+12*rampCoast(u/.16),42,44))
  }else{
    const watch=holdCoast(age,25,1.1,3,1)+holdCoast(age,113,.85,2,1)
    const frame=preen>.5?11:fish>.96?4:fish>.54?3:fish>.12||pivot>.1?2:watch>.54?1:0
    // Trim printed grass at the feet. Keep the lower body fixed as the
    // neck extends. The beak reaches the current just left of the rock.
    const left=frame===0?42:frame===1?43:frame===2?21:0
    const right=frame===0?113:frame===1?96:frame===2?81:150
    c.scale(.28,.275)
    c.translate(-75,-158)
    c.drawImage(art.wader,frame*150+left,110,right-left,50,left,110,right-left,50)
    const lean=.007*Math.sin(age*1.8)+.083*watch+.12*fish+.045*preen*Math.sin(age*4)
    c.transform(1,0,-lean,1,110*lean,0)
    c.drawImage(art.wader,frame*150,0,150,110,0,0,150,110)
  }
  c.restore()
}
