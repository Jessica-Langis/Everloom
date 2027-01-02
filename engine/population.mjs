import {routineTime} from './routines.mjs'
import {milling,shelterReady} from './hearth.mjs'
import {occlude} from './placement.mjs'
import {paintBanksAt,usableGallery} from './grandstand.mjs'
import {skyHash,lightOffset,civilDay,dayTime} from "./night.mjs"
import {hourSeconds} from "./timeline.mjs"
import {meadow} from "./meadow.mjs"
import {peopleCells} from "./people-cells.mjs"
import {cellsOf,atlasOf,frameCount,frameAt,drawCell,cellWidth,routePhase} from "./animation.mjs"
import {sizeOf,bodyHeight,yardFoot} from "./scale.mjs"
import {village,everyday} from "./village.mjs"
import {works,crews,labor,crewCap,propsOf,paintProps,sitesFor} from "./works.mjs"
import {flows,migrant,causeway} from "./migration.mjs"
import {garrison,posts,post,patrols,patrol,riders,rider,attendants,attendant,heralds,herald,wallTop} from "./guards.mjs"
// A route belongs to one world district. Camera aliases never own residents.
// Unknown places, freshwater sanctuaries and all marine views fail closed.
const districts=new Map([
  ['tapestry','panorama'],['east','panorama'],['overview','panorama'],
  ['kingdom','kingdom'],['coast','coast'],['homestead','homestead'],['tournament','tournament']
])
export function humanDistrict(view){
  return view && !view.water ? districts.get(view.id) : undefined
}

export const eras=['prosperity','unrest','raid','fall','abandonment','rediscovery','return','restoration','renaissance']
export const historicalArt={
  raid:['raiders','mounted raiders'],fall:['displaced families','refugee carts'],
  return:['returning settlers'],restoration:['repair crew','mason']
}
// Policy by era. Settlement history (settlements.mjs) selects the era; this
// table only says what ordinary activity each era permits. 'resources' is the
// upkeep level handed to structural maintenance.
const thriving=Object.freeze({era:'prosperity',occupied:true,density:1,occupations:null,
  migration:false,trade:true,festivals:true,maintenance:true,construction:false,
  reclamation:false,deterioration:false,repair:false,resources:1})
const empty=Object.freeze({...thriving,era:'abandonment',occupied:false,density:0,
  occupations:['visitor'],trade:false,festivals:false,maintenance:false,reclamation:true,deterioration:true,resources:0})
const era=(name,o)=>Object.freeze({...thriving,era:name,...o})
export const policies=Object.freeze({
  prosperity:thriving,
  unrest:era('unrest',{density:.9,resources:.7}),
  raid:era('raid',{density:.4,trade:false,festivals:false,maintenance:false,resources:.2,deterioration:true}),
  fall:era('fall',{density:.3,trade:false,festivals:false,maintenance:false,migration:true,resources:.1,deterioration:true}),
  abandonment:empty,
  rediscovery:era('rediscovery',{...empty,era:'rediscovery',occupations:['visitor','rider']}),
  return:era('return',{density:.5,festivals:false,migration:true,resources:.4}),
  restoration:era('restoration',{density:.8,festivals:false,construction:true,repair:true,resources:.8}),
  renaissance:era('renaissance',{construction:true,resources:1})
})
// Without a settlement history (legacy fixtures) the Homestead is abandoned.
export function civilization(district,history){
  if(!districts.has(district) && district!=='panorama')return null
  return history?policies[history]:district==='homestead'?empty:thriving
}
export const occupiedEras=eras.filter(name=>policies[name].occupied)

// Stable IDs are independent of roster order, simulation date and viewpoint.
function inhabitant(id,district,variant,occupation,speed,routine='day',seasons=15){
  if(!civilization(district))throw Error('Invalid district')
  return Object.freeze({id,district,type:speed?'traveler':'resident',variant,
    home:'mill-village',occupation,speed,routine,seasons,eligible:occupiedEras,
    household:null,generation:0})
}
export const population=[
  ...['blue','red'].map(color=>inhabitant(color,'tournament',color,'knight',32,'event',7)),
  ...['flute','drum','dance','standard'].map(role=>inhabitant(role,'tournament',role,'performer',0,'event',7)),
  ...Array.from({length:6},(_,i)=>inhabitant('stand'+i,'tournament','watch','spectator',0,'event',7)),
  ...['stroll','basket','walk'].map((role,i)=>inhabitant('parade'+i,'kingdom',role,'villager',4,'event',7)),
  inhabitant('freight','panorama','wagon','merchant',4,'trade'),
  inhabitant('courier','panorama','rider','rider',7,'trade'),
  inhabitant('packtrain','panorama','pack','merchant',3,'trade'),
  inhabitant('field','panorama','hoe','farmer',0,'work',7),
  inhabitant('pasture','panorama','flock','shepherd',1.4,'herd',7),
  inhabitant('produce','panorama','basket','farmwife',2.6,'day',7),
  inhabitant('stall','kingdom','market','merchant',0,'work'),
  inhabitant('workshop','kingdom','hammer','carpenter',0,'work'),
  inhabitant('orchard','kingdom','garden','gardener',0,'work',7),
  inhabitant('square','kingdom','play','child',5,'play',7),
  inhabitant('seat','kingdom','bench','elder',0,'work'),
  inhabitant('usher','tournament','walk','attendant',2.2,'duty'),
  inhabitant('bunting','tournament','standard','attendant',0,'duty'),
  inhabitant('tent','tournament','rake','groundskeeper',0,'work',7),
  inhabitant('west-road','panorama','stroll','villager',3),
  inhabitant('bridge','kingdom','walk','villager',5),
  inhabitant('lane','kingdom','stroll','villager',3),
  inhabitant('grandfather','kingdom','elder','elder',1.6),
  inhabitant('mill-walk','coast','walk','visitor',3,'occasional'),
  inhabitant('gate-walk','homestead','stroll','visitor',5,'occasional'),
  ...posts.map(q=>inhabitant(q.id,'kingdom',q.variant,'guard',0,'post')),
  ...patrols.map(q=>inhabitant(q.id,'kingdom',q.variant,'guard',q.speed,'patrol')),
  ...riders.map(q=>inhabitant(q.id,'kingdom',q.variant,q.id.startsWith('messenger')?'messenger':'guard',q.speed,'ride')),
  ...attendants.map(q=>inhabitant(q.id,'kingdom',q.variant,'attendant',0,'gate')),
  ...heralds.map(q=>inhabitant(q.id,q.district,'heraldWalk','herald',q.speed,'herald')),
  ...flows.map(q=>inhabitant(q.id,q.district??'panorama',q.variant,q.kind==='party'?'visitor':'migrant',q.speed,'migrate')),
  ...village.map(q=>inhabitant(q.id,q.district,q.variant,q.occupation,q.speed,'routine',q.seasons??15)),
  ...[...works,...crews].map(q=>inhabitant(q.id,q.district,q.variant,q.occupation,q.speed,'works',q.seasons??15))
]

