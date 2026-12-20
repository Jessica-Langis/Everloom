import {skyHash} from './night.mjs'
import {frameCount,stridePhase} from './animation.mjs'
import {pointAt} from './guards.mjs'

// Migration and transport (10D.2). Pure policy over the existing settlement
// life, era, hour and weather. No state of its own: each trip is a function of
// the world seconds, so every view and every reload agrees.
//
// Direction. The causeway runs west to east, from the coast fold toward the
// valley keep. Households leaving the failing village walk it eastward to
// westward and fade out at the west end (the road to the coast and beyond).
// Settlers returning, and supply for restoration, walk it west to east and
// stop at the village end. A trip never loops: it starts at one end, finishes
// at the other and fades out there.
export const causeway=[[934,263,4.5],[978,257,4.5],[1009,247,4.5],[1030,245,4.5],[1057,249,4.5],[1098,259,4.5]]
const mclamp=x=>Math.min(1,Math.max(0,x))
const mease=x=>{const u=mclamp(x);return u*u*(3-2*u)}

// Rate functions: 0..1 demand for this kind of traffic from life and era.
// Departures climb as residents fall; abandonment and rediscovery give none.
const rates={
  exodus:(life,era)=>era==='unrest'?.35*life.unrest:era==='fall'||era==='raid'?mclamp(life.departing+.35*life.unrest):0,
  settlers:(life,era)=>era==='return'?.9*life.residents:era==='restoration'?.5*life.residents:0,
  supply:(life,era)=>era==='restoration'?.3+.5*life.residents:0,
  // Rediscovery only: occasional visitors to a quiet settlement, never residents.
  party:(life,era)=>era==='rediscovery'?.6*life.visitors:0
}
// threshold: demand needed before this identity travels, so traffic thickens
// one household at a time. gain: how quickly its chance rises above that.
export const flows=Object.freeze([
  {id:'exodus-family',variant:'kinFamily',kind:'exodus',dir:-1,speed:2.1,strides:1.1,period:97,threshold:.05,gain:1.6,maxStress:.4},
  {id:'exodus-father',variant:'kinFather',kind:'exodus',dir:-1,speed:2.6,strides:1.25,period:113,threshold:.2,gain:1.6,maxStress:.4},
  {id:'exodus-porter',variant:'kinPorter',kind:'exodus',dir:-1,speed:2.8,strides:1.25,period:131,threshold:.4,gain:1.6,maxStress:.4},
  // Settlers come back as occupancy recovers: a mother with a child first, a whole family later.
  {id:'return-mother',variant:'kinMother',kind:'settlers',dir:1,speed:2.5,strides:1.2,period:101,threshold:.05,gain:1.6,maxStress:.4},
  // Loaded wagons and hand carts: belongings going out in the worst of decline, household goods coming back.
  {id:'exodus-cart',variant:'haulCart',kind:'exodus',dir:-1,speed:2.2,strides:1.1,period:139,threshold:.5,gain:1.6,maxStress:.3},
  {id:'exodus-wagon',variant:'haulWagon',kind:'exodus',dir:-1,speed:2.9,strides:1.8,period:157,threshold:.65,gain:1.8,maxStress:.3},
  {id:'return-wagon',variant:'haulWagon',kind:'settlers',dir:1,speed:2.9,strides:1.8,period:149,threshold:.45,gain:1.6,maxStress:.3},
  // Pack animals: belongings leaving, household stock arriving.
  {id:'exodus-pack',variant:'packBay',kind:'exodus',dir:-1,speed:3.1,strides:1.3,period:109,threshold:.35,gain:1.6,maxStress:.35},
  {id:'return-pack',variant:'packGrey',kind:'settlers',dir:1,speed:3.1,strides:1.3,period:123,threshold:.4,gain:1.6,maxStress:.35},
  // Supply for restoration, only while rebuilding is under way.
  {id:'caravan-wagon',variant:'haulWagon',kind:'supply',dir:1,speed:2.9,strides:1.8,period:173,threshold:.35,gain:1.5,maxStress:.3},
  {id:'caravan-pack',variant:'packBay',kind:'supply',dir:1,speed:3.1,strides:1.3,period:137,threshold:.5,gain:1.5,maxStress:.35},
  {id:'party-lead',district:'homestead',variant:'kinFather',kind:'party',dir:1,speed:2.4,strides:1.25,period:211,threshold:.1,gain:1.4,maxStress:.4,pause:14,
    path:[[111,205,19],[123,218,21],[154,233,23]]},
  {id:'party-porter',district:'homestead',variant:'kinPorter',kind:'party',dir:1,speed:2.4,strides:1.25,period:211,threshold:.3,gain:1.4,maxStress:.4,pause:14,lag:4,
    path:[[111,205,19],[123,218,21],[154,233,23]]},
  {id:'return-family',variant:'kinFamily',kind:'settlers',dir:1,speed:2.1,strides:1.1,period:127,threshold:.3,gain:1.6,maxStress:.4}
])
export const kinds=Object.freeze(Object.keys(rates))

export function migrant(entry,s,hour,stress,life,era){
  const spec=flows.find(q=>q.id===entry.p.id)
  if(!spec||!life||stress>=spec.maxStress)return
  const rate=rates[spec.kind](life,era)
  if(rate<=spec.threshold)return
  const path=spec.path??causeway,length=path.slice(1).reduce((n,q,i)=>n+Math.hypot(q[0]-path[i][0],q[1]-path[i][1]),0)
  const clock=s.seconds+skyHash(s.seed,entry.salt)*spec.period
  const slot=Math.floor(clock/spec.period),t=clock-slot*spec.period
  if(skyHash(s.seed^entry.salt,slot*5+2)>=Math.min(1,(rate-spec.threshold)*spec.gain))return
  if(spec.kind==='party')return party(spec,path,length,entry,s,t)
  const d=t*spec.speed
  if(d>=length)return
  const at=spec.dir>0?d:length-d,h=path[0][2],n=frameCount(spec.variant)
  return {...pointAt(path,at),animation:spec.variant,phase:stridePhase(d,h,n,spec.strides),
    activity:spec.kind==='exodus'?'depart':spec.kind==='settlers'?'arrive':'haul',left:spec.dir<0,
    destination:pointAt(path,spec.dir>0?length:0),opacity:mease(Math.min(d,length-d)/11)}
}

// A small party walks in from the lane, lingers at the end of the route, and
// walks back out the way it came. The porter follows a few seconds behind.
function party(spec,path,length,entry,s,t){
  t-=spec.lag??0
  const travel=length/spec.speed,total=2*travel+spec.pause
  if(t<0||t>=total)return
  const going=t<travel,waiting=t>=travel&&t<travel+spec.pause
  const d=going?spec.speed*t:waiting?length:length-spec.speed*(t-travel-spec.pause)
  const h=path[0][2],n=frameCount(spec.variant)
  const walked=going?d:waiting?length:2*length-d
  return {...pointAt(path,d),animation:spec.variant,phase:waiting?0:stridePhase(walked,h,n,spec.strides),
    activity:waiting?'visit':'explore',left:!going,destination:pointAt(path,going?length:0),
    opacity:mease(Math.min(t,total-t)/3)}
}
