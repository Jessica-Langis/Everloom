import {meadowHorses} from './horses.mjs'
import {milling} from './hearth.mjs'
import {hourOfDay,civilDay} from './night.mjs'
import {populationContext,humanDistrict,civilization} from './population.mjs'
import {skyHash} from './night.mjs'
import {plate} from '../study/layers.js'
import {reserve,occlude} from './placement.mjs'

// People who work on one spot, or walk one short surveyed path. Figures on a
// spot cannot slide; walkers step in proportion to the ground they cover.
// Positions are the view's 800 x 450 survey units at the feet; h is an adult.
// Atlas cells are 128 x 104 with the feet at (64, 100) and an adult 80 tall.
export const stations=[
  // Casting and hauling are one long cycle: ready, throw, gather, lift.
  {id:'caster',view:'coast',sheet:'fishers',x:112,y:281,h:17,flip:true,rest:14,
    cycle:[[0,2.4],[1,.34],[2,.3],[3,1.5],[4,1.3],[5,1.2],[6,1.4],[7,3]]},
  {id:'shallows',view:'coast',sheet:'fishers',wet:true,x:122,y:352,h:24,rest:23,
    cycle:[[4,1.5],[5,1.3],[6,1.6],[5,1.1],[4,1.2],[7,3.4]]},
  {id:'quay',view:'coast',sheet:'fishers',x:171,y:262,h:13,flip:true,rest:9,
    cycle:[[12,1.6],[13,1],[14,1.3],[13,.9]]},
  {id:'creel',view:'coast',sheet:'creel',h:13,rest:31,speed:4.2,
    walk:{path:[[238,296],[216,287],[201,279],[190,266]],frames:[0,1,2,3,4,5,6,7]}},
  // Grain up the road to the mill yard, only while the Fold mill is turning and trade moves.
  {id:'miller',view:'coast',sheet:'mill',h:12,rest:38,speed:3.1,trade:'fold.mill',
    walk:{path:[[207,275],[221,261],[235,252],[242,241],[238,233]],frames:[0,1,2,3,4,5,6,7]}},
  // Field hands below the cottage, and a small flock on the hill behind it.
  {id:'hoer',view:'coast',sheet:'farm',x:262,y:352,h:22,rest:19,seasons:7,
    cycle:[[0,.6],[1,.45],[2,.45],[3,.8],[0,.6],[1,.45],[2,.45],[3,2.2]]},
  {id:'planter',view:'coast',sheet:'farm',x:296,y:361,h:23,flip:true,rest:27,seasons:3,
    cycle:[[4,1.7],[5,2.1],[4,1.2]]},
  {id:'shepherd',view:'coast',sheet:'flock',x:645,y:131,h:8,rest:0,cycle:[[0,9],[1,4],[2,2.2],[1,3],[0,6]]},
  ...[[659,133,7,false],[668,127,10,false],[677,135,8,true],[689,129,9,true],[700,136,7,false],[681,122,11,false]]
    .map(([x,y,frame,flip],i)=>({id:'sheep'+i,view:'coast',sheet:'flock',x,y,h:8,flip,rest:0,
      cycle:frame>=10?[[frame,30]]:[[frame,3.1+i*.4],[7+(frame-6)%3,1.7],[7+(frame-5)%3,2.3]]})),
  // Kingdom positions are painting units: the close view crops to [64,18,672].
  // The village smithy, stable yard and hen yard on the Kingdom green.
  {id:'forge',view:'kingdom',sheet:'forge',x:97,y:228.5,h:9.5,rest:0,prop:true,cycle:[[0,.3],[1,.25],[2,.35],[1,.2]]},
  {id:'smith',view:'kingdom',sheet:'smith',x:108,y:229,h:9.2,rest:6,
    cycle:[[0,.5],[1,.18],[2,.18],[3,.34],[0,.5],[1,.18],[2,.18],[3,.34],[0,.5],[1,.18],[3,.34],[0,1],[4,1.6],[5,1.3],[6,1.5]]},
  {id:'groom',view:'kingdom',sheet:'stable',x:119,y:229,h:9,rest:0,cycle:[[0,1.1],[1,.9],[0,1.3],[1,1.2]]},
  {id:'hay',view:'kingdom',sheet:'stable',x:81,y:228.5,h:9,rest:0,cycle:[[2,2.4],[3,1.8]]},
  {id:'hens',view:'kingdom',sheet:'farm',x:214,y:229,h:8.6,rest:4,cycle:[[6,1.1],[7,.9],[8,1.4],[7,1]]}
]