// 10F.5B. The Homestead budget rises from one to three so a household can share the yard with the
// existing visitor. It is a per-district cap on a district with one cottage; no global budget changes.
export const budgets={panorama:8,kingdom:12,tournament:12,coast:2,homestead:3}
// Closed walkable corridors in painting units [x, ground, adult height].
export const routes={
  blue:[[333,302,14.8],[573,287,12.8]],
  red:[[573,303,14.9],[333,318,16.8]],
  flute:[[117,314,16]],drum:[[131,315,16]],dance:[[149,316,16]],standard:[[139,311,17]],
  // Covered side box, east landing and stair aisle. All above the lists.
  stand0:[[320,272,10]],stand1:[[329,272,10]],stand2:[[337,272,10]],
  stand3:[[478,271,9]],stand4:[[486,277,9]],stand5:[[493,277,9]],
  usher:[[405,261,9],[413,267,9.5],[419,272,10],[427,279,10]],
  bunting:[[304,278,11]],
  freight:causeway,courier:causeway,packtrain:causeway,
  field:[[1283,165,4]],
  pasture:[[1076,223,4.5],[1094,228,4.6],[1116,233,4.8]],
  produce:[[827,215,5],[858,215,5],[885,213,5],[913,213,5]],
  stall:[[181,225,7]],workshop:[[648,286,10]],orchard:[[93,225,7]],
  square:[[113,224,4.5],[128,224,4.5]],seat:[[161,224,7]],
  tent:[[169,310,17]],
  'west-road':[[768,257,6],[782,247,5.6],[806,240,5]],
  bridge:[[425,251,9],[465,245,9],[509,243,9],[555,245,9],[586,248,9]],
  lane:[[164,231,7],[184,232,7],[198,230,7],[209,228,6.8]],
  grandfather:[[192,228,7],[206,226,7],[226,224,7]],
  'mill-walk':[[282,318,11],[232,299,10],[201,281,9],[213,266,8],[239,250,7]],
  'gate-walk':[[111,205,19],[123,218,21],[154,233,23]],
  ...Object.fromEntries(posts.map(q=>[q.id,[q.at]])),
  ...Object.fromEntries(patrols.map(q=>[q.id,q.path])),
  ...Object.fromEntries(riders.map(q=>[q.id,q.path])),
  ...Object.fromEntries(attendants.map(q=>[q.id,[q.at]])),
  ...Object.fromEntries(heralds.map(q=>[q.id,q.path])),
  ...Object.fromEntries(flows.map(q=>[q.id,q.path??causeway])),
  ...Object.fromEntries(village.map(q=>[q.id,q.path])),
  ...Object.fromEntries([...works,...crews].map(q=>[q.id,q.path]))
}
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){
  const u=clamp(x)
  return u*u*(3-2*u)
}
function routeData(points,district){
  let length=0
  return points.map(([x,y,h],i)=>{
    if(i)length+=Math.hypot(x-points[i-1][0],y-points[i-1][1])
    return {x,y,h,length,body:bodyHeight(district,y,h)}
  })
}
function along(path,d){
  const b=path.findIndex(p=>p.length>=d)
  if(b<=0)return b===0?path[0]:path.at(-1)
  const a=path[b-1],z=path[b],u=(d-a.length)/(z.length-a.length)
  return {x:a.x+(z.x-a.x)*u,y:a.y+(z.y-a.y)*u,h:a.h+(z.h-a.h)*u}
}
// A returning family starts a new cohort. The original route, attendance roll,
// weather and home gates belong to the slot, not the age of the portrait.
function familyPortrait(entry,s){
  const yard=entry.p.id==='hh-lavender'
  if(!yard&&entry.p.id!=='child-b')return entry
  const unit=s.settlements?.[yard?'fold':'village']
  if(!unit?.annals||!Number.isFinite(s.settlementDay))return entry
  const birth=unit.annals.findLast(([kind,,gen])=>gen===unit.generation&&
    (kind==='generation'||kind==='founding'))
  // Annals retain founding but may have rolled past a long-settled return.
  const days=s.settlementDay-(birth?.[1]??unit.annals[0]?.[1]??s.settlementDay)
  if(days<8)return entry
  const elder=days>=20,even=unit.generation%2===0
  const spec=village.find(q=>q.id===entry.p.id)
  const variant=yard?(elder?'hhElderWalk':even?'hhWomanBasket':'hhWomanWalk'):
    elder?'elder':'stroll'
  const animation=yard?(elder?'hhElderSit':even?'hhHarvest':'hhWaterCan'):
    elder?'bench':even?'water':'garden'
  const speed=elder?1.3:2.2
  const path=yard?spec.path:spec.path.map(([x,y])=>[x,y,7])
  const stay={...spec.stays[0],animation,activity:elder?'rest':even&&yard?'harvest':'garden',
    rate:elder?.35:.8,pong:elder,left:!yard}
  const familySpec={...spec,variant,speed,path,stays:[stay]}
  return {...entry,familySpec,path:yard?entry.path:routeData(path,'kingdom'),
    p:{...entry.p,variant,speed,occupation:elder?'elder':'gardener'}}
}
const byDistrict=new Map()
for(const p of population){
  if(!byDistrict.has(p.district))byDistrict.set(p.district,[])
  const salt=[...p.id].reduce((a,c)=>Math.imul(31,a)+c.charCodeAt(0),0)
  const path=routeData(p.id.startsWith('parade')?routes.bridge:routes[p.id],p.district)
  const meeting=village.find(v=>v.id===p.id&&v.meeting)?.key
  byDistrict.get(p.district).push({p,salt,path,meeting,
    minX:Math.min(...path.map(q=>q.x-2*q.body)),maxX:Math.max(...path.map(q=>q.x+2*q.body))})
}

// Stationary tools stay registered to the bench or soil throughout a stroke.
function work({p,path,salt},s,hour,season,market){
  const period=100+Math.floor(skyHash(salt,7)*90)
  const t=(s.seconds+skyHash(s.seed,salt)*period)%period
  // The carpenter spends more of the same shift at the bench while
  // local orders are open. Weather, opening hours and crowd checks still apply.
  const project=p.id==='workshop'&&sitesFor('kingdom').some(site=>{
    const b=s.buildings?.[site.building]
    return b&&!b.remnant&&Object.values(b.components??{}).some(part=>part.work)
  })
  const duration=period*(p.id==='tent'?.19:p.id==='seat'?.41:project?.9:.68)
  if(p.id==='stall' && market){
    const animation=market==='active'&&t%48>15?'sale':'market'
    return {...path[0],animation,phase:t*.7,activity:market,destination:path[0],opacity:1}
  }
  if(t>=duration || hour>17.5+skyHash(salt,4))return
  let animation=p.variant
  if(p.id==='field')animation=['sow','hoe','reap'][season]
  if(p.id==='orchard' && season===1)animation='water'
  if(p.id==='stall' && hour>9 && t>24 && t<duration-10)animation='sale'
  const n=peopleCells[animation].length
  const rate=animation==='hammer'?3.7:animation==='bench'?.24:1.45
  const beat=(t*rate)%(2*n+4)
  const pose=Math.max(0,Math.min(beat,2*(n-1)-beat))
  return {...path[0],animation,activity:animation==='sale'?'converse':animation==='bench'?'rest':'work',
    phase:pose,destination:path[0],opacity:ease(Math.min(t,duration-t)/3)}
}

