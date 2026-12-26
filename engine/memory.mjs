import {meadowAt} from './meadow.mjs'
import {shower} from './rainfall.mjs'
import {synopticAt} from './weather.mjs'
import {visibleNightAt,lightOffsetAt} from './night.mjs'
import {sunElevationAt} from './phenomena.mjs'

// Environmental memory (Assignment 6A). Seasonal consequences of the shared
// weather: soil moisture, standing water, frost, snowpack, leaf litter, storm
// debris and water levels. Everything is reconstructed from the seed and v1
// world seconds by bounded forward passes over recent weather, so a world
// shows the right state immediately after any absence, with no save fields,
// event ledger or catch-up loop. Durable milestones (ivy, roof, tiles, the
// Homestead growth layers) stay age-only functions in world.mjs and
// succession.mjs, independent of these weather rules.
//
// Two passes share cached per-window inputs:
//   fast: 240 s steps (one shower window) over 3 days  - moisture, puddles, frost
//   slow: 1 h steps over 28 days                       - snow, litter, debris, water
// A pass starts from a dry, bare state at its lookback edge or at the
// world's birth, whichever is later. Memories decay well within each span.
export const memoryWindow=240
const memoryHour=3600
const memoryFastSpan=1080
const memorySlowSpan=672
const memoryTau=2*Math.PI
const memoryClamp=x=>x<0?0:x>1?1:x
const memoryEase=x=>{const u=memoryClamp(x);return u*u*(3-2*u)}

// Regional characteristics, keyed by stable habitat ids. Indices 0-3 match
// environment.sites; valley serves Forgotten Kingdom and the Tournament;
// highlands are the unseen snowfields feeding the valley river.
// height m · exposure to wind · catch of precipitation · shade from canopy ·
// drain (soil permeability) · hollow (puddle-holding ground) · canopy (leaf
// supply) · hold (litter retention) · trees (branch supply) · soak (ground
// share of rain where canopy drip exceeds the visible fall; defaults to wet)
export const memoryHabitats=[
  {id:'tapestry',height:38,exposure:.88,wet:.48,shade:.1,drain:.55,hollow:.5,canopy:.3,hold:.4,trees:.3},
  {id:'coast',height:38,exposure:1,wet:1,shade:0,drain:.75,hollow:.35,canopy:.15,hold:.2,trees:.2},
  {id:'homestead',height:92,exposure:.63,wet:.88,shade:.2,drain:.4,hollow:1,canopy:.5,hold:.65,trees:.5},
  {id:'grove',height:164,exposure:.33,wet:.38,soak:.75,shade:.75,drain:.3,hollow:.45,canopy:1,hold:1,trees:1},
  {id:'valley',height:92,exposure:.7,wet:.9,shade:.15,drain:.45,hollow:.6,canopy:.4,hold:.5,trees:.45},
  {id:'highlands',height:620,exposure:.95,wet:1.1,shade:0,drain:.5,hollow:.2,canopy:0,hold:0,trees:0}
]

// The single source of the shared air temperature (also used by
// environmentAt): season, the 24-hour world clock, rain and slow drift.
export function airTemperature(seed,t,rain=0){
  const {phase}=meadowAt(seed,t)
  const hour=(lightOffsetAt(t)+24)%24
  const sun=Math.cos(memoryTau*(hour-13)/24)
  return 10+11*Math.cos(memoryTau*(phase-.375))+3*sun-3*rain+1.8*Math.sin(t/13703)
}

// Mean precipitation intensity over one window, from the existing shower
// envelope (15 s rise, 20 s fade): strength × (duration − 17.5) / 240.
const memoryInputs=new Map()
let memorySeed
function windowInput(seed,i){
  if(memorySeed!==seed){memoryInputs.clear();memoryHours.clear();memorySeed=seed}
  let v=memoryInputs.get(i)
  if(v)return v
  const s=shower(seed,i,synopticAt)
  const mid=i*memoryWindow+memoryWindow/2
  const air=synopticAt(seed,mid)
  const precip=s.strength*Math.max(0,s.duration-17.5)/memoryWindow
  const light=sunElevationAt(mid)
  v={precip,temp:airTemperature(seed,mid,precip),cover:air.cover,wind:air.wind*.5,
    storm:air.storm,phase:air.phase,night:visibleNightAt(mid),sun:light*(1-.7*air.cover)}
  memoryInputs.set(i,v)
  return v
}
// Bounded cache: drop windows that left both lookbacks.
function pruneInputs(i){
  const h=Math.floor(i/15)
  if(memoryHours.size>memorySlowSpan+64)
    for(const key of memoryHours.keys())if(key<h-memorySlowSpan-2||key>h+2)memoryHours.delete(key)
  if(memoryInputs.size<=memorySlowSpan*15+memoryFastSpan+64)return
  const oldest=i-memorySlowSpan*15-32
  for(const key of memoryInputs.keys())if(key<oldest||key>i+32)memoryInputs.delete(key)
}
const memoryHours=new Map()
function hourInput(seed,h){
  if(memorySeed!==seed){memoryInputs.clear();memoryHours.clear();memorySeed=seed}
  const cached=memoryHours.get(h)
  if(cached)return cached
  let precip=0,temp=0,cover=0,wind=0,storm=0,sun=0
  for(let k=0;k<15;k++){
    const v=windowInput(seed,h*15+k)
    precip+=v.precip;temp+=v.temp;cover+=v.cover;wind+=v.wind;storm=Math.max(storm,v.storm);sun+=v.sun
  }
  const v=windowInput(seed,h*15+7)
  const hour={precip:precip/15,temp:temp/15,cover:cover/15,wind:wind/15,storm,sun:sun/15,phase:v.phase}
  memoryHours.set(h,hour)
  return hour
}

