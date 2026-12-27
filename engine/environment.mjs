import {yardDoe} from '../art/doe/visit.mjs'
import {coastalWeather} from '../study/weather.js'
import {rainfall} from './rainfall.mjs'
import {synoptic} from './weather.mjs'
import {toWorld,onSceneTimeline} from './timeline.mjs'
import {lightOffset} from './night.mjs'
import {memoryAt,airTemperature} from './memory.mjs'
import {ecologyAt} from './continuity.mjs'

// All four observations share one maritime air mass. Elevations are
// representative metres, not new terrain or changes to the camera.
// Fog is regional: sea fog reaches the open coast first and settles in
// the sheltered woodland hollow; the yard and broad view see less of it.
const habitats=[
  {height:38,exposure:.88,wet:.48,fog:.8},
  {height:38,exposure:1,wet:1,fog:1},
  {height:92,exposure:.63,wet:.88,fog:.75},
  {height:164,exposure:.33,wet:.38,fog:.9}
]
const boundClimate=x=>Math.min(1,Math.max(0,x))
function fadeClimate(x){
  const u=boundClimate(x)
  return u*u*(3-2*u)
}
function lifePulse(phase,centre,radius){
  const distance=Math.abs(phase-centre)
  return fadeClimate(1-Math.min(distance,1-distance)/radius)
}

// A fixed window of showers. Cache only the sampled weather, never camera
// visits. Before birth there is no accumulated litter or storm damage.
let weatherArchive
function traces(seed,t,aging=t){
  const block=Math.floor(t/240)
  if(weatherArchive?.seed!==seed || weatherArchive.block!==block){
    const events=[]
    for(let j=block-90;j<=block;j++){
      const when=j*240+99
      if(when<seed%997)continue
      const wet=rainfall(seed,when).rain
      const stress=wet*coastalWeather(when).gust(552)
      events.push({when,wet,stress})
    }
    weatherArchive={seed,block,events}
  }
  let soil=0,storm=0
  for(const {when,wet,stress} of weatherArchive.events){
    const age=t-when
    if(age<0)break
    const weight=fadeClimate(age/90)*fadeClimate(1-age/21600)
    soil+=weight*wet
    storm=Math.max(storm,weight*fadeClimate((stress-.76)/.44))
  }
  const days=Math.max(0,(aging-seed%997)/86400)
  return {soil:boundClimate(soil/22),storm,
    moss:1-Math.exp(-days/19),sapling:fadeClimate((days-3-seed%5)/31),
    decay:1-Math.exp(-days/34)}
}

// Derive the worn grass from actual crossings in the preceding 14 minutes.
// Only scan plans on a change of time block. Cache times, never mutable actors.
let trackCache
function recentCrossings(seed,t){
  const block=Math.floor(t/yardDoe.interval)
  if(trackCache?.seed!==seed || trackCache.block!==block){
    const times=[]
    for(let j=Math.max(0,block-4);j<=block;j++){
      const crossing=yardDoe.plan(seed,j).find(a=>a.kind==='walk' && a.to>=155)
      if(crossing && crossing.end>=seed%997)times.push(crossing.end)
    }
    trackCache={seed,block,times}
  }
  return boundClimate(trackCache.times.reduce((sum,when)=>{
    const age=t-when
    return sum+fadeClimate(age/9)*fadeClimate(1-age/840)*.57
  },0))
}

// Hour-dependent light of the air: shared by the simulation and by the visual
// lighting override (relightEnvironment), so both use one formula.
function lightTerms(hour,rain,damp,cover,soil){
  const sun=Math.cos(2*Math.PI*(hour-13)/24)
  return {mist:lifePulse(hour/24,.27,.135)*(.37+.53*soil+.1*damp),
    bright:boundClimate(.63+.34*sun-.55*rain-.24*cover)}
}
// Same environment seen at another hour: only light, mist and clearing change.
export function relightEnvironment(env,scene,hour){
  const {rain,damp}=scene,w=env.weather
  const was=lightTerms(env.hour,rain,damp,w.cover,env.history.soil)
  const now=lightTerms(hour,rain,damp,w.cover,env.history.soil)
  const shift=(m,wind)=>boundClimate(m+(now.mist-was.mist)*(1-.48*Math.min(1,wind))*(1-.5*rain))
  return {...env,hour,bright:now.bright,clearing:now.bright*damp*(1-rain),
    sites:env.sites.map(s=>({...s,mist:shift(s.mist,s.wind)})),
    valley:{...env.valley,mist:boundClimate(env.valley.mist+(now.mist-was.mist)*(1-.48*Math.min(1,env.sites[2].wind))*(1-.5*rain))}}
}