function journey({p,path,salt},s,hour,event){
  if(p.routine==='trade'){
    // One booking per crossing, including the approaches. The same booking
    // is visible through either panorama crop.
    const slot=Math.floor(s.seconds/121),t=s.seconds%121
    const roll=skyHash(s.seed,slot+341)
    if(p.id!==(roll<.18?'courier':roll<(event?.market?.72:.62)?'freight':'packtrain'))return
    const d=t*p.speed,length=path.at(-1).length
    if(d>=length)return
    // 10F.2E. On market days merchants arrive from the coast side (east, toward
    // the village) in the morning and leave in the afternoon; other days are mixed.
    const market=event?.market?(hour<12?.12:.88):.5
    const left=skyHash(s.seed,slot+761)<market
    // The freight wheel spans about 25 source pixels. The loaded migration
    // wagon has a different wheel and its own stride in migration.mjs.
    const strides=p.id==='freight'?Math.PI*25*sizeOf('wagon')/64:p.id==='courier'?1.7:1.25
    return {...along(path,left?length-d:d),left,activity:'travel',animation:p.variant,
      phase:routePhase(path,left?length-d:d,frameCount(p.variant),strides,left),
      destination:left?path[0]:path.at(-1),
      opacity:ease(Math.min(d,length-d)/11)}
  }
  // Keep the original lane crossing time on the shorter exposed path east of the blossom.
  const length=path.at(-1).length
  const travel=p.id==='lane'?(Math.hypot(29,1)+Math.hypot(25,1)+Math.hypot(23,3))/p.speed:length/p.speed
  const period=Math.ceil(travel*2+32+skyHash(salt,3)*49)
  const clock=s.seconds+skyHash(s.seed,salt)*period
  const visit=Math.floor(clock/period),t=clock-visit*period
  const dice=i=>skyHash(s.seed^salt,visit*7+i)
  const pause=p.routine==='play'?0:5+dice(1)*12,stop=travel*(.38+.28*dice(2))
  if(t>=travel+pause || dice(3)>(p.routine==='occasional'?(s.roof?.035:.11):.88))return
  const departure=hour-t/hourSeconds()
  const reverse=departure>16 || (departure>10 && dice(4)<.5)
  const resting=t>=stop && t<stop+pause
  // Slow into the pause and recover stride without changing journey time.
  const ramp=Math.min(.65,stop/3,(travel-stop)/3)
  let elapsed=t
  if(pause){
    if(resting)elapsed=stop
    else if(t<stop){
      const u=Math.min(1,(stop-t)/ramp)
      elapsed=t+(1-u)**2*(stop-t)
    }else{
      const moving=t-stop-pause
      const u=Math.min(1,moving/ramp)
      elapsed=stop+moving*(1-(1-u)**2)
    }
  }
  const distance=p.id==='lane'?length*elapsed/travel:p.speed*elapsed
  const d=reverse?length-distance:distance
  const loc=along(path,d)
  const animation=resting?({walk:'talk',stroll:'reply',elder:'cane'}[p.variant]??p.variant):p.variant
  return {...loc,animation,activity:resting?'rest':reverse?'return':'walk',
    phase:resting?0:routePhase(path,d,frameCount(animation),1.25,reverse),
    left:reverse!==(path[0].x>path.at(-1).x),destination:reverse?path[0]:path.at(-1),
    opacity:ease(Math.min(t,travel+pause-t)/2)}
}

// World seconds already include the seed offset. Anchor each date at visible
// midnight and use the same season as the meadow, including after reload.
export function calendar(s,phase){
  // Slots are world hours, so the schedule follows the world clock; the
  // performances themselves last real seconds.
  const H=hourSeconds()
  const day=civilDay(s.seconds)
  const t=dayTime(s.seconds)
  const date=day+s.seed
  const market=date%3===0 && phase<.75 && t>=8.5*H && t<14.5*H
  const fair=date%4===1 && phase<.75
  const slot=Math.floor((t-9.5*H)/H)
  const elapsed=t-9.5*H-H*slot
  const program=['procession','music','joust','dance','joust','celebration','music']
  // The device window gates only mounted sessions, including their audience.
  // Keep the original fair programme at its established hours.
  const daytime=s.localHour==null||(s.localHour>=7&&s.localHour<19)
  function bookingAt(i){
    if(phase>=.75||i< -1||i>8)return null
    if(fair&&program[i]&&program[i]!=='joust')return program[i]
    if(!daytime)return null
    if(fair)return i<=7?'joust':null
    return i%2===0?'practice':'training'
  }
  const kind=bookingAt(slot)
  // At 32x the next slot already replaces an act at 112.5 s. Finish
  // its visual fade inside that slot without moving any start times.
  const durationOf=act=>Math.min(H,act==='joust'?52:act==='practice'?68:act==='training'?78:120)
  const duration=durationOf(kind)
  const stage=(u,n)=>u<10?'preparation':u<n-12?'active':'conclusion'
  const next=elapsed>H-110&&!(kind&&elapsed<duration)
  const booking=slot+Number(next)
  const scheduled=bookingAt(booking)
  const age=next?elapsed-H:elapsed
  const length=durationOf(scheduled)
  const audience=scheduled && scheduled!=='procession' && age<length+95?
    {kind:scheduled,booking,length,age,importance:booking===4?1:skyHash(s.seed,day*11+booking)*.55,
      fill:ease((age+110)/110)*ease((length+95-age)/95)}:null
  return {day,audience,solo:(date+Math.floor((slot+1)/2))%2===0?'blue':'red',market:market?stage(t-8.5*H,6*H):null,
    kind:elapsed<duration?kind:null,elapsed,stage:kind&&elapsed<duration?stage(elapsed,duration):null,duration}
}

function performance({p,path,salt},event){
  const {kind,elapsed:t,duration}=event
  if(!kind)return
  const loc=path[0],end=path.at(-1)
  let opacity=ease(Math.min(t,duration-t)/3)
  if(p.occupation==='knight'){
    if(kind==='training'||kind==='practice'){
      const solo=kind==='training'
      if(solo&&p.id!==event.solo)return
      // Distance drives the existing stride frames. A single mount schools
      // at a steady pace, while the pair meet on a faster outbound pass.
      const turn=solo?39:31,back=t>=turn
      const u=back?1-ease((t-turn-2)/(duration-turn-5)):ease((t-6)/(turn-9))
      const d=end.length*u
      const activity=t<6?'prepare':back?'return':t>=turn-3?'turn':
        solo?'train':Math.abs(u-.5)<.11?'pass':'charge'
      return {...along(path,d),animation:p.variant,activity,left:(p.id==='red')!==back,
        phase:routePhase(path,d,frameCount(p.variant),1.7,back),
        destination:back?loc:end,opacity:opacity*ease(Math.abs(t-turn)/1.8)}
    }
    if(kind!=='joust')return
    // Both lanes share one distance function. Turn under cover at the
    // ends, with no interpolation through the opposing horse.
    const back=t>=25
    const u=back?1-ease((t-26)/24):ease((t-10)/12)
    const activity=t<10?'prepare':t<15?'charge':t<17?'pass':t<22?'slow':back?'return':'turn'
    const d=end.length*u
    return {...along(path,d),animation:p.variant,phase:routePhase(path,d,frameCount(p.variant),1.7,back),activity,
      left:(p.id==='red')!==back,destination:back?loc:end,
      opacity:opacity*ease(Math.abs(t-25)/1.8)}
  }
  if(p.occupation==='villager'){
    if(kind!=='procession')return
    const d=(t-10-Number(p.id.at(-1))*4)*p.speed
    if(d<=0 || d>=end.length)return
    return {...along(path,d),animation:p.variant,activity:'procession',phase:routePhase(path,d,frameCount(p.variant)),
      destination:end,opacity:ease(Math.min(d,end.length-d)/8)}
  }
  if(p.id==='standard'?kind!=='joust':!['music','dance','celebration'].includes(kind))return
  if(p.id==='dance' && kind==='music')return
  const performing=event.stage==='active'
  return {...loc,animation:p.variant,activity:performing?kind:event.stage,
    phase:performing?(t-10)*(p.id==='dance'?3.8:2.4)+skyHash(salt,3)*4:0,
    destination:loc,opacity}
}

