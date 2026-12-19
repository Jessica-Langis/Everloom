import {skyHash,lightOffset} from "./night.mjs"
import {meadow} from "./meadow.mjs"
import {peopleCells} from "./people-cells.mjs"
// A route belongs to one world district. Camera aliases never own residents.
// Unknown places, freshwater sanctuaries and all marine views fail closed.
const districts=new Map([
  ['tapestry','panorama'],['east','panorama'],['overview','panorama'],
  ['kingdom','kingdom'],['coast','coast'],['homestead','homestead'],['tournament','tournament']
])
export function humanDistrict(view){
  return view && !view.water ? districts.get(view.id) : undefined
}

export const eras=['prosperity','unrest','raid','fall','abandonment','return','restoration','renaissance']
export const historicalArt={
  raid:['raiders','mounted raiders'],fall:['displaced families','refugee carts'],
  return:['returning settlers'],restoration:['repair crew','mason']
}
// No transition clock. Future history can supply policies by settlement.
const thriving=Object.freeze({era:'prosperity',occupied:true,density:1,occupations:null,
  migration:false,trade:true,festivals:true,maintenance:true,construction:false,
  reclamation:false,deterioration:false,repair:false})
const empty=Object.freeze({...thriving,era:'abandonment',occupied:false,density:0,
  occupations:['visitor'],trade:false,festivals:false,maintenance:false,reclamation:true,deterioration:true})
export function civilization(district){
  if(!districts.has(district) && district!=='panorama')return null
  return district==='homestead'?empty:thriving
}

// Stable IDs are independent of roster order, simulation date and viewpoint.
function inhabitant(id,district,variant,occupation,speed,routine='day',seasons=15){
  if(!civilization(district))throw Error('Invalid district')
  return Object.freeze({id,district,type:speed?'traveler':'resident',variant,
    home:'mill-village',occupation,speed,routine,seasons,eligible:['prosperity'],
    household:null,generation:0})
}
export const population=[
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
  inhabitant('tent','tournament','rake','groundskeeper',0,'work',7),
  inhabitant('west-road','panorama','stroll','villager',3),
  inhabitant('bridge','kingdom','walk','villager',5),
  inhabitant('lane','kingdom','stroll','villager',3),
  inhabitant('grandfather','kingdom','elder','elder',1.6),
  inhabitant('mill-walk','coast','walk','visitor',3,'occasional'),
  inhabitant('gate-walk','homestead','stroll','visitor',5,'occasional')
]

export const budgets={panorama:5,kingdom:7,tournament:12,coast:1,homestead:1}
// Closed walkable corridors in painting units [x, ground, adult height].
const causeway=[[934,263,4.5],[978,257,4.5],[1009,247,4.5],[1030,245,4.5],[1057,249,4.5],[1098,259,4.5]]
export const routes={
  freight:causeway,courier:causeway,packtrain:causeway,
  field:[[1283,165,4]],
  pasture:[[1076,223,4.5],[1094,228,4.6],[1116,233,4.8]],
  produce:[[827,215,5],[858,215,5],[885,213,5],[913,213,5]],
  stall:[[181,225,7]],workshop:[[648,286,10]],orchard:[[93,225,7]],
  square:[[113,224,4.5],[128,224,4.5]],seat:[[161,224,6]],
  tent:[[169,310,17]],
  'west-road':[[768,257,6],[782,247,5.6],[806,240,5]],
  bridge:[[425,251,9],[465,245,9],[509,243,9],[555,245,9],[586,248,9]],
  lane:[[97,229,7],[126,228,7],[151,229,7],[174,226,6]],
  grandfather:[[192,228,6],[206,226,6],[226,224,5.5]],
  'mill-walk':[[282,318,11],[232,299,10],[201,281,9],[213,266,8],[239,250,7]],
  'gate-walk':[[111,205,19],[123,218,21],[154,233,23]]
}
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){
  const u=clamp(x)
  return u*u*(3-2*u)
}
function routeData(points){
  let length=0
  return points.map(([x,y,h],i)=>{
    if(i)length+=Math.hypot(x-points[i-1][0],y-points[i-1][1])
    return {x,y,h,length}
  })
}
function along(path,d){
  const b=path.findIndex(p=>p.length>=d)
  if(b<=0)return b===0?path[0]:path.at(-1)
  const a=path[b-1],z=path[b],u=(d-a.length)/(z.length-a.length)
  return {x:a.x+(z.x-a.x)*u,y:a.y+(z.y-a.y)*u,h:a.h+(z.h-a.h)*u}
}
const byDistrict=new Map()
for(const p of population){
  if(!byDistrict.has(p.district))byDistrict.set(p.district,[])
  const salt=[...p.id].reduce((a,c)=>Math.imul(31,a)+c.charCodeAt(0),0)
  byDistrict.get(p.district).push({p,salt,path:routeData(routes[p.id])})
}

