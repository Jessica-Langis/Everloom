import test from 'node:test'
import assert from 'node:assert/strict'
import {poolLife} from './pool.mjs'
for(const [name,life] of Object.entries(poolLife)){
  test(name+' can be absent and resumes from world time',()=>{
    let seen=0
    for(let seed=0;seed<300;seed++){
      const visit=life.plan(seed,0)[1]
      if(!visit)continue
      seen++
      const t=(visit.start+visit.end)/2
      const sample=life.sample(seed,t)
      assert.equal(sample.visibility,1)
      life.sample(seed,t+600)
      assert.deepEqual(life.sample(seed,t),sample)
      assert.equal(life.sample(seed,visit.end),null)
    }
    assert.ok(seen>0&&seen<300)
  })
}