// Share of the day garrison that keeps watch after dark, by era. Prosperity and
// renaissance keep a limited routine watch; unrest doubles down; a falling or
// raided castle keeps fewer posts, and those lapse at times; the return and
// restoration rebuild it with the residents. Abandonment and rediscovery have none.
export const nightWatch=Object.freeze({prosperity:.6,renaissance:.6,unrest:1,raid:.5,fall:.7,return:.5,restoration:.6})
export function watchLevel(policy,life,s,salt){
  const share=nightWatch[policy.era]
  if(!share||!life)return 0
  let level=garrison(policy,life)*share
  if(policy.era==='return'||policy.era==='restoration')level*=Math.min(1,life.residents/.7)
  // Disrupted: a post is unmanned for part of the night while the castle is in turmoil.
  if((policy.era==='raid'||policy.era==='fall')&&skyHash(s.seed,Math.floor(s.seconds/90)+salt)>=.55)return 0
  return level
}

export function populationContext(view,s){
  const district=humanDistrict(view),policy=civilization(district,s.eras?.[district])
  const hour=(lightOffset(s.seconds)+24)%24
  const life=s.life?.[district]
  if(!policy || (district==='tournament' && !policy.occupied) || (policy.occupied && (life?life.residents:policy.density)<=.02))return null
  // 10F.3B.7. The one exception to "nobody is out after dark": a small night watch at the
  // castle, in occupied eras only. Everyone else stays indoors.
  const night=hour<6||hour>19.5
  if(night&&!(district==='kingdom'&&policy.occupied&&life&&nightWatch[policy.era]))return null
  const env=s.environment
  const site=(district==='kingdom'||district==='tournament'?env?.valley:
    env?.sites[district==='coast'?1:district==='homestead'?2:0])??s
  const stress=Math.max(site.rain||0,site.snow||0,(site.wind-1.05)*1.5||0,
    (4-site.temperature)/18||0,2*(site.storm??env?.weather?.storm??0))
  if(stress>=.88)return null
  const phase=s.plants?.[0]?.phase??meadow(s.seed,s.seconds).phase
  const event=calendar(s,phase)
  if(night||!policy.festivals || stress>=.46)event.kind=null
  if(night||!policy.festivals)event.audience=null
  // Declining stability cancels a growing share of dated events. Same day, same answer.
  if(life&&(event.kind||event.audience)&&skyHash(s.seed,event.day*7+3)>=life.festivals){
    event.kind=null;event.audience=null
  }
  if(stress>=.46&&event.audience?.age<0)event.audience=null
  // A fair stall follows the actual Tournament booking, without creating
  // a second market day, extra deliveries or a new population slot.
  if(district==='kingdom'&&event.audience&&stress<.46&&policy.trade&&s.life?.tournament){
    const show=populationContext({id:'tournament'},s)?.event.audience
    if(show&&usableGallery(s)&&['joust','celebration'].includes(show.kind)){
      event.fair={stage:show.age<0?'preparation':show.age<show.length?'active':'conclusion',
        fill:show.fill}
    }
  }
  return {district,policy,hour,stress,phase,event,life,night}
}

function gallery({p,path,salt},s,event,hour){
  const loc=path[0],seat=Number(p.id.at(-1)),show=event.audience
  const offset=skyHash(s.seed,salt)
  const pair=seat===1 || seat===2
  const t=s.seconds,elapsed=event.elapsed
  const chat=pair && (!show || show.age<0 || show.age>52)
  const visitors=event.kind==='joust'?1:ease(((show?.fill??0)-.09-seat*.115)*5)
  const daily=pair?ease((Math.sin(t*.019+s.seed)-.31)*4):0
  const opacity=Math.max(visitors,daily)*ease((hour-6.5)*.7)*ease((19-hour)*.7)
  if(!opacity)return
  const since=elapsed-16-seat*.16
  const react=event.kind==='joust' && since>=0 && since<3.7+offset
  const rise=react?Math.sin(Math.PI*since/(3.7+offset)):0
  const gesture=seat===3 || seat===5?'wave':seat===0?'cheer':'clap'
  const animation=chat?(seat===1?'talk':'reply'):seat===5?'cheer':'watch'
  const pose=chat?Math.floor((1+Math.sin(t*1.37+offset*5))*2.49):[0,2,5,3,6,5][seat]
  const beat=t*(gesture==='wave'?5:14)+offset*6
  // Independent shifting of weight, recovered from the superseded spectator branch
  // as a concept only: each seat has its own period and delay and a brief lean.
  const period=9+skyHash(salt,21)*8,u=((t+skyHash(salt,22)*period)%period)/2.8
  const shift=u<1?Math.sin(Math.PI*u)**2*(skyHash(salt,23)<.5?-1:1)*.022:0
  return {...loc,y:loc.y-rise*.8,animation,phase:pose,left:seat===2 || seat>3,
    activity:chat?'converse':react?gesture:'watch',opacity,destination:loc,adjust:shift,
    gesture:react?(gesture==='wave'?.37:.19)*Math.sin(beat)*rise:0}
}

function duty({p,path,salt},s,event){
  if(event.kind)return
  const t=s.seconds,clock=(t+skyHash(s.seed,salt)*130)%146
  const show=event.audience
  const setup=show?.age<0
  const cleanup=show&&show.age>=show.length?show.age-show.length:null
  const loc=path[0],end=path.at(-1)
  if(p.id==='bunting'){
    if(cleanup!==null){
      if(cleanup>=43)return
      return {...loc,animation:'standard',phase:0,activity:'pack',destination:loc,
        adjust:-.12*Math.sin(cleanup*.7),opacity:ease(Math.min(cleanup,43-cleanup)/4)}
    }
    if(!setup && clock>43)return
    return {...loc,animation:'standard',phase:0,activity:'arrange',destination:loc,
      adjust:.1*Math.sin(t*1.2)+.04*Math.sin(t*2.6),
      opacity:setup?ease((event.audience.age+110)/5)*ease(-event.audience.age/6):ease(Math.min(clock,43-clock)/4)}
  }
  const u=setup?(110+show.age)*.8%46:cleanup??clock
  if(u>=44)return
  const returning=u>=25
  const distance=end.length*(ease(u/16)-ease((u-27)/17))
  const inspecting=u>=16 && u<27
  return {...along(path,distance),animation:inspecting?'talk':'walk',left:returning,
    phase:inspecting?0:routePhase(path,distance,frameCount('walk'),1.25,returning),activity:inspecting?'inspect':'walk',
    destination:returning?loc:end,opacity:ease(Math.min(u,44-u)/3)}
}

