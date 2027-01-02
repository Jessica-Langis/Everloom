import {structuralHistory,validStructures,restoreBuildings,adoptStructures} from './structures.mjs'
import {historicalEvents,communityEvents} from './events.mjs'
import {catchUp,restoreSettlements,createSettlements,stepSettlements,validSettlements,adoptHistory,reconcile,completeHistory,recordLosses,settlementEras,settlementLife} from './settlements.mjs'
import {nightSky} from './night.mjs'
import {environmentAt} from './environment.mjs'
import {seasonFor} from './meadow.mjs'
import {wildlife} from './ecology.mjs'
import {skyEvents} from './phenomena.mjs'
import {speeds,defaultSpeed,setTimeline,resetTimeline,dayLength,hourLength} from './timeline.mjs'
// World time is independent of rendering, frame rate and camera selection.
const HOUR = 3600000
const LIMIT = 100000000000000
const validTime = value => Number.isSafeInteger(value) && value >= 0 && value <= LIMIT

// One authoritative speed (world seconds per real second) drives every clock.
// Four clocks keep their own offsets, so no saved phase ever jumps:
//   calendar      daylight, seasons and weather (legacy world seconds)
//   environment   ecological recovery
//   architecture  structural ageing, repairs and construction
//   civilization  settlement history and generations
// Calendar and environment also run while the application is closed.
// Architecture and civilization only run while it is open: an interval longer
// than ACTIVE_GAP is treated as time away and never replayed as history.
export const worldSpeeds=speeds
export const ACTIVE_GAP=300000
const CLOCK_JITTER=2000
const domains=['calendar','environment','architecture','civilization']
const rateOf=speed=>speed/defaultSpeed
export const WORLD_VERSION=3
// The marks tie physical time to the calendar and keep the past's own speed.
const markOf=(world,speed)=>[world.age,world.clocks.calendar.elapsed,rateOf(speed)]
// Legacy light cycles were 14,400 s of 24 "hours"; a world day is now 21,600 s.
// Shift the new cycle so the hour of day does not jump when a save is migrated.
function lightShift(seed,ms){
  const w=ms/1000+seed%997
  return ((((w%14400)/600)*hourLength-(w%dayLength))%dayLength+dayLength)%dayLength
}
// The lunar cycle is now 28 world days. This offset (days) keeps the moon's phase
// exactly where the saved world had it at the moment of migration.
function lunarShift(seed,ms){
  const w=ms/1000+seed%997
  return (((w/86400-w/dayLength)%28)+28)%28
}
function migrate(data,fresh=false){
  const calendar={elapsed:data.age,shift:fresh?0:lightShift(data.seed,data.age),lunar:fresh?0:lunarShift(data.seed,data.age),marks:[[data.age,data.age,1]]}
  const clocks={calendar,...Object.fromEntries(domains.slice(1).map(key=>[key,{elapsed:data.age}]))}
  return withHistory({...data,version:WORLD_VERSION,speed:defaultSpeed,clocks,structures:structuralHistory(data.seed,Math.floor(data.age/HOUR),undefined,fresh)},fresh)
}
// A version 2 save had three clocks with their own rates. Their elapsed values
// are kept; the calendar starts where the old real-time clock stood, so seasons,
// weather and the lunar phase are unchanged. History that was owed but never
// simulated is not replayed: those clocks go back to what had been resolved.
function toV3(data){
  const c=structuredClone(data.clocks),h=c.civilization.history
  if(h?.pending?.length){
    const owedCiv=h.pending.reduce((a,p)=>a+p[0],0),owedArch=h.pending.reduce((a,p)=>a+p[1],0)
    c.civilization.elapsed=Math.max(0,c.civilization.elapsed-owedCiv)
    c.architecture.elapsed=Math.max(0,c.architecture.elapsed-owedArch)
    h.pending=[]
  }
  for(const k of Object.keys(c))delete c[k].rate
  c.calendar={elapsed:data.age,shift:lightShift(data.seed,data.age),lunar:lunarShift(data.seed,data.age),marks:[[data.age,data.age,1]]}
  return {...data,version:WORLD_VERSION,speed:defaultSpeed,clocks:{calendar:c.calendar,environment:c.environment,architecture:c.architecture,civilization:c.civilization}}
}
// Settlement history lives with the civilization clock, so a world saved by
// 9A (which has no history) starts one at its current civilization time.
function withHistory(world,fresh=false){
  const c=world.clocks.civilization
  if(c.history){
    // 9B-9D saves had no pending queue. Their structures were already current.
    const done=completeHistory(c.history)
    if(c.history.pending){
      if(JSON.stringify(done)===JSON.stringify(c.history))return world
      return {...world,clocks:{...world.clocks,civilization:{...c,history:done}}}
    }
    const owed=c.elapsed-c.history.cursor
    return {...world,clocks:{...world.clocks,civilization:{...c,history:{...done,pending:owed>0?[[owed,0]]:[]}}}}
  }
  return {...world,clocks:{...world.clocks,civilization:{...c,history:createSettlements(world.seed,c.elapsed,!fresh)}}}
}
// Change the world speed. The clocks are first brought to `now`, then the
// calendar gets a new mark, so nothing already shown moves.
export function setSpeed(world,now,speed){
  if(!speeds.includes(speed))throw RangeError('Invalid world speed')
  const next=progress(world,now)
  if(next.speed===speed)return next
  const calendar={...next.clocks.calendar,marks:[...next.clocks.calendar.marks,markOf(next,speed)].slice(-12)}
  return {...next,speed,clocks:{...next.clocks,calendar}}
}

