import test from 'node:test'
import assert from 'node:assert/strict'
import {atmosphereAt} from './atmosphere.mjs'
import {createWorld,advance,observe} from './world.mjs'
const scene=t=>observe(advance(createWorld(0,1),t*1000))
test('local atmosphere is bounded, reproducible and driven by season, daylight and shelter',()=>{
  const early=scene(255720),sample=atmosphereAt(early,3)
  for(let t=0;t<28*86400;t+=929){
    const s=scene(t)
    for(let i=0;i<4;i++){
      const air=atmosphereAt(s,i)
      for(const value of Object.values(air))assert.ok(value>=0 && value<=1)
      if(s.environment.hour<5 || s.environment.hour>21)assert.equal(air.light,0)
    }
  }
  assert.deepEqual(atmosphereAt(scene(255720),3),sample)
  assert.ok(sample.vapour>atmosphereAt(early,1).vapour)
  assert.ok(atmosphereAt(scene(23*86400),2).cold>atmosphereAt(scene(9*86400),2).cold)
})
test('no jumps across midnight, the season seam or a passing front',()=>{
  for(const t of [16*3600,27*86400,38*537-5]){
    const l=atmosphereAt(scene(t-1.001),1),r=atmosphereAt(scene(t-.999),1)
    for(const key in l)assert.ok(Math.abs(l[key]-r[key])<.002,key)
  }
})