// Share of a roster entry's presence from the settlement's current life.
// Each entry fades at its own stable threshold, so decline thins a crowd
// one person at a time and recovery returns them in the same order.
const farming=['farmer','farmwife','shepherd','gardener']
function presence(p,policy,life){
  if(!policy.occupied)return life.visitors
  let share=life.residents
  if(p.occupation==='merchant'||p.routine==='trade')share=Math.min(share,life.trade)
  // Walking within the village does not require regional travel.
  const localWalk=p.district==='kingdom'&&(p.id==='bridge'||p.id==='lane')
  if(p.type==='traveler'&&!localWalk)share=Math.min(share,life.travel)
  if(farming.includes(p.occupation))share=Math.min(share,life.farming)
  return share
}
// Associate resident routes with the houses they serve. The riverside
// household uses the bridge, while the two neighbours meet in the lane.
const villageRoutes=new Map([
  ['lane','village.one'],['orchard','village.one'],['square','village.one'],
  ['seat','village.two'],['grandfather','village.two'],['child-b','village.two'],
  ['bridge','village.bank']
])
const villageLeisure=new Set(['gossip-a','gossip-b','child-b','grandfather','seat','square'])
const firstChores=new Set(['hh-sweep','hh-hens','hh-firewood','hh-basket'])
const gardenChores=new Set(['hh-water','hh-plant','hh-harvest'])

// A low district population can still represent a complete first household.
// This only weights existing daily rolls. Never change census or crowd caps.
const villageHomes=['village.one','village.two','village.bank']
function marketReady(s){
  const homes=s.buildings
  return !homes||!villageHomes.some(id=>homes[id])||
    villageHomes.some(id=>homes[id]&&shelterReady(s,id))
}
function gardenBusy(s){
  const garden=s.buildings?.['fold.garden']
  return garden&&(garden.remnant||garden.occupied===false||
    Object.values(garden.components??{}).some(c=>c.work))
}
function localPresence(id,district,s,policy,life){
  if(district!=='kingdom'&&district!=='homestead')return life
  const recovering=policy.era==='return'||policy.era==='restoration'
  const returning=recovering&&life?.residents>0
  if(district==='homestead'&&id.startsWith('hh-')){
    if(!shelterReady(s,'fold.cottage'))return null
    if((gardenChores.has(id)||id==='hh-lavender')&&gardenBusy(s))return null
    const home=s.buildings?.['fold.cottage']
    if(!home)return life
    if(firstChores.has(id))return returning?{...life,residents:Math.max(.8,life.residents)}:life
    if(home.components?.roof?.work||home.components?.masonry?.work)return null
    if(!returning)return life
    if(gardenChores.has(id))return {...life,residents:Math.max(.55,life.residents)}
    if(life.residents<.25)return null
    return {...life,residents:Math.max(.5,life.residents)}
  }
  if(district!=='kingdom')return life
  if((id==='stall'||id==='market-delivery'||id==='gather-a'||id==='gather-b')&&
     (!policy.trade||!marketReady(s)))return null
  const pair=id==='gossip-a'||id==='gossip-b'
  const key=pair?'village.one':villageRoutes.get(id)
  if(!key)return life
  if(!shelterReady(s,key)||pair&&!shelterReady(s,'village.two'))return null
  if(!returning||!s.buildings?.[key])return life
  if(villageLeisure.has(id)){
    if(life.residents<.2||s.buildings[key].components?.roof?.work||
      pair&&s.buildings['village.two']?.components?.roof?.work)return null
    return {...life,residents:Math.max(.55,life.residents)}
  }
  return {...life,residents:1,farming:Math.max(.55,life.farming??0)}
}

// A guard retained by the night watch keeps the same position and phase
// through the change of shift. A relief never costs a second crowd slot.
function guardShift(entry,s,context){
  const {hour,stress,policy,life,night}=context
  const sample=entry.p.routine==='post'?post:patrol
  const day=night?0:ease(Math.min(hour-6.2,19.2-hour)*3)
  const regular=day>0&&sample(entry,s,12,stress,garrison(policy,life))
  if(day===1)return regular
  const watch=sample(entry,s,12,stress,watchLevel(policy,life,s,entry.salt))
  if(!regular&&!watch)return
  const actor=regular||watch
  actor.opacity=(regular?.opacity??0)*day+(watch?.opacity??0)*(1-day)
  return actor
}

export function inhabitants(view,s,left=view?.offset??0,right=left+(view?.span??(view?.id==='overview'?1350:800)),context=populationContext(view,s)){
  if(!context || (context.district==='tournament' && !context.policy.occupied))return []
  const {district,policy,hour,stress,phase,event,life,night}=context
  const actors=[],cap=Math.ceil(budgets[district]*(policy.occupied?life?life.residents:policy.density:1))
  let crowd=0,travellers=0,crew=0,waiting
  for(const original of byDistrict.get(district)??[]){
    const entry=familyPortrait(original,s)
    const {p,salt,path}=entry
    // Leave arrivals, through traffic, guards and all local repair routes intact.
    const local=localPresence(p.id,district,s,policy,life)
    if(local===null)continue
    // Migration has its own small cap so a falling village is not hidden by its shrinking crowd budget.
    if(p.routine==='works'?crew>=(crewCap[district]??0):p.routine==='migrate'?travellers>=3:crowd>=cap)continue
    if(night&&p.routine!=='post'&&p.routine!=='patrol')continue
    const spectator=p.occupation==='spectator'
    if(spectator&&!usableGallery(s))continue
    if(p.routine==='event' && !event.kind && !spectator)continue
    if(p.routine==='duty' && !policy.maintenance)continue
    if(event.kind && (p.id==='tent'||(event.kind==='procession'&&p.id==='bridge')))continue
    if(!(p.seasons & (1<<Math.floor(phase*4))))continue
    if(policy.occupations && !policy.occupations.includes(p.occupation))continue
    if(policy.occupied && !p.eligible.includes(policy.era))continue
    if(entry.maxX<left||entry.minX>right)continue
    const share=life&&p.routine!=='migrate'&&p.routine!=='routine'&&p.routine!=='works'?presence(p,policy,local):1
    const keep=share>=1?1:ease((share-skyHash(s.seed,salt+9))*8)
    if(!keep)continue
    const shift=skyHash(s.seed,salt+1)
    const exposure=p.routine==='post'||p.routine==='patrol'||p.routine==='ride'||p.routine==='gate'||p.routine==='migrate'||p.routine==='routine'||p.routine==='works'?1:p.routine==='event'||p.routine==='herald'?ease((.46-stress)*8):ease((hour-6-shift*1.6)*3)*ease((19.5-hour-shift*1.7)*3)*
      ease((.88-.65*shift-stress)*6)
    if(!exposure)continue
    if(p.occupation==='merchant'&&!policy.trade || p.id==='tent'&&!policy.maintenance)continue
    const a=spectator?gallery(entry,s,event,hour):(p.routine==='post'||p.routine==='patrol')?guardShift(entry,s,context):p.routine==='ride'?rider(entry,s,hour,stress,garrison(policy,life)):p.routine==='gate'?attendant(entry,s,hour,stress,garrison(policy,life)):p.routine==='herald'?herald(entry,s,event):p.routine==='migrate'?migrant(entry,s,hour,stress,life,policy.era):p.routine==='routine'?everyday(entry,s,hour,stress,local,policy,event):p.routine==='works'?labor(entry,s,hour,stress,life,policy):p.routine==='duty'?duty(entry,s,event):
      p.routine==='event'?performance(entry,event):
      p.routine==='work'?work(entry,s,hour,Math.floor(phase*4),event.market??event.fair?.stage):journey(entry,s,hour,event)
    if(!a)continue
    a.h=bodyHeight(district,a.y,a.h)
    if(a.x+a.h*2<left || a.x-a.h*2>right)continue
    a.opacity*=exposure*keep
    a.person=p
    a.frame=a.pong?frameAt(a.phase,frameCount(a.animation),false):Math.floor(a.phase)%frameCount(a.animation)
    if(p.variant==='play' && a.frame===1)a.y-=.35
    // Admit the pair only when both partners pass every check and fit the budget.
    const pairKey=p.occupation==='knight'&&event.kind!=='training'?'lists':entry.meeting
    if(pairKey){
      if(crowd+2>cap)continue
      if(waiting?.key!==pairKey){waiting={key:pairKey,actor:a};continue}
      actors.push(waiting.actor)
      waiting=null
      crowd++
    }
    // Keep the messenger on the far side of the span, behind local walkers.
    if(p.id==='messenger-road')a.y-=2.4
    actors.push(a)
    if(p.routine==='migrate')travellers++
    else if(p.routine==='works')crew++
    else crowd++
  }
  return actors.sort((a,b)=>a.y-b.y)
}

