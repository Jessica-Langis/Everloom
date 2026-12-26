import {meadowAt as meadow} from './meadow.mjs'
import {red,rootEdge} from '../art/animals/visitors.mjs'
import {yardDoe} from '../art/doe/visit.mjs'
import {resident} from './resident.mjs'
import {rainfall} from './rainfall.mjs'
import {synopticAt} from './weather.mjs'
import {coastalWeather} from '../study/weather.js'

// Reconstruct a small number of visible traces from v1 world seconds.
// A seed's first second is the lower limit for every historical query.
const successionDay=86400
export function settleOver(u){
  const v=Math.min(1,Math.max(0,u))
  return v*v*(3-2*v)
}
export function groundNoise(seed,n){
  let v=seed^Math.imul(n+1,0x9e3779b1)
  v=Math.imul(v^(v>>>16),0x7feb352d)
  v=Math.imul(v^(v>>>15),0x846ca68b)
  return ((v^(v>>>16))>>>0)/4294967296
}

// The squirrel's paw position in the native Grove painting. Every burial
// disturbs this spot. Only a few daylight windows have viable conditions.
function burial(seed,a){
  // Same upper edge of the raised root as rootEdge() in art/animals/visitors.mjs.
  const paw=a.x+37*resident(seed,'oak','red',971).scale
  return {when:a.end,x:paw,y:rootEdge(paw)}
}
let mastHistory
export function oakRecruit(seed,t){
  // Use the same 28-day calendar as the parent oak.
  const offset=seed%7
  const {year}=meadow(seed,t)
  if(mastHistory?.seed!==seed || mastHistory.year!==year){
    const finds=[]
    for(const autumn of [year-1,year]){
      const spring=(28*(autumn+1)-offset)*successionDay
      // Select at most one real, undisturbed burial in each mast season.
      search:for(let day=14;day<20;day++){
        // World noon (hour 12) of that day: 3,600 s into a 21,600 s world day, which starts at 08:00.
        const noon=spring+(day-28)*successionDay+3600
        const block=Math.floor(noon/red.interval)
        for(let i=block-8;i<block+8;i++){
          if((i+1)*red.interval<seed%997)continue
          const a=red.plan(seed,i).find(a=>a.bury && a.start>=seed%997)
          if(!a)continue
          finds.push({...burial(seed,a),spring})
          break search
        }
      }
    }
    mastHistory={seed,year,finds}
  }
  return mastHistory.finds.filter(a=>a.when<=t && t<a.spring+20*successionDay).map(a=>{
    const d=(t-a.spring)/successionDay
    return {...a,cover:settleOver((t-a.when)/60)*(1-settleOver((d-1)/5)),
      sprout:settleOver((d-1)/6)*(1-settleOver((d-15)/5))}
  })
}

let recentDig
export function disturbedSoil(seed,t){
  const block=Math.floor(t/red.interval)
  if(recentDig?.seed!==seed || recentDig.block!==block){
    const marks=[]
    for(let i=Math.max(0,block-6);i<=block;i++){
      const a=red.plan(seed,i).find(a=>a.bury && a.start>=seed%997)
      if(a)marks.push(burial(seed,a))
    }
    recentDig={seed,block,marks}
  }
  return recentDig.marks.filter(a=>a.when<=t && t-a.when<720).map(a=>({
    ...a,weight:settleOver((t-a.when)/1.2)*settleOver(1-(t-a.when)/720)
  }))
}

// Sample a crossing every two hours. Repeated traffic keeps the lane
// open for days. Short-lived hoof pressure remains in environment.track.
function laneWear(seed,t){
  const slot=Math.floor(t/7200)
  let wear=0
  for(let i=slot-48;i<=slot;i++){
    const block=Math.floor(i*7200/yardDoe.interval)
    if((block+1)*yardDoe.interval<seed%997)continue
    const a=yardDoe.plan(seed,block).find(a=>a.kind==='walk' && a.to>=155)
    if(!a || a.start<seed%997 || a.end>t)continue
    const age=(t-a.end)/successionDay
    wear+=settleOver(age*16)*settleOver(1-age/4)
  }
  return 1-Math.exp(-wear/12)
}

export function successionAt(seed,t,view){
  const birth=seed%997
  const days=Math.max(0,t-birth)/successionDay
  const grove=view===3
  const deposits=[]
  let moisture=0
  // Two samples per day, each at a real shower opportunity. Humidity
  // controls decomposition. Fallen wood outlasts adjoining leaf litter.
  const slot=Math.floor(t/43200)
  for(let i=slot-24;i<=slot;i++){
    const when=i*43200+240*Math.floor(178*groundNoise(seed,i))+99
    if(when<birth || when>=t)continue
    const age=(t-when)/successionDay
    const rain=rainfall(seed,when,synopticAt).rain
    const force=coastalWeather(when).gust(552)*rain
    const {phase}=meadow(seed,when)
    const fall=settleOver(1-Math.abs(phase-.707)/.132)
    const mast=settleOver(1-Math.abs(phase-.595)/.14)
    const landed=settleOver(age*12)
    const rot=settleOver(age/(8-2*rain))
    const wood=landed*settleOver((force-.51)/.56)*settleOver((12-age)/6)
    moisture+=rain*landed*settleOver(1-age/5)
    const litter=landed*(1-rot)*(.11+.87*fall+.18*force)
    const nuts=mast*landed*settleOver(1-age/5)
    if(wood+litter+nuts>.001)deposits.push({id:i,litter,wood,nuts,rot})
  }
  const wet=1-Math.exp(-moisture*.55)
  const maturity=settleOver(days/35)
  const weathering=days-(168+seed%72)/24
  return {deposits,wet,
    moss:(1-Math.exp(-days/16))*(.68+.32*wet),
    fern:settleOver((days-.8)/14)*(.64+.36*wet),
    fungi:settleOver((days-3)/12)*(.28+.72*wet),
    ivy:grove?0:settleOver((days-(24+seed%24)/24)/36),
    tiles:grove?0:settleOver(weathering/42),
    wear:grove?0:laneWear(seed,t),
    recruits:grove?oakRecruit(seed,t):[],
    saplings:maturity*(.68+.32*wet)}
}
