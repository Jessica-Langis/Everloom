import {structuralHistory,validStructures} from './structures.mjs'
import {catchUp,createSettlements,stepSettlements,validSettlements,reconcile,completeHistory,recordLosses,settlementEras,settlementLife} from './settlements.mjs'
import {nightSky} from './night.mjs'
import {environmentAt} from './environment.mjs'
import {seasonFor} from './meadow.mjs'
import {wildlife} from './ecology.mjs'
import {skyEvents} from './phenomena.mjs'
// World time is independent of rendering, frame rate and camera selection.
const HOUR = 3600000
const LIMIT = 100000000000000
const validTime = value => Number.isSafeInteger(value) && value >= 0 && value <= LIMIT

export const historyRates=[0,.25,1,5,30]
const domains=['environment','architecture','civilization']
function migrate(data,fresh=false){
  const clocks=Object.fromEntries(domains.map(key=>[key,{elapsed:data.age,rate:1}]))
  return withHistory({...data,version:2,clocks,structures:structuralHistory(data.seed,Math.floor(data.age/HOUR),undefined,fresh)},fresh)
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
export function changeRate(world,now,key,rate){
  if(!domains.includes(key)||!historyRates.includes(rate))throw RangeError('Invalid history rate')
  const next=advance(world,now)
  return {...next,clocks:{...next.clocks,[key]:{...next.clocks[key],rate}}}
}

export function createWorld(now, seed) {
  if (!validTime(now) || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw new RangeError('Invalid initial clock or seed')
  return migrate({seed,age:0,through:now},true)
}

export function advance(world, now, trace) {
  if (!validTime(now)) throw new RangeError('Invalid clock')
  if (now <= world.through) return world
  return advanceBy(world, now, trace, catchUp)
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
  return advanceBy(world, world.through, undefined, steps)
}

function advanceBy(world, now, trace, allowance) {
  world=withHistory(world.clocks?world:migrate(world))
  const dt=now-world.through
  const clocks={...world.clocks}
  for(const key of domains){
    const c=clocks[key]
    if(c.rate)clocks[key]={...c,elapsed:c.elapsed+dt*c.rate}
  }
  const {seed}=world
  // Settlement history is resolved in order, a bounded amount per call. What is
  // still owed is kept as segments of [civilization ms, architecture ms], so a
  // long absence is replayed over later frames with nothing skipped or reset.
  // Structures advance only as far as the settlement history has been resolved.
  const rc=world.clocks.civilization.rate,ra=world.clocks.architecture.rate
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

// Camera-independent snapshot. Legacy study fixtures can still supply age only.
export function observe(world) {
  const {seed,age} = world
  const seconds=age / 1000 + seed % 997
  const environmentSeconds=(world.clocks?.environment.elapsed??age)/1000+seed%997
  const architectureSeconds=(world.clocks?.architecture.elapsed??age)/1000+seed%997
  const cottage=world.structures?.buildings['fold.cottage'].components
  const garden=world.structures?.buildings['fold.garden'].components
  const lane=world.structures?.buildings['fold.lane'].components
  const scene={environmentSeconds,architectureSeconds,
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
  scene.settlements=world.clocks?.civilization.history?.units
  scene.eras=settlementEras(world.clocks?.civilization.history)
  scene.life=settlementLife(world.clocks?.civilization.history,world.clocks?.civilization.elapsed)
  scene.environment=environmentAt(scene)
  scene.sky=nightSky(scene)
  // Assignment 5 optional sky envelopes, from the weather actually present.
  Object.assign(scene.sky,skyEvents(scene))
  return scene
}

export function recover(primary, backup) {
  if (primary === null && backup === null) return {status:'empty'}
  for (const [status, raw] of [['current',primary],['recovered',backup]]) {
    if (typeof raw !== 'string') continue
    let data
    try { data = JSON.parse(raw) } catch { continue }
    if (Number.isInteger(data?.version) && (data.version > 2 || data.structures?.version>1))
      return {status:'newer'}
    if (![1,2].includes(data?.version) || !validTime(data.age) || !validTime(data.through)
        || data.age > data.through) continue
    try {
      if(!Number.isInteger(data.seed)||data.seed<0||data.seed>0xffffffff)continue
      if(data.version===1)return {status,world:migrate(data)}
      if(!domains.every(key=>{
        const c=data.clocks?.[key]
        return historyRates.includes(c?.rate)&&Number.isFinite(c.elapsed)&&c.elapsed>=0&&c.elapsed<=30*data.age
      })||(data.clocks.civilization.history&&!validSettlements(data.clocks.civilization.history,data.seed))||
        !validStructures(data.structures,Math.floor((data.clocks.architecture.elapsed-(data.clocks.civilization.history?.pending?.reduce((a,p)=>a+p[1],0)??0)+.5)/HOUR)))continue
      return {status,world:withHistory(data)}
    } catch { continue }
  }
  return {status:'damaged'}
}