// Still ground props that record what an era has done to a place. Cells of the
// props atlas. They follow the settlement's own policy, so no new states exist.
const war=p=>p.era==='unrest'||p.era==='raid'
const wrecked=p=>p.era==='raid'||p.era==='fall'
const overgrown=p=>p.era==='abandonment'||p.era==='rediscovery'||p.era==='return'
const mending=p=>p.era==='return'||p.era==='restoration'
const building=p=>p.construction
for(const [view,when,list] of [
  ['coast',milling,[[11,221,226,8],[12,229,228,8]]],
  ['coast',war,[[5,252,268,15]]],
  ['coast',wrecked,[[0,358,337,23],[2,238,300,12]]],
  ['coast',overgrown,[[0,358,337,23],[1,232,252,11],[3,330,330,20],[2,414,348,18]]],
  ['coast',mending,[[7,476,354,23],[8,352,336,22]]],
  ['coast',building,[[9,436,330,21]]],
  ['kingdom',war,[[6,82,247,8],[5,96,249,9]]],
  ['kingdom',wrecked,[[0,108,252,11],[2,90,249,8]]],
  ['kingdom',overgrown,[[2,72,229,8],[4,119,248,9],[1,68,249,7],[3,83,248,10],[0,101,252,11]]],
  ['kingdom',mending,[[7,80,249,10],[8,98,250,10]]],
  ['kingdom',building,[[10,116,249,11],[9,68,247,8]]],
])for(const [cell,x,y,h] of list)
  stations.push({id:view+'-prop-'+stations.length,view,sheet:view==='kingdom'?'propsKingdom':'props',x,y,h,rest:0,prop:true,when,cycle:[[cell,60]]})