// Per-habitat columns of the hourly record. Units as in the slow pass:
// soil 0-1, snow cm, rain and snowfall (fall, cm) per hour, melt cm,
// temp degC at the habitat height, sun 0-1, litter and debris 0-1, and
// this hour's leaf drop, branch fall and litter rot (fractions).
export const memoryRecordFields=['soil','snow','rain','fall','melt','temp','sun','litter','debris','drop','branch','rot']
const iceAt=temp=>memoryEase((1.5-temp)/2.5)
const leafFall=phase=>.06+memoryEase(1-Math.abs(phase-.68)/.13)
// Seasonal baseline for water levels: high after winter, low late summer.
const waterSeason=phase=>.28*Math.cos(memoryTau*(phase-.08))

// Hourly pass: snowpack (cm of snow), litter, debris, coarse soil water and
// catchment stores. Returns per-hour melt for the fast pass.
function slowPass(seed,hour,birth){
  const start=Math.max(hour-memorySlowSpan,Math.floor(birth/memoryHour))
  const sites=memoryHabitats.map(()=>({snow:0,litter:0,debris:0,soil:.35,melt:0,meltRate:0,runoff:0}))
  // Stores start at their typical levels at the lookback edge or at birth.
  const water={brook:.08,pool:.58,river:.415,valley:.88,spring:.556}
  const brookLag=new Float64Array(4),uplandLag=new Float64Array(5)
  const melts=new Map()
  // Hourly record of the pass for ecological continuity (Assignment 6B).
  // Read-only output: recording never changes the values above or below.
  const record={start,end:hour,data:new Float32Array((hour-start+1)*memoryHabitats.length*memoryRecordFields.length),
    phase:new Float32Array(hour-start+1),wind:new Float32Array(hour-start+1),storm:new Float32Array(hour-start+1)}
  let states=[]
  for(let h=start;h<=hour;h++){
    const v=hourInput(seed,h)
    const row=(h-start)*memoryHabitats.length*memoryRecordFields.length
    record.phase[h-start]=v.phase;record.wind[h-start]=v.wind;record.storm[h-start]=v.storm
    memoryHabitats.forEach((p,j)=>{
      const s=sites[j]
      const temp=v.temp-.0065*p.height
      const ice=iceAt(temp)
      const sunlit=v.sun*(1-p.shade)
      // Wind scours exposed snow; the Grove canopy intercepts some.
      const fall=v.precip*p.wet*ice*5*(1-.35*p.exposure*v.wind)*(1-.35*p.shade)
      let melt=s.snow>0?Math.max(0,.45*(temp-.5)+1.2*sunlit*(temp>-3?1:0)+
        1.5*v.precip*(1-ice)*(temp>0?1:0)):0
      melt=Math.min(s.snow+fall,melt)
      s.snow=Math.max(0,s.snow+fall-melt)
      s.melt=melt
      s.meltRate=memoryClamp(melt/.55)
      const liquid=v.precip*p.wet*(1-ice)*1.6+melt*.43
      s.soil=memoryClamp(s.soil+liquid*(1-s.soil)*.6-
        (.012+.03*sunlit+.015*v.wind*p.exposure+.0015*Math.max(0,temp))*(1-.5*p.shade)*s.soil)
      s.runoff=liquid*(.15+.85*s.soil**3)
      // Leaves fall with the season and every gust; decay needs warmth and
      // moisture; snow cover pauses both decay and wind redistribution.
      const cover=1-Math.exp(-s.snow/4)
      const drop=p.canopy*leafFall(v.phase)*.022*(1+1.6*v.wind*p.exposure+3*v.storm)
      const rot=.006*(.25+s.soil)*(.15+Math.max(0,temp)/14)*(1-.8*cover)
      const blown=.012*v.wind*p.exposure*(1-p.hold)*(1-cover)
      const added=drop*(1-s.litter)
      s.litter=memoryClamp(s.litter+added-(rot+blown)*s.litter)
      // Branches come down in storms and weather away over about a week.
      const fallen=p.trees*v.storm**2*v.wind*.22*(1-s.debris)
      s.debris=memoryClamp(s.debris+fallen-.0042*(1+s.soil)*s.debris)
      const r=row+j*memoryRecordFields.length
      // soil snow rain fall melt temp sun litter debris drop branch rot
      record.data.set([s.soil,s.snow,v.precip*p.wet*(1-ice),fall,melt,temp,sunlit,s.litter,s.debris,
        added,fallen,rot],r)
    })
    // Connected waterways. Grove brook feeds the coast river three hours
    // later; highland snowmelt reaches the valley river after four.
    const [, coast,yard,grove,valley,uplands]=sites
    brookLag.copyWithin(1,0);brookLag[0]=water.brook
    uplandLag.copyWithin(1,0);uplandLag[0]=uplands.runoff+uplands.melt*.43
    water.brook+=grove.runoff*1.4-water.brook/6
    water.pool+=yard.runoff*.6+grove.runoff*.2-water.pool/22
    water.river+=coast.runoff*.5+brookLag[3]*.08-water.river/14
    water.valley+=valley.runoff*.6+uplandLag[4]*.9-water.valley/12
    water.spring+=grove.soil*.02+grove.melt*.036-water.spring/48
    melts.set(h,sites.map(s=>s.melt))
    if(h>=hour-1)states.push({sites:sites.map(s=>({...s})),water:{...water},phase:v.phase})
  }
  if(states.length<2)states.unshift(states[0])
  return {before:states[0],after:states.at(-1),melts,record}
}