// Still provisions use the same local clock, trade policy and settlement as
// their owners. They never enter the roster, route planner or world save.
// Reconstruct today's scheduled loads from the same routes and rolls as their carriers.
// These are visual stocks only. Camera visits never create a shipment or mutate a save.
const freightRoute=byDistrict.get('panorama').find(e=>e.p.id==='freight')
const deliveries=new Map()
for(const spec of village.filter(v=>['harvest-carrier','mill-hand','market-delivery'].includes(v.id))){
  const entry=byDistrict.get(spec.district).find(e=>e.p.id===spec.id)
  deliveries.set(spec.id,{spec,entry,duration:entry.path.at(-1).length/spec.speed})
}
function deliveryAge(id,s,ctx){
  if(!ctx?.life||!ctx.policy.occupied||!ctx.policy.trade||ctx.night||!Number.isFinite(ctx.hour))return
  const {spec,entry,duration}=deliveries.get(id)
  if(!(entry.p.seasons&(1<<Math.floor(ctx.phase*4))))return
  if(spec.market&&(!ctx.event.market||!marketReady(s)))return
  if(id==='mill-hand'&&!milling(ctx.policy,s))return
  const t=routineTime(spec,entry,s,ctx.hour,ctx.stress,ctx.life,ctx.policy)
  if(t!==undefined)return t-duration
}

export function communityGoods(context,scene){
  const {district,policy,life,event,night,stress}=context
  if(!life||!policy.occupied||night||stress>=.65||life.residents<=.05)return []
  const owner={panorama:'village',kingdom:'village',coast:'shore',homestead:'fold'}[district]
  const health=scene.settlements?.[owner]?.health
  if(!health)return []
  const goods=[]
  const add=(cell,x,y,h,opacity)=>{
    if(opacity>.02)goods.push({cell,x,y,h,opacity:Math.min(.94,opacity),
      atlas:cell.startsWith('p_')?'household':'works'})
  }
  const stores=life.residents*(.55*health.food+.45*health.prosperity)
  // Pack exposed goods before the site closes. Repair materials stay on site.
  const open=Number.isFinite(context.hour)?ease((context.hour-6)/1.5)*ease((19-context.hour)/1.5):1
  const trade=policy.trade?life.trade*life.residents*ease((.62-stress)/.26)*open:0
  // Stock fills existing sites in stages. Fade each extra load in over
  // a range so small changes in food supply never pop a whole prop in.
  const filled=limit=>Math.max(0,Math.min(1,(stores-limit)/.18))
  const surplus=filled(.68)
  const harvest=scene.plants?.[0]?.seedheads??0
  const regional=life.era==='restoration'&&scene.events?.find(e=>e.type==='reconstruction'&&e.state==='active'&&e.milestone)?.milestone
  const returning=life.era==='return'
  // Use existing cargo anchors for the actual Fold repair, not a later
  // celebration of the wider realm's progress.
  const home=scene.buildings?.['fold.cottage']
  const parts=home?.components
  const localSupply=parts?.roof?.work?3:parts?.timber?.work?2:
    parts?.masonry?.work||parts?.foundation?.work||scene.buildings?.['fold.garden']?.components?.wall?.work?1:0
  const milestone=(district==='coast'||district==='panorama')&&home&&(returning||life.era==='restoration')
    ? localSupply : regional
  const threatened=life.era==='unrest'&&scene.events?.some(e=>e.type==='raid'&&e.state==='anticipated')
  if(district==='kingdom'){
    // Surveyed houses already draw supplies from their own orders at this anchor.
    const house=scene.buildings?.['village.one']
    if(milestone&&!house)
      add(['stoneCart','timberStack','tileStack'][milestone-1],163,229,7,.9)
    if(returning&&!Object.values(house?.components??{}).some(c=>c.work))
      add('crates',163,229,6,life.residents)
    if(scene.settlements.village.chronicle?.at(-1)?.cause==='raid repelled')
      add('barrel',105,249,7,.78)
    const sale=event.market??event.fair?.stage
    if(trade&&sale&&marketReady(scene)){
      const stock=trade*(event.market?1:event.fair.fill)
      // The merchant arrives with crates and packs the display away first.
      add('crates',174,226,6,sale==='conclusion'?stock*.48:stock)
      if(sale!=='preparation')add('barrel',188,225,7,stock*filled(.26))
      if(sale==='active')add('p_basket',183,226,12,stock*filled(.56))
    }
    if(threatened)add('barrel',105,249,7,.85)
    if(threatened||life.unrest>.15||policy.era==='raid'){
      add('crates',98,249,7,Math.max(life.unrest,1-health.security,threatened||policy.era==='raid'?.85:0))
    }
  }else if((district==='panorama'||district==='coast')&&(returning||milestone||life.era==='fall')){
    // Replace ordinary cargo in place. Departing households leave fewer
    // bundles as occupancy falls. New settlers bring building supplies.
    const coast=district==='coast'
    const supply=milestone?['stoneCart','timberStack','tileStack'][milestone-1]:'crates'
    add(supply,coast?181:918,coast?262:213,coast?10:5,milestone?.9:life.residents)
  }else if(district==='panorama'&&trade){
    // The same harvest crate in every panorama crop. No extra cargo slots.
    add('crates',918,213,5,trade*filled(.32))
    if(goods.length&&surplus>0&&harvest>0)goods[0].produce=surplus*Math.min(1,harvest)
    add('barrel',922,213,5,trade*surplus)
  }else if(district==='coast'&&trade){
    add('barrel',181,262,12,trade)
    add('crates',188,262,9,trade*filled(.32))
    add('barrel',175,262,10,trade*surplus)
  }else if(district==='homestead'&&life.farming>0&&policy.maintenance){
    // Local orders already provide their own piles. Never stamp a second
    // realm milestone over them, or refill a finished yard on a later visit.
    if(home&&!shelterReady(scene,'fold.cottage'))return goods
    const local=home||scene.buildings?.['fold.garden']
    if((milestone&&!local)||returning){
      const supply=milestone?['p_stoneMoundB','p_timberStack','p_tileStack'][milestone-1]:'p_barrels'
      add(supply,468,302,40,milestone?.9:life.residents)
    }else if(!gardenBusy(scene))add('p_basket',468,302,40,filled(.18))
    add('p_basket',456,304,34,surplus*harvest)
    add('p_logs',594,316,32,stores*health.maintenance)
  }
  // Keep the same crate anchor and only unpack produce while trading.
  if(trade&&(district==='coast'&&life.era!=='return'||
             district==='kingdom'&&(event.market??event.fair?.stage)==='active')){
    const crate=goods.find(p=>p.cell==='crates'&&(p.x===188||p.x===174))
    if(crate)crate.produce=surplus
  }
  if(trade&&Number.isFinite(scene.seconds)&&!returning&&!milestone){
    const anchor=district==='panorama'?918:district==='coast'?188:174
    const crate=goods.find(p=>p.cell==='crates'&&p.x===anchor)
    if(crate){
      const age=district==='panorama'?deliveryAge('harvest-carrier',scene,context):
        deliveryAge('mill-hand',scene,district==='coast'?context:populationContext({id:'coast'},scene))
      if(age!==undefined){
        // The mill load waits at the quay for the next eastbound freight booking.
        let load=ease(age/4)
        if(district!=='panorama'){
          const freight=freightRoute
          const start=Math.ceil((scene.seconds-age)/121)
          let departure=Infinity
          // Limit dispatch to the morning loading window; unsent stock stays on the quay.
          for(let slot=start;slot<start+12&&slot*121+4<=scene.seconds;slot++){
            const at=slot*121
            // Sample the same panorama booking once the wagon clears the approach.
            const roll=skyHash(scene.seed,slot+341)
            if(roll<.18||roll>=.72)continue
            if(inhabitants({id:'overview'},{...scene,seconds:at+4}).some(a=>
              a.person.id==='freight'&&!a.left&&a.opacity>.1)){
              departure=at+4
              break
            }
          }
          const elapsed=scene.seconds-departure
          if(district==='coast')load*=1-ease(elapsed/5)
          else load=event.market==='active'&&scene.life?.panorama?.trade>0?
            ease((elapsed-freight.path.at(-1).length/freight.p.speed)/5):0
        }
        if(load>0)crate.grain=load
      }
      if(district==='kingdom'&&event.market==='active'){
        const sold=deliveryAge('market-delivery',scene,context)
        if(sold!==undefined&&crate.produce)crate.produce*=1-.8*ease(sold/8)
      }
    }
  }
  return goods
}