// Days a station is worked. Weather and darkness send everyone in.
const millDrop={x:236,y:230.5}
export function worksiteActors(view,s,still=false,deliveryArt=false){
  const context=populationContext(view,s)
  const out=[]
  let sack
  // Buildings stay through night and storm; only the people go in.
  const district=humanDistrict(view),standing=district&&civilization(district,s.eras?.[district])
  for(const q of stations){
    if(q.view!==view.id||!q.prop||!standing||!(q.when?q.when(standing,s):standing.occupied))continue
    let u=still?0:s.seconds%q.cycle.reduce((n,[,d])=>n+d,0),frame=q.cycle[0][0]
    for(const [f,d] of q.cycle){
      if(u<d){frame=f;break}
      u-=d
    }
    out.push({...q,frame,opacity:1})
  }
  if(!context||context.night)return reserve(out)
  const {hour,stress,phase,life,policy}=context
  // The groom and horse are painted together. Fade that station as its horse
  // enters the pasture, then restore it on exit without changing the visit.
  const away=district==='kingdom'&&meadowHorses.sample(s.seed,s.seconds)
  const daylight=Math.min(1,Math.max(0,(hour-6.5)*1.2))*Math.min(1,Math.max(0,(18.6-hour)*1.2))
  const fair=Math.min(1,Math.max(0,(.34-stress)*7))
  for(const q of stations){
    if(q.view!==view.id||q.prop||!policy.occupied)continue
    if(q.seasons!==undefined&&!(q.seasons&(1<<Math.floor(phase*4))))continue
    if(q.trade&&!milling(policy,s))continue
    const salt=[...q.id].reduce((a,c)=>Math.imul(31,a)+c.charCodeAt(0)|0,7)
    // Prosperity fills the sites; decline empties them one at a time.
    const share=life?Math.min(life.residents,life.farming??1):1
    const present=share>=1?1:Math.min(1,Math.max(0,(share-skyHash(s.seed,salt))*8))
    let opacity=daylight*fair*present
    if(away&&((q.id==='groom'&&away.coat==='chestnut')||(q.id==='hay'&&away.coat==='bay'))){
      const edge=Math.min(away.distance,1-away.distance)
      opacity*=Math.max(0,1-edge/.055)
    }
    if(!opacity)continue
    const t=still?0:s.seconds+skyHash(s.seed,salt+1)*600
    if(q.walk){
      const {path,frames}=q.walk
      let length=0
      const legs=path.slice(1).map(([x,y],i)=>{
        const d=Math.hypot(x-path[i][0],y-path[i][1]),from=length
        length+=d
        return {from,d,a:path[i],b:path[i+1]}
      })
      const go=length/q.speed,u=t%(go+q.rest)
      // Same visit clock and eligibility as the carrier. Leave the painted
      // load in place through the rest, clearing it before the next trip.
      const delivering=deliveryArt&&!still&&q.id==='miller'
      if(delivering&&u>go-2/3){
        const amount=Math.min(1,1+(u-go)*1.5,(go+q.rest-u)/4)
        sack={...millDrop,id:'delivered-grain',sheet:'workActions',frame:6,prop:true,
          flip:true,h:q.h,opacity:opacity*amount}
      }
      if(u>=go&&!still)continue
      const d=still?length/2:u*q.speed
      const leg=legs.findLast(l=>l.from<=d),f=(d-leg.from)/leg.d
      opacity*=still?1:Math.min(1,u*1.5,(go-u)*1.5)
      // Eight poses make two steps, about one and a half body heights of ground.
      // Plant the feet for the lowering poses. Apply after route reservation.
      const approach=delivering?Math.min(1,Math.max(0,(3.6-go+u)/(3.6-1.15))):0
      const delivery=q.id==='miller'&&!still&&go-u<=1.15
        ? {action:go-u>.78?4:go-u>.43?5:6} : {}
      out.push({...q,...delivery,approach,x:leg.a[0]+(leg.b[0]-leg.a[0])*f,y:leg.a[1]+(leg.b[1]-leg.a[1])*f,
        flip:leg.b[0]<leg.a[0],frame:frames[Math.floor(d/(q.h*.19))%frames.length],opacity})
      continue
    }
    const total=q.cycle.reduce((n,[,d])=>n+d,0)
    let u=t%(total+q.rest),frame=q.cycle[0][0],step=0
    for(const [f,d] of q.cycle){
      if(u<d){frame=f;break}
      u-=d
      step++
    }
    const actor={...q,frame,opacity}
    // Frame 3 is the raised hammer. Strike only on its return to the anvil.
    if(q.id==='smith'&&!still&&q.cycle[step-1]?.[0]===3&&frame===0&&u<.32)
      actor.strike=u/.32
    // Follow each station's own beat out and back without a last-frame snap.
    if(q.id==='groom')actor.brush=step===3 ? (u<.4?3:u<.8?2:1) : step
    if(q.id==='hay'){
      const phase=u/q.cycle[step][1]
      actor.action=step===0 ? Number(phase>=.5) : [2,3,2,1][Math.floor(phase*4)]
    }
    out.push(actor)
  }
  // Nobody stands inside a cart, a rubble heap or one another.
  const actors=reserve(out)
  for(const a of actors)if(a.approach){
    a.x+=(millDrop.x-a.x)*a.approach
    a.y+=(millDrop.y-a.y)*a.approach
    a.flip=true
  }
  const smith=actors.find(a=>a.id==='smith')
  const forge=actors.find(a=>a.id==='forge')
  if(forge&&smith?.strike!==undefined)forge.frame=smith.strike<.5?2:1
  if(sack)actors.push(sack)
  return actors.sort((a,b)=>a.y-b.y)
}

// One flat stationShadow per atlas, made once.
const stationShadows=new WeakMap()
function stationShadow(atlas){
  let out=stationShadows.get(atlas)
  if(!out){
    const g=plate(atlas.width,atlas.height)
    // A soft edge, so a long evening shadow never reads as a drawn stroke.
    g.filter='blur(3px)'
    g.drawImage(atlas,0,0)
    g.filter='none'
    g.globalCompositeOperation='source-in'
    g.fillStyle='#14201a'
    g.fillRect(0,0,atlas.width,atlas.height)
    stationShadows.set(atlas,out=g.canvas)
  }
  return out
}