// Window pass: soil moisture, standing water, frozen puddles, frost and a
// recovery measure, using hourly snowmelt from the slow pass.
function fastPass(seed,window,birth,melts){
  const start=Math.max(window-memoryFastSpan,Math.floor(birth/memoryWindow))
  const sites=memoryHabitats.map(()=>({moisture:.35,standing:0,frozen:0,frost:0,peak:0,peakAge:0,recovery:1}))
  const out=[]
  const h=1/15
  for(let i=start;i<=window;i++){
    const v=windowInput(seed,i)
    const hourMelt=melts.get(Math.floor(i/15))
    memoryHabitats.forEach((p,j)=>{
      const s=sites[j]
      const temp=v.temp-.0065*p.height
      const ice=iceAt(temp)
      // Clear nights chill the ground; sun warms it outside the woodland.
      const ground=temp-3.5*v.night*(1-.6*v.cover)*(1-.5*p.shade)+2.5*v.sun*(1-p.shade)
      const frozenGround=memoryEase(-ground/2)
      const liquid=v.precip*(p.soak??p.wet)*(1-ice)+(hourMelt?.[j]??0)*.144
      const soak=liquid*.16*(1-s.moisture)*(1-.7*frozenGround)
      // Puddles need ground near saturation, or frozen ground, to form.
      const saturated=memoryEase((s.moisture-.55)/.4)
      const excess=liquid*(.02+.98*saturated**2+.5*frozenGround)
      const evaporation=(.035+.1*v.sun*(1-p.shade)+.06*v.wind*p.exposure+
        .004*Math.max(0,temp))*(1-.4*v.cover)*(1-.6*frozenGround)
      s.moisture=memoryClamp(s.moisture+soak-h*(.04*p.drain*s.moisture**2+evaporation*s.moisture))
      s.standing=memoryClamp(s.standing+excess*p.hollow*.5-
        h*(.6*p.drain*(1-s.moisture)*(1-frozenGround)+1.6*evaporation)*s.standing-
        h*.15*s.standing)
      s.frozen=memoryClamp(s.frozen+h*2*(frozenGround-s.frozen))
      // Frost forms on cold, humid, still ground, less under canopy, and
      // melts with warmth and sunshine. Snow cover hides it.
      const forming=h*1.6*memoryEase(-ground/3)*(.3+.7*Math.min(1,s.moisture+.2))*
        (1-.5*Math.min(1,v.wind*p.exposure))*(1-.65*p.shade)*(1-s.frost)
      const thawing=h*(.9*Math.max(0,ground)+2.5*v.sun*(1-p.shade))*s.frost
      s.frost=memoryClamp(s.frost+forming-thawing-h*.6*(v.precip>.05&&temp>0?1:0)*s.frost)
      // Recovery: how far the site has come back from its last disturbance
      // peak in the preceding twelve hours (1 = undisturbed or recovered).
      const disturbance=Math.max(memoryEase((s.moisture-.7)/.3),s.standing)
      s.peakAge++
      if(disturbance>=s.peak||s.peakAge>180){s.peak=disturbance;s.peakAge=0}
      s.recovery=s.peak>.02?memoryClamp(1-disturbance/s.peak):1
    })
    if(i>=window-1)out.push(sites.map(s=>({...s})))
  }
  if(out.length<2)out.unshift(out[0])
  return out
}