export function environmentAt(scene){
  const {seconds:t,seed,rain,damp}=scene
  const {phase,winter,seedheads}=scene.plants[0]
  const front=coastalWeather(t)
  const weather=synoptic(seed,t)
  const hour=(lightOffset(t)+24)%24
  const history=traces(seed,t,scene.environmentSeconds)
  // Temperature, memory and ecology are state of the calendar, not of motion.
  const tw=toWorld(t)
  const temp=airTemperature(seed,tw,rain)
  // Seasonal environmental memory (Assignment 6A); see engine/ENVIRONMENT.md.
  const memory=memoryAt(seed,tw)
  const {mist,bright}=lightTerms(hour,rain,damp,weather.cover,history.soil)
  const species=(offset)=>({
    bud:lifePulse(phase,.11+offset,.105),flower:lifePulse(phase,.23+offset,.09),
    leaf:lifePulse(phase,.38+offset,.45),fruit:lifePulse(phase,.56+offset,.14),
    gold:lifePulse(phase,.665+offset,.136),bare:winter})
  const oak=species(.035),thorn=species(-.033)
  // Calm spells soften the shared gusts; fronts and storms strengthen them.
  const gale=x=>Math.min(1.2,x*weather.wind)
  const sites=habitats.map(({height,exposure,wet,fog},i)=>{
    const temperature=temp-.0065*height
    const ice=fadeClimate((2-temperature)/3)
    const wind=gale(front.strength*exposure)
    return {temperature,exposure,wind,
      rain:rain*wet*(1-ice),snow:rain*wet*ice,
      // Frost now builds and thaws through memory rather than tracking
      // the current air temperature.
      frost:memory.sites[i].frost,
      mist:boundClimate(mist+.38*weather.fog*fog)*(1-.48*Math.min(1,wind))*(1-.5*rain),
      cover:weather.cover,visibility:boundClimate(1-.55*weather.fog*fog-.35*rain*wet)}
  })
  // Sample the same front inland, retaining the original coastal clock
  // and ecological history. Both pasture scales share this air mass.
  const lag=18
  const inland=rainfall(seed,Math.max(0,t-lag))
  const ahead=rainfall(seed,t+24-lag)
  const ice=fadeClimate((2-sites[2].temperature)/3)
  const air=synoptic(seed,Math.max(0,t-lag))
  // Valley mist pools in the river bottom on calm, humid spells.
  const valley={...sites[2],rain:inland.rain*(1-ice),snow:inland.rain*ice,
    damp:inland.damp,approach:ahead.rain*(1-inland.rain),
    wind:Math.min(1.2,coastalWeather(t-4).strength*.82*air.wind),
    mist:boundClimate(sites[2].mist+.2*air.fog*(1-inland.rain)),cover:air.cover,frost:memory.valley.frost,
    storm:air.storm,visibility:boundClimate(1-.5*air.fog-.3*inland.rain)}
  // Ecological continuity (Assignment 6B): tracks, trails, grazing, forage,
  // nesting, growth, decay and reclamation; see engine/ENVIRONMENT.md.
  // Season previews and save inspectors need no animal history. Capture values,
  // not the mutable scene, and compute the same ecology once on first use.
  const {environmentSeconds,architectureSeconds,roofWear,wallWear,gardenWear,laneWear}=scene
  const readEcology=onSceneTimeline(()=>ecologyAt(seed,tw,environmentSeconds,architectureSeconds,roofWear,wallWear,gardenWear,laneWear,t))
  let ecology
  return {valley,sites,oak,thorn,history,hour,bright,seedheads,weather,memory,
    get ecology(){return ecology??=readEcology()},
    set ecology(value){ecology=value},
    track:recentCrossings(seed,t),
    // The existing Homestead hollow now holds standing water after rain.
    runoff:Math.max(fadeClimate(damp*history.soil*2),memory.sites[2].standing),
    direction:front.direction,strength:front.strength,
    clearing:bright*damp*(1-rain),approach:rainfall(seed,t+24).rain*(1-rain)}
}

// The observer can favour a transient change without causing it.
export function environmentalInterest(scene,view){
  const e=scene.environment
  if(!e)return 0
  const local=e.sites[view]
  return Math.min(.19,local.snow*.15+local.mist*(view===3?.13:.06)+
    (view<2?.15*e.approach:.13*e.clearing)+
    (view===3?.09*e.oak.fruit:0)+.07*local.wind*e.bright)
}
