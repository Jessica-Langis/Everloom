import test from 'node:test'
import assert from 'node:assert/strict'
import {workAppearance} from './population.mjs'
import {cellsOf} from './animation.mjs'

function variants(id,animation){
  const seen=new Set()
  for(let seed=0;seed<4;seed++)for(let phase=0;phase<16;phase++){
    const actor=Object.freeze({person:{id},animation,phase,frame:phase%cellsOf(animation).length})
    const [key,i]=workAppearance(actor,{seed,seconds:0})
    assert.ok(cellsOf(key)[i],key)
    seen.add(key)
  }
  return [...seen].sort()
}
test('garden and timber variants stay inside their original work slots',()=>{
  assert.deepEqual(variants('hh-plant','hsPlantKneel'),['hsPlantKneel','hsRake','hsWater'])
  assert.deepEqual(variants('cottage-carrier','timberWalk'),['hsBeamWalk','timberWalk'])
  assert.deepEqual(variants('cottage-carpenter','hhHammerBench'),['hhHammerBench'])
})