export function createWorld(now, seed) {
  if (!validTime(now) || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw new RangeError('Invalid initial clock or seed')
  return migrate({seed,age:0,through:now},true)
}

// Move to `now` treating the whole interval as time the application was open.
// Tools, previews and tests use this; the application uses `progress`.
export function advance(world, now, trace) {
  if (!validTime(now)) throw new RangeError('Invalid clock')
  if (now <= world.through) return world
  return advanceBy(world, now, trace, catchUp, true)
}

// The application's clock. A gap longer than ACTIVE_GAP is time away: the
// calendar and environment follow it, civilization and architecture do not.
export function progress(world, now, trace) {
  if (!validTime(now)) throw new RangeError('Invalid clock')
  // The device clock moved back. Take the new time as the present, so the world
  // carries on from where it is instead of standing still until the clock
  // catches up. Nothing is rewound or replayed. Tiny jitter is simply ignored.
  if (world.through - now > CLOCK_JITTER) return {...world, through: Math.max(now, world.age)}
  if (now <= world.through) return world
  return advanceBy(world, now, trace, catchUp, now-world.through<=ACTIVE_GAP)
}

// Settlement history still owed after a long absence. Until it is resolved the
// structures lag the era, so the first picture must wait for it.
export function owed(world) {
  return Boolean(world.clocks?.civilization.history?.pending?.length)
}
// Resolve up to `steps` more owed settlement steps without moving the clock.
// Calling it until `owed` is false gives exactly the state that watching the
// whole absence in small steps would, never a different or summarized one.
export function settle(world, steps = catchUp) {
  if (!owed(world)) return world
  return advanceBy(world, world.through, undefined, steps, true)
}

function advanceBy(world, now, trace, allowance, active) {
  world=withHistory(world.clocks?world.version===WORLD_VERSION?world:toV3(world):migrate(world))
  const dt=now-world.through
  const clocks={...world.clocks}
  const k=rateOf(world.speed)
  for(const key of domains){
    if(active||key==='calendar'||key==='environment')clocks[key]={...clocks[key],elapsed:clocks[key].elapsed+dt*k}
  }
  const {seed}=world
  // Settlement history is resolved in order, a bounded amount per call. What is
  // still owed is kept as segments of [civilization ms, architecture ms], so a
  // long absence is replayed over later frames with nothing skipped or reset.
  // Structures advance only as far as the settlement history has been resolved.
  const rc=active?k:0,ra=active?k:0
  let state=world.clocks.civilization.history,structures=world.structures
  const queue=state.pending.map(p=>[...p]),add=[dt*rc,dt*ra]
  if(add[0]||add[1]){
    const end=queue.at(-1)
    if(end&&end[0]*add[1]===end[1]*add[0]){end[0]+=add[0];end[1]+=add[1]}
    else queue.push(add)
    if(queue.length>64){queue[1]=[queue[0][0]+queue[1][0],queue[0][1]+queue[1][1]];queue.shift()}
  }
  let resolved=clocks.architecture.elapsed-queue.reduce((a,p)=>a+p[1],0),budget=trace?Infinity:allowance
  while(queue.length&&budget>0){
    const [civ,arch]=queue[0],ratio=arch/civ
    if(!civ){resolved+=arch;queue.shift();continue}
    const r=stepSettlements(seed,state,state.cursor+civ,budget)
    budget-=r.steps
    const used=r.state.cursor-state.cursor
    for(const entry of r.log){
      const hour=Math.max(structures.hour,Math.floor((resolved+(entry.at-state.cursor)*ratio+.5)/HOUR))
      structures=structuralHistory(seed,hour,structures)
      structures=reconcile({seed,structures},entry).structures
      recordLosses(r.state,entry.id,structures,entry.at)
    }
    if(trace)trace.push(...r.log)
    resolved+=used*ratio
    state=r.state
    if(used>=civ)queue.shift()
    else{queue[0]=[civ-used,arch-used*ratio];break}
  }
  if(!queue.length)resolved=clocks.architecture.elapsed
  const hour=Math.max(structures.hour,Math.floor((resolved+.5)/HOUR))
  if(hour!==structures.hour)structures=structuralHistory(seed,hour,structures)
  clocks.civilization={...clocks.civilization,history:{...state,pending:queue}}
  return {...world,age:world.age+dt,through:now,clocks,structures}
}

// Restore at the current checkpoint. Resolve already-earned history before
// superseding its deadlines, keeping every clock on the same instant.
export function restoreProsperity(world){
  while(owed(world))world=settle(world)
  const {clocks,seed}=world
  const history=restoreSettlements(seed,clocks.civilization.history)
  return {...world,structures:restoreBuildings(world),
    clocks:{...clocks,civilization:{...clocks.civilization,history}}}
}

// Camera-independent snapshot. Legacy study fixtures can still supply age only.
export function observe(world,localHour) {
  const {seed,age} = world
  // Daylight, seasons and weather read the calendar; motion reads `seconds`.
  const calendar=world.clocks?.calendar
  if(calendar){
    const off=seed%997
    setTimeline({marks:calendar.marks.map(([a,c,k])=>[a/1000+off,c/1000+off,k]),shift:calendar.shift,lunar:calendar.lunar??0})
  }else resetTimeline()
  const seconds=age / 1000 + seed % 997
  const environmentSeconds=(world.clocks?.environment.elapsed??age)/1000+seed%997
  const architectureSeconds=(world.clocks?.architecture.elapsed??age)/1000+seed%997
  const cottage=world.structures?.buildings['fold.cottage'].components
  const garden=world.structures?.buildings['fold.garden'].components
  const lane=world.structures?.buildings['fold.lane'].components
  // Live device time is a display constraint only. Headless calendar
  // projections can supply an hour without reading or saving a wall clock.
  const scene={environmentSeconds,architectureSeconds,localHour,
    gardenWear:garden?Math.min(1,(1-garden.wall.condition)*3):1,
    laneWear:lane?Math.min(1,(1-lane.verge.condition)*3):1,
    roofWear:cottage?Math.min(1,(1-cottage.roof.condition)/.6):1,
    wallWear:cottage?Math.min(1,(1-cottage.masonry.condition)/.2):1,
    seed,seconds,
    ...wildlife(seed,seconds),
    growth: cottage?cottage.masonry.condition<=.8:age >= (24 + seed % 24) * HOUR,
    roof: cottage?cottage.roof.condition<=.4:age >= (168 + seed % 72) * HOUR
  }
  Object.assign(scene,seasonFor(scene,seed,seconds))
  scene.buildings=world.structures?.buildings
  scene.structureHour=world.structures?.hour
  // Read-only age for the household portraits. Never written to a save.
  scene.settlementDay=Math.floor((world.clocks?.civilization.elapsed??age)/864e5)
  scene.settlements=world.clocks?.civilization.history?.units
  scene.eras=settlementEras(world.clocks?.civilization.history)
  scene.life=settlementLife(world.clocks?.civilization.history,world.clocks?.civilization.elapsed)
  scene.events=[...historicalEvents(world.clocks?.civilization.history,world.speed??4),...communityEvents(scene)].sort((a,b)=>a.tier-b.tier)
  scene.environment=environmentAt(scene)
  scene.sky=nightSky(scene)
  // Assignment 5 optional sky envelopes, from the weather actually present.
  Object.assign(scene.sky,skyEvents(scene))
  return scene
}

// A save written before content was added or removed still opens.
function fitted(data){
  const civ=data.clocks?.civilization
  if(!civ)return data
  const retired=structuredClone(data.retired??{})
  const structures=adoptStructures(data.structures,data.seed,retired)
  const history=civ.history&&adoptHistory(civ.history,data.seed,retired)
  if(structures===data.structures&&history===civ.history)return data
  const next={...data,structures,clocks:{...data.clocks,civilization:history?{...civ,history}:civ}}
  for(const key of Object.keys(retired))if(!Object.keys(retired[key]).length)delete retired[key]
  if(Object.keys(retired).length)next.retired=retired
  else delete next.retired
  return next
}

export function recover(primary, backup) {
  if (primary === null && backup === null) return {status:'empty'}
  for (const [status, raw] of [['current',primary],['recovered',backup]]) {
    if (typeof raw !== 'string') continue
    let data
    try { data = JSON.parse(raw) } catch { continue }
    if (Number.isInteger(data?.version) && (data.version > WORLD_VERSION || data.structures?.version>1))
      return {status:'newer'}
    if (![1,2,WORLD_VERSION].includes(data?.version) || !validTime(data.age) || !validTime(data.through)
        || data.age > data.through) continue
    try {
      if(!Number.isInteger(data.seed)||data.seed<0||data.seed>0xffffffff)continue
      if(data.version===1)return {status,world:migrate(data)}
      data=fitted(data)
      const old=data.version===2
      const legacyRates=[0,.25,1,5,30]
      if(!domains.slice(old?1:0).every(key=>{
        const c=data.clocks?.[key]
        return Number.isFinite(c?.elapsed)&&c.elapsed>=0&&c.elapsed<=30*data.age&&(!old||legacyRates.includes(c.rate))
      })||(data.clocks.civilization.history&&!validSettlements(data.clocks.civilization.history,data.seed))||
        !validStructures(data.structures,Math.floor((data.clocks.architecture.elapsed-(data.clocks.civilization.history?.pending?.reduce((a,p)=>a+p[1],0)??0)+.5)/HOUR)))continue
      if(old)return {status,world:withHistory(toV3(data))}
      const cal=data.clocks.calendar
      if(!speeds.includes(data.speed)||!(Number.isFinite(cal.shift)&&cal.shift>=0&&cal.shift<dayLength)||!(cal.lunar===undefined||Number.isFinite(cal.lunar)&&cal.lunar>=0&&cal.lunar<28)||
        !Array.isArray(cal.marks)||cal.marks.length<1||cal.marks.length>12||
        !cal.marks.every(m=>Array.isArray(m)&&m.length===3&&m.every(Number.isFinite)&&m[2]>0&&m[0]>=0&&m[0]<=data.age))continue
      return {status,world:withHistory(data)}
    } catch { continue }
  }
  return {status:'damaged'}
}