// Cache sizes, for tests and diagnostics: both stay bounded however long the world runs.
export function memoryFootprint(){return {windows:memoryInputs.size,hours:memoryHours.size}}

function blendNumbers(a,b,u){
  const r={}
  for(const key in a)r[key]=typeof a[key]==='number'?a[key]+(b[key]-a[key])*u:b[key]
  return r
}

let memoryCache
// Environmental memory at world second t, interpolated between the window
// and hour boundaries so values change continuously.
export function memoryAt(seed,t){
  if(!Number.isSafeInteger(seed)||seed<0)seed=0
  const birth=seed%997
  if(!Number.isFinite(t)||t<birth)t=birth
  const window=Math.floor(t/memoryWindow),hour=Math.floor(t/memoryHour)
  if(memoryCache?.seed!==seed||memoryCache.window!==window){
    pruneInputs(window)
    const slow=memoryCache?.seed===seed&&memoryCache.hour===hour?memoryCache.slow:slowPass(seed,hour,birth)
    // States at the start of this window and of the next one.
    const fast=fastPass(seed,window,birth,slow.melts)
    memoryCache={seed,window,hour,slow,fast}
  }
  const {slow,fast}=memoryCache
  const uw=(t-window*memoryWindow)/memoryWindow,uh=(t-hour*memoryHour)/memoryHour
  const sites=memoryHabitats.map((p,j)=>{
    const f=blendNumbers(fast[0][j],fast[1][j],uw)
    const s=blendNumbers(slow.before.sites[j],slow.after.sites[j],uh)
    return {
      id:p.id,
      moisture:f.moisture,
      saturation:memoryEase((f.moisture-.62)/.33),
      standing:f.standing,
      ice:f.standing*f.frozen,
      frost:f.frost*Math.exp(-s.snow/3),
      snow:s.snow,
      snowCover:1-Math.exp(-s.snow/4),
      melt:s.meltRate,
      litter:s.litter,
      debris:s.debris,
      recovery:f.recovery
    }
  })
  const w=blendNumbers(slow.before.water,slow.after.water,uh)
  const phase=slow.before.phase+(slow.after.phase-slow.before.phase)*uh
  const base=waterSeason(phase)
  // Level deviation, -1 low to +1 top of the believable range; soft-limited.
  const level=(store,mean,gain)=>Math.tanh(base+gain*(store-mean))
  const water={
    // Centres are long-run medians of each store; gains put the 95th
    // percentile near +0.9 (surveyed across seeds 1, 7, 42 and 99).
    brook:level(w.brook,.08,3.3),pool:level(w.pool,.58,1.15),river:level(w.river,.415,1.4),
    valley:level(w.valley,.88,.3),spring:level(w.spring,.556,3.6)
  }
  return {sites:sites.slice(0,4),valley:sites[4],highlands:sites[5],water}
}

// The hourly record behind memoryAt(seed,t), for consumers that need recent
// history rather than the present state (engine/continuity.mjs). Entries
// run from the lookback edge (or birth) through the current world hour.
// Shared and cached: callers must not modify it.
export function memoryRecord(seed,t){
  memoryAt(seed,t)
  return memoryCache.slow.record
}

// Which memory a destination reads. Nested views of one place share state.
const viewWaters={tapestry:'river',overview:'river',coast:'river',homestead:'pool',grove:'brook',
  east:'valley',kingdom:'valley',tournament:'valley',ancientSpring:'spring',sunkenSanctuary:'river',
  oceanShoreline:'river',springShoreline:'spring'}
export function memoryFor(memory,view){
  if(!memory||!view)return null
  const site=view.territory==='kingdom'&&view.level>1?memory.valley:memory.sites[view.climate??['tapestry','coast','homestead','grove'].indexOf(view.id)]
  return site?{site,water:memory.water[viewWaters[view.id]]??0}:null
}
