import {nightSky} from './night.mjs'
import {environmentAt} from './environment.mjs'
import {seasonFor} from './meadow.mjs'
import {wildlife} from './ecology.mjs'
import {skyEvents} from './phenomena.mjs'
// World time is independent of rendering, frame rate and camera selection.
const HOUR = 3600000
const LIMIT = 100000000000000
const validTime = value => Number.isSafeInteger(value) && value >= 0 && value <= LIMIT

export function createWorld(now, seed) {
  if (!validTime(now) || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw new RangeError('Invalid initial clock or seed')
  return {version: 1, seed, age: 0, through: now}
}

export function advance(world, now) {
  if (!validTime(now)) throw new RangeError('Invalid clock')
  if (now <= world.through) return world
  return {...world, age: world.age + (now - world.through), through: now}
}

// Provisional timing for the two prepared Homestead layers.
export function observe(world) {
  const {seed,age} = world
  const seconds=age / 1000 + seed % 997
  const scene={
    seed,seconds,
    ...wildlife(seed,seconds),
    growth: age >= (24 + seed % 24) * HOUR,
    roof: age >= (168 + seed % 72) * HOUR
  }
  Object.assign(scene,seasonFor(scene,seed,seconds))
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
    if (Number.isInteger(data?.version) && data.version > 1)
      return {status:'newer'}
    if (data?.version !== 1 || !validTime(data.age) || !validTime(data.through)
        || data.age > data.through) continue
    try {
      const world = createWorld(data.through, data.seed)
      return {status,world:{...world,age:data.age}}
    } catch { continue }
  }
  return {status:'damaged'}
}