// Stationary tools stay registered to the bench or soil throughout a stroke.
function work({p,path,salt},s,hour,season){
  const period=100+Math.floor(skyHash(salt,7)*90)
  const t=(s.seconds+skyHash(s.seed,salt)*period)%period
  const duration=period*(p.id==='tent'?.19:p.id==='seat'?.41:.68)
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

function journey({p,path,salt},s,hour){
  if(p.routine==='trade'){
    // One booking per crossing, including the approaches. The same booking
    // is visible through either panorama crop.
    const slot=Math.floor(s.seconds/121),t=s.seconds%121
    const roll=skyHash(s.seed,slot+341)
    if(p.id!==(roll<.18?'courier':roll<.62?'freight':'packtrain'))return
    const d=t*p.speed,length=path.at(-1).length
    if(d>=length)return
    const left=skyHash(s.seed,slot+761)<.5
    return {...along(path,left?length-d:d),left,activity:'travel',animation:p.variant,
      phase:t*(p.id==='courier'?5:3),destination:left?path[0]:path.at(-1),
      opacity:ease(Math.min(d,length-d)/11)}
  }
  const length=path.at(-1).length,travel=length/p.speed
  const period=Math.ceil(travel*2+32+skyHash(salt,3)*49)
  const clock=s.seconds+skyHash(s.seed,salt)*period
  const visit=Math.floor(clock/period),t=clock-visit*period
  const dice=i=>skyHash(s.seed^salt,visit*7+i)
  const pause=p.routine==='play'?0:5+dice(1)*12,stop=travel*(.38+.28*dice(2))
  if(t>=travel+pause || dice(3)>(p.routine==='occasional'?(s.roof?.035:.11):.88))return
  const departure=hour-t/600
  const reverse=departure>16 || (departure>10 && dice(4)<.5)
  const resting=t>=stop && t<stop+pause
  const elapsed=t-Math.min(pause,Math.max(0,t-stop))
  const d=reverse?length-p.speed*elapsed:p.speed*elapsed
  const loc=along(path,d)
  const animation=resting?({walk:'talk',stroll:'reply',elder:'cane'}[p.variant]??p.variant):p.variant
  return {...loc,animation,activity:resting?'rest':reverse?'return':'walk',
    phase:resting?0:elapsed*p.speed/loc.h*peopleCells[animation].length*1.25,
    left:reverse!==(path[0].x>path.at(-1).x),destination:reverse?path[0]:path.at(-1),
    opacity:ease(Math.min(t,travel+pause-t)/2)}
}

export function inhabitants(view,s,left=0,right=1350){
  const district=humanDistrict(view),policy=civilization(district)
  const hour=(lightOffset(s.seconds)+24)%24
  if(!policy || hour<6 || hour>19.5)return []
  const env=s.environment
  const site=(district==='kingdom'||district==='tournament'?env?.valley:
    env?.sites[district==='coast'?1:district==='homestead'?2:0])??s
  const stress=Math.max(site.rain||0,site.snow||0,(site.wind-1.05)*1.5||0,
    (4-site.temperature)/18||0,2*(site.storm??env?.weather?.storm??0))
  if(stress>=.88)return []
  const phase=s.plants?.[0]?.phase??meadow(s.seed,s.seconds).phase
  const actors=[]
  for(const entry of byDistrict.get(district)??[]){
    const {p,salt,path}=entry
    if(!(p.seasons & (1<<Math.floor(phase*4))))continue
    if(policy.occupations && !policy.occupations.includes(p.occupation))continue
    if(policy.occupied && !p.eligible.includes(policy.era))continue
    if(path.every(q=>q.x+2*q.h<left)||path.every(q=>q.x-2*q.h>right))continue
    const shift=skyHash(s.seed,salt+1)
    const exposure=ease((hour-6-shift*1.6)*3)*ease((19.5-hour-shift*1.7)*3)*
      ease((.88-.65*shift-stress)*6)
    if(!exposure)continue
    if(p.occupation==='merchant'&&!policy.trade || p.id==='tent'&&!policy.maintenance)continue
    const a=p.routine==='work'?work(entry,s,hour,Math.floor(phase*4)):journey(entry,s,hour)
    if(!a || a.x+a.h*2<left || a.x-a.h*2>right)continue
    a.opacity*=exposure
    a.person=p
    a.frame=Math.floor(a.phase)%peopleCells[a.animation].length
    if(p.variant==='play' && a.frame===1)a.y-=.35
    actors.push(a)
    if(actors.length>=Math.ceil(budgets[district]*(policy.occupied?policy.density:1)))break
  }
  return actors.sort((a,b)=>a.y-b.y)
}

export function paintPeople(c,art,view,s,left,right){
  for(const a of inhabitants(view,s,left,right)){
    const [x,y,w,h,pivot]=peopleCells[a.animation][a.frame]
    c.save()
    c.globalAlpha*=a.opacity
    // Keep the cottage wall, bridge parapet and willows in front.
    if(a.person.id==='gate-walk'){
      c.beginPath()
      c.rect(106,164,65,65)
      c.clip()
    }
    if(a.person.id==='bridge'){
      c.beginPath()
      c.moveTo(431,210)
      c.lineTo(584,210)
      c.lineTo(584,246)
      c.lineTo(511,242)
      c.lineTo(431,248)
      c.clip()
    }
    c.translate(a.x,a.y)
    c.scale((a.left?-1:1)*a.h/64,a.h/64)
    c.fillStyle='rgba(58,39,22,.26)'
    c.beginPath()
    c.ellipse(0,-1,w*.39,3,0,0,Math.PI*2)
    c.fill()
    c.drawImage(art.people,x,y,w,h,-pivot,-h,w,h)
    c.restore()
  }
}