function clipSpan(c){
  c.beginPath()
  c.moveTo(431,210)
  c.lineTo(584,210)
  c.lineTo(584,246)
  c.lineTo(511,242)
  c.lineTo(431,248)
  c.clip()
}

// One crossing as the active raid culminates. No new actors in the simulation.
function paintIncursion(c,art,s){
  const raid=s.events?.find(e=>e.type==='raid'&&e.state==='active')
  if(!raid||raid.left>35)return
  const path=routeData(routes.bridge,'kingdom'),frames=cellsOf('raidRide')
  c.save()
  clipSpan(c)
  for(const delay of [0,22]){
    const d=(35-raid.left)*6-delay
    if(d<=0||d>=path.at(-1).length)continue
    const {x,y,h}=along(path,d)
    c.save()
    c.globalAlpha*=Math.min(1,d/18,(path.at(-1).length-d)/18)
    c.translate(x,y)
    c.scale(h/64,h/64)
    drawCell(c,art.civic,frames[Math.floor(routePhase(path,d,frames.length,1.7))%frames.length])
    c.restore()
  }
  c.restore()
}

// Choose one painted variant per working day. The scheduled actor owns
// the action, direction, travel clock and ground contact throughout.
export function workAppearance(a,s){
  if(a.animation==='hsPlantKneel'){
    const day=civilDay(s.seconds)+s.seed
    const pose=['hsPlantKneel','hsWater','hsPlantKneel','hsRake'][day&3]
    return [pose,frameAt(a.phase,frameCount(pose))]
  }
  if(a.person.id==='cottage-carrier'&&a.animation==='timberWalk'&&
    (s.buildings?.['fold.cottage']?.components?.roof?.work||((civilDay(s.seconds)+s.seed)&1)))
    return ['hsBeamWalk',Math.floor(a.frame*frameCount('hsBeamWalk')/frameCount(a.animation))]
  const era=s.eras?.kingdom
  if(era==='unrest'&&a.person.id==='post-a'&&a.animation==='guardStand')
    return ['guardStand',1]
  // Both strips carry three ground-anchored poses. Keep the same stride.
  if(era==='restoration'&&a.person.id==='house-b-carrier'&&a.animation==='sackWalk')
    return ['rubbleBarrow',a.frame]
  return [a.animation,a.frame]
}

// Project only the close yard for painting. Keep survey coordinates intact
// for route reservations, crew schedules, and every other district.
function yardLayer(item){
  const y=yardFoot(item.x,item.y)
  if(item.person){
    if(item.y<280)return item
    // Approach the garden wall just right of the gate. Blend the last
    // steps into the kneeling pose without retiming the route.
    if(item.person.id==='garden-mason'){
      const reach=Math.min(1,Math.max(0,(350-item.x)/58))
      return {...item,x:item.x-6*reach,y:y-22*reach,h:item.h*.88,left:true}
    }
    // A standing adult is slightly shorter than the 75-unit door at the step.
    return {...item,y,h:item.h*(.92+.001*(y-298))}
  }
  // Keep supplies off the opening.
  const anchor={
    p_barrels:[345,304,43],p_stoneMoundB:[182,281,49],
    p_scaffoldA:[323,282,66],p_ladderA:[472,294,68],
    p_wheelbarrow:[292,328,55],p_sawhorse:[590,328,53],
    p_logs:[666,298,57],p_tileStack:[554,302,52],p_timberStack:[607,303,54]
  }[item.cell]
  const [x,ground,h]=anchor??[item.x,y,item.cell==='p_basket'?59:item.h]
  // Narrow the rails independently of height so they still reach the eaves.
  if(item.cell==='p_ladderA')return {...item,x,y:ground,h,widthScale:.46,lean:-.22}
  if(item.cell==='p_scaffoldA')return {...item,x,y:ground,h,widthScale:.58}
  return {...item,x,y:ground,h}
}

// The yard already paints the gate and its wear. Do not stamp a second
// gate over it. Use the same foot ordering with or without a day crew.
function yardLayers(items){
  const layers=items.filter(p=>p.cell!=='p_gateA'&&p.cell!=='p_gateB').map(yardLayer)
  // Leave the doorway and ladder feet clear, even with two harvest baskets.
  // Keep the same ground anchors when the repair crew leaves.
  for(const p of layers){
    if(p.cell==='p_basket')p.x=p.x===468?398:380
  }
  return layers.sort((a,b)=>a.y-b.y)
}