// Blades of the painting itself, standing just in front of the feet.
function tuckFeet(c,ground,a,width){
  const field=a.id==='hoer'||a.id==='planter'
  const sx=ground.width/800,sy=ground.height/450,reach=a.h*width
  c.save()
  c.beginPath()
  for(let i=0,x=a.x-reach;x<a.x+reach;i++){
    const w=a.h*(.05+.04*skyHash(31,i))*(field?.64:1)
    const tall=a.h*((field?.065:.03)+.11*skyHash(37,i)*skyHash(41,i+3))
    c.moveTo(x,a.y+a.h*.05)
    c.lineTo(x+w*(.2+skyHash(43,i)),a.y-tall)
    c.lineTo(x+w,a.y+a.h*.05)
    c.closePath()
    x+=w*.9
  }
  c.clip()
  if(field)c.globalAlpha*=.72
  const x=a.x-reach,y=a.y-a.h*.16,w=reach*2,h=a.h*.22
  c.drawImage(ground,x*sx,y*sy,w*sx,h*sy,x,y,w,h)
  c.restore()
}

// 10H.4G. The smithy fire after dark: a small warm pool on the hearth, masonry
// and ground, banked embers after work. Strike sparks belong to the smith.
// The forge only stands in an occupied village, so an empty one stays dark.
export function forgeLight(view,s){
  const forge=worksiteActors(view,s,true).find(a=>a.id==='forge')
  const dark=Math.min(1,Math.max(0,s.sky?.shade??0))
  if(!forge||!(dark>.03))return null
  const hour=s.lightHour??hourOfDay(s.seconds)
  const working=Math.min(1,Math.max(0,(hour-16.5)))*Math.min(1,Math.max(0,(21.5-hour)*1.5))
  return {x:forge.x,y:forge.y,h:forge.h,dark,working,strength:dark*(.35+.65*working)}
}
export function paintForgeLight(c,view,s,state=forgeLight(view,s)){
  if(!state)return
  const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  const t=still?0:s.seconds
  const flick=.86+.09*Math.sin(t*5.3)+.05*Math.sin(t*11.7+1.9)
  const {x,y,h,strength}=state
  c.save()
  c.globalCompositeOperation='lighter'
  for(const [dx,dy,rx,ry,color,alpha] of [[0,-.45,1.9,1.1,'#d5641a',.26],[0,-.42,.75,.55,'#ff9d35',.5],
    [0,-.4,.28,.22,'#ffd98f',.7],[.4,-.02,2.1,.42,'#c95a14',.2]]){
    c.save()
    c.translate(x+dx*h,y+dy*h)
    c.scale(rx*h,ry*h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color)
    g.addColorStop(1,color+'00')
    c.fillStyle=g
    c.globalAlpha=Math.min(1,alpha*strength*flick)
    c.fillRect(-1,-1,2,2)
    c.restore()
  }
  c.restore()
}

// Attach sparks to the visible smith, never to the independently lit hearth.
function strikeSparks(c,a){
  const u=a.strike
  c.save()
  c.globalCompositeOperation='lighter'
  c.fillStyle='#ffbc58'
  c.globalAlpha*=a.opacity*(1-u)
  for(let i=0;i<5;i++){
    const x=a.x+a.h*(.41+(i-2)*.19*u)
    const y=a.y-a.h*(.31+u*(.95-.12*(i%3)-.64*u))
    c.fillRect(x,y,.55,.55)
  }
  c.restore()
}

