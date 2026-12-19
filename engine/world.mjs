import {structuralHistory,validStructures} from './structures.mjs'
import {createSettlements,stepSettlements,validSettlements,reconcile,settlementEras,settlementLife} from './settlements.mjs'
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
function migrate(data){
  const clocks=Object.fromEntries(domains.map(key=>[key,{elapsed:data.age,rate:1}]))
  return withHistory({...data,version:2,clocks,structures:structuralHistory(data.seed,Math.floor(data.age/HOUR))})
}
// Settlement history lives with the civilization clock, so a world saved by
// 9A (which has no history) starts one at its current civilization time.
function withHistory(world){
  const c=world.clocks.civilization
  if(c.history)return world
  return {...world,clocks:{...world.clocks,civilization:{...c,history:createSettlements(world.seed,c.elapsed)}}}
}
export function changeRate(world,now,key,rate){
  if(!domains.includes(key)||!historyRates.includes(rate))throw RangeError('Invalid history rate')
  const next=advance(world,now)
  return {...next,clocks:{...next.clocks,[key]:{...next.clocks[key],rate}}}
}

export function createWorld(now, seed) {
  if (!validTime(now) || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw new RangeError('Invalid initial clock or seed')
  return migrate({seed,age:0,through:now})
}

export function advance(world, now, trace) {
  if (!validTime(now)) throw new RangeError('Invalid clock')
  if (now <= world.through) return world
  world=withHistory(world.clocks?world:migrate(world))
  const dt=now-world.through
  const clocks={...world.clocks}
  for(const key of domains){
    const c=clocks[key]
    if(c.rate)clocks[key]={...c,elapsed:c.elapsed+dt*c.rate}
  }
  const {seed}=world,civ=clocks.civilization
  // Settlement transitions happen at their own civilization times. Map each
  // to the architecture hour reached then, so occupancy changes and damage
  // reach structures in order rather than all at the end of an absence.
  const {state,log}=stepSettlements(seed,world.clocks.civilization.history,civ.elapsed,trace?Infinity:undefined)
  clocks.civilization={...civ,history:state}
  if(trace)trace.push(...log)
  const arch=world.clocks.architecture,last=Math.floor(clocks.architecture.elapsed/HOUR)
  let structures=world.structures
  for(const entry of log){
    const wall=world.clocks.civilization.rate?Math.min(dt,Math.max(0,(entry.at-world.clocks.civilization.elapsed)/world.clocks.civilization.rate)):dt
    const hour=Math.min(last,Math.max(structures.hour,Math.floor((arch.elapsed+wall*arch.rate)/HOUR)))
    structures=structuralHistory(seed,hour,structures)
    structures=reconcile({seed,structures},entry).structures
  }
  structures=structures.hour===last?structures:structuralHistory(seed,last,structures)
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
      })||(data.clocks.civilization.history&&!validSettlements(data.clocks.civilization.history,data.seed))||!validStructures(data.structures,Math.floor(data.clocks.architecture.elapsed/HOUR)))continue
      return {status,world:withHistory(data)}
    } catch { continue }
  }
  return {status:'damaged'}
}
