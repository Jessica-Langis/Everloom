import test from 'node:test'
import assert from 'node:assert/strict'
import {cohortGrowth} from './marine-age.mjs'
import {setTimeline} from './timeline.mjs'

const year=28*86400
const spring={birth:.125,span:.5,salt:9,share:1}
test('same cohort grows from young through developing to mature across reloads',()=>{
  const ages=()=>[0,.125,.375,.625,.875].map(p=>cohortGrowth(0,p*year,spring))
  assert.deepEqual(ages(),[1,0,.5,1,1])
  assert.deepEqual(ages(),[1,0,.5,1,1])
  assert.equal(cohortGrowth(0,year*.125,{...spring,share:0}),1)
  assert.equal(cohortGrowth(0,year*.125,undefined),1)
})
test('age follows calendar marks at entry and survives later speed changes',()=>{
  try{
    setTimeline({marks:[[0,0,2],[year*.25,year*.5,4]]})
    assert.equal(cohortGrowth(0,year*.1875,spring),.5)
  }finally{setTimeline(null)}
})