// Figures take on some of the colour of the light around their feet, so they
// belong to the painting they stand in. One probe per spot and painting.
const probes=new WeakMap()
let figure
function groundLight(ground,a){
  let seen=probes.get(ground)
  if(!seen)probes.set(ground,seen=new Map())
  const key=Math.round(a.x/8)+':'+Math.round(a.y/8)
  if(!seen.has(key)){
    const probe=plate(1,1),sx=ground.width/800,sy=ground.height/450
    probe.drawImage(ground,(a.x-a.h)*sx,(a.y-a.h)*sy,a.h*2*sx,a.h*1.3*sy,0,0,1,1)
    const [r,g,b]=probe.getImageData(0,0,1,1).data
    seen.set(key,`rgb(${r},${g},${b})`)
  }
  return seen.get(key)
}
function lit(atlas,cell,colour,blend){
  figure??=plate(128,104)
  figure.globalCompositeOperation='copy'
  figure.drawImage(atlas,cell,0,128,104,0,0,128,104)
  figure.globalCompositeOperation='source-atop'
  figure.globalAlpha=blend
  figure.fillStyle=colour
  figure.fillRect(0,0,128,104)
  figure.globalAlpha=1
  return figure.canvas
}
// Select after reservation so the original footprint and itinerary stay fixed.
export function stationAppearance(a,s,art){
  if(art?.workActions&&a.action!==undefined)return ['workActions',a.action]
  if(art?.tradeDetails){
    if(a.id==='groom'&&a.brush!==undefined)return ['tradeDetails',a.brush]
    if(a.sheet==='props'&&a.when===milling&&(a.frame===11||a.frame===12))
      return ['tradeDetails',a.frame===11?4:5]
  }
  if(a.id==='creel'&&((civilDay(s.seconds)+s.seed)&1))
    return ['fishers',8+Math.floor(a.frame/2)]
  // The flock has no walking route. Use one planted stance per world
  // for the lookout, never cycle a walk in place.
  if(a.sheet==='flock'&&a.frame===10&&(s.seed&1))
    return ['flock',3+((s.seed>>>1)%4)]
  if(a.sheet==='props'&&a.frame===0&&a.when===overgrown)
    return ['props',4]
  // Returning households bring a laden cart and stores. Restoration
  // resumes the original construction supplies at these same anchors.
  if(a.sheet==='propsKingdom'&&s.eras?.kingdom==='return'){
    if(a.frame===7)return [a.sheet,13]
    if(a.frame===8)return [a.sheet,11]
  }
  return [a.sheet,a.frame]
}

export function paintWorksites(c,art,view,s,ground){
  const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  // Both paintings are lit from the upper left. Shadows lengthen at dusk and
  // nearly leave at night, when there is no sun to throw them.
  const sun=1-.85*(s.sky?.shade??0),low=s.sky?.amber??0
  for(const a of worksiteActors(view,s,still,!!art.workActions)){
    const [sheet,index]=stationAppearance(a,s,art)
    const k=a.h/80,atlas=art[sheet],dark=stationShadow(atlas),cell=index*128
    // Only the sack from the last unloading cell, excluding hands and knees.
    const deposited=a.id==='delivered-grain'
    const stamp=(image,x)=>{
      if(deposited)c.drawImage(image,x+78,74,35,22,14,-26,35,22)
      else c.drawImage(image,x,0,128,104,-64,-100,128,104)
    }
    const draw=(image,skew,flat)=>{
      c.save()
      c.translate(a.x,a.y)
      c.transform(1,0,skew,flat,0,0)
      c.scale(a.flip?-k:k,k)
      stamp(image,cell)
      c.restore()
    }
    const alpha=c.globalAlpha
    if(!a.wet){
      c.globalAlpha=alpha*a.opacity*.34*sun
      draw(dark,-(.75+.8*low),.26+.12*low)
      c.globalAlpha=alpha*a.opacity*.5
      draw(dark,0,.1)
    }
    c.globalAlpha=alpha*a.opacity
    if(ground){
      const detail=a.sheet==='flock'||a.id==='groom'||a.id==='hay'||a.id==='smith'
      const blended=lit(atlas,cell,groundLight(ground,a),detail?.14:.26)
      c.save()
      c.translate(a.x,a.y)
      c.scale(a.flip?-k:k,k)
      stamp(blended,0)
      c.restore()
    }else draw(atlas,0,1)
    c.globalAlpha=alpha
    if(a.strike!==undefined)strikeSparks(c,a)
    if(ground&&a.opacity>.9)tuckFeet(c,ground,a,a.wide??.5)
    occlude(c,ground,view.id,a)
  }
}