export function paintPeople(c,art,view,s,left,right,ground,width){
  // Construction equipment stays overnight, so it is not gated by the daylight context.
  const site=humanDistrict(view),sitePolicy=site&&civilization(site,s.eras?.[site])
  const props=sitePolicy&&s.buildings&&art.works?propsOf(s,site,sitePolicy,s.life?.[site]):[]
  const context=populationContext(view,s)
  const yard=site==='homestead'
  if(!yard||!context)paintProps(c,art,yard?yardLayers(props):props,left??0,right??1e5,yard)
  if(!context)return
  if(site==='kingdom'&&art.civic&&context.policy.era==='raid')paintIncursion(c,art,s)
  const goods=art.works&&art.household?communityGoods(context,s):[]
  if(!yard)paintProps(c,art,goods,left??0,right??1e5)
  if(context.district==='tournament' && (left??0)<490 && (right??800)>345)
    paintBanksAt(c,art.people,s,context,art.listsArt,art.galleryTrim)
  const actors=inhabitants(view,s,left,right,context)
  // The climbing sprite contains only the rails within reach. Supply the
  // rest while climbing, including upkeep and both ends of a repair fade.
  if(yard&&actors.some(a=>a.animation==='hsLadderUp')){
    const ladder=props.find(p=>p.cell==='p_ladderA')
    if(ladder)ladder.opacity=1
    else props.push({atlas:'household',cell:'p_ladderA',opacity:1})
  }
  const layers=yard?yardLayers([...props,...goods,...actors]):actors
  for(const a of layers){
    if(!a.person){
      paintProps(c,art,[a],left??0,right??1e5,true)
      continue
    }
    // Appearance only. The original actor still sets the route, phase and scale.
    const lute=a.animation==='flute'&&context.event.kind==='celebration'&&context.life?.era==='renaissance'
    const [workPose,frame]=workAppearance(a,s)
    const pose=lute?'festivalLute':
      a.activity==='depart'&&a.animation==='kinFamily'?'leavingFamily':workPose
    const cell=cellsOf(pose)[frame],[x,y,w,h,pivot]=cell,sheet=atlasOf(pose),guard=sheet!=='people'
    c.save()
    c.globalAlpha*=a.opacity
    if(a.activity==='depart')c.filter='saturate(.72) contrast(1.08)'
    if(a.activity==='arrive')c.filter='saturate(1.14) brightness(1.06)'
    // Keep the cottage wall, bridge parapet and willows in front.
    if(a.person.id==='gate-walk'||a.person.id.startsWith('party-')){
      c.beginPath()
      c.rect(90,158,88,75)
      c.clip()
    }
    if(a.person.id==='patrol-wall'){
      // Feet stay behind the parapet: clip everything below the merlon line.
      c.beginPath()
      c.moveTo(460,wallTop(460)+1.5)
      c.lineTo(520,wallTop(520)+1.5)
      c.lineTo(520,100)
      c.lineTo(460,100)
      c.closePath()
      c.clip()
    }
    if(a.person.id==='bridge'||a.person.id==='traveller-bridge'||a.person.id.startsWith('span-')||a.person.id==='patrol-road'||a.person.id==='messenger-road'||a.person.id==='herald-parade'||a.activity==='procession'){
      clipSpan(c)
    }
    if(a.person.occupation==='knight'){
      arenaRail??=railOpening()
      c.clip(arenaRail)
    }
    if(a.person.occupation==='spectator' && a.x<345){
      c.beginPath()
      c.rect(313,250,32,20)
      c.clip()
    }
    c.translate(a.x,a.y)
    if(a.adjust)c.rotate(a.adjust)
    const lane=a.person.id==='lane',bridge=a.person.id==='bridge'
    if(lane||bridge)c.filter='contrast(1.16) saturate(1.18) brightness(1.06)'
    const size=sizeOf(a.animation)*(lane?1.2:bridge?1.12:1)
    c.scale((a.left?-1:1)*a.h/64*size,a.h/64*size)
    // Taper the contact under the feet, with a softer, longer cast under mounts.
    const mounted=a.person.occupation==='knight'
    const bench=pose==='hhHammerBench'?cellsOf(pose)[1]:null
    const spread=mounted?34:cellWidth(bench??cell)*.4
    const shade=c.createLinearGradient(-spread,0,spread,0)
    shade.addColorStop(0,'#37291c00')
    shade.addColorStop(.32,'#37291c30')
    shade.addColorStop(.58,'#35281d4a')
    shade.addColorStop(1,'#37291c00')
    c.fillStyle=shade
    c.beginPath()
    c.moveTo(-spread,-1)
    c.lineTo(-spread*.16,-2.2)
    c.lineTo(spread,-.6)
    c.lineTo(spread*.25,1.1)
    c.lineTo(-spread,.45)
    c.fill()
    if(art.listsArt && a.person.occupation==='knight' && (a.animation==='red'||a.animation==='blue')){
      // Ground the horse at both stops without changing the route or stride clock.
      const team=a.animation==='blue'?1:0
      const still=a.activity==='prepare'||a.activity==='turn'
      const column=still?team*2+Number(a.activity==='turn'):a.frame%4
      c.drawImage(art.listsArt,256*column,still?576:team*192,256,192,-35,-66,88,66)
      // Use only the exposed shaft and tip from the original cell.

      c.save()
      c.beginPath()
      c.moveTo(9,-h*.66);c.lineTo(w-pivot,-h*.88)
      c.lineTo(w-pivot,-h*.77);c.lineTo(9,-h*.56)
      c.closePath();c.clip()
      c.drawImage(art.people,x,y,w,h,-pivot,-h,w,h)
      c.restore()
    }else if(a.gesture){
      // Move just the exposed hand or forearm about its elbow. Keep the
      // torso, costume and feet registered to the same atlas pose.
      const arm=Math.floor(w*(a.activity==='wave'?.76:.84))
      const sleeve=Math.floor(h*(a.activity==='wave'?.34:.47))
      c.drawImage(art.people,x,y,arm,h,-pivot,-h,arm,h)
      c.drawImage(art.people,x+arm,y+sleeve,w-arm,h-sleeve,arm-pivot,sleeve-h,w-arm,h-sleeve)
      c.translate(arm-pivot,sleeve-h)
      c.rotate(a.gesture)
      c.drawImage(art.people,x+arm,y,w-arm,sleeve,0,-sleeve,w-arm,sleeve)
    }else if(bench){
      // The four baked-in benches drift. Keep one stance, exposing only
      // the sleeves, hands and tool above the tabletop in atlas pixels.
      const k=bench[5]
      c.scale(k,k)
      const action=new Path2D('M-14 -79 L5 -86 L19 -92 L29 -118 H70 V-64 H-14 Z')
      const fixed=new Path2D(action)
      fixed.rect(-60,-140,140,142)
      c.save()
      c.clip(fixed,'evenodd')
      drawCell(c,art[sheet],bench.slice(0,5))
      c.restore()
      c.clip(action)
      drawCell(c,art[sheet],cell.slice(0,5))
    }else if(guard)drawCell(c,art[sheet],cell)
    else c.drawImage(art.people,x,y,w,h,-pivot,-h,w,h)
    c.restore()
    if(ground&&a.opacity>.9)occlude(c,ground,view.id==='kingdom'||view.id==='tournament'?view.id:'panorama',a,width)
  }
}

// Leave the painted diagonal front rail, pennants and supports intact.
// Counter-wound cutouts may overlap, so use one clip per complete silhouette
// via a union of the open panels instead of repainting the underlying scene.
let arenaRail
function railOpening(){
  const mask=new Path2D()
  const rail=x=>302-(x-313)*.057
  mask.moveTo(280,238)
  mask.lineTo(645,238)
  mask.lineTo(645,rail(645)-2)
  mask.lineTo(280,rail(280)-2)
  mask.closePath()
  for(const [a,b] of [[322,345],[347,373],[376,404],[417,438],[441,467],
    [477,496],[498,530],[540,555],[557,574],[582,597],[599,617],[624,645]]){
    mask.moveTo(a,rail(a)+2)
    mask.lineTo(b,rail(b)+2)
    mask.lineTo(b,330)
    mask.lineTo(a,330)
    mask.closePath()
  }
  return mask
}
