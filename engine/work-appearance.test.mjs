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

import {stations,stationAppearance} from './worksites.mjs'
test('Coast carrier uses complete cycles and sheep hold a single stance',()=>{
  const frames=seed=>Array.from({length:8},(_,frame)=>
    stationAppearance({id:'creel',frame,sheet:'creel'},{seed,seconds:0}))
  const days=[frames(0),frames(1)]
  assert.deepEqual(days.find(d=>d[0][0]==='fishers').map(r=>r[1]),[8,8,9,9,10,10,11,11])
  assert.deepEqual(days.find(d=>d[0][0]==='creel').map(r=>r[1]),[0,1,2,3,4,5,6,7])
  const sheep={sheet:'flock',frame:10}
  for(const seed of [1,3,5,7])assert.deepEqual(stationAppearance(sheep,{seed,seconds:0}),stationAppearance(sheep,{seed,seconds:99999}))
  const carts=stations.filter(a=>a.sheet==='props'&&a.cycle[0][0]===0)
  assert.deepEqual(carts.map(a=>stationAppearance({...a,frame:0},{})[1]).sort(),[0,4])
})

test('Kingdom variants follow local events and preserve original carrier frames',()=>{
  const state=kingdom=>({eras:{kingdom},seconds:0,seed:0})
  const guard={person:{id:'post-a'},animation:'guardStand',frame:0}
  assert.deepEqual(workAppearance(guard,state('unrest')),['guardStand',1])
  assert.deepEqual(workAppearance(guard,state('prosperity')),['guardStand',0])
  for(let frame=0;frame<cellsOf('sackWalk').length;frame++){
    const carrier={person:{id:'house-b-carrier'},animation:'sackWalk',frame}
    assert.ok(cellsOf('rubbleBarrow')[frame])
    assert.deepEqual(workAppearance(carrier,state('restoration')),['rubbleBarrow',frame])
    assert.deepEqual(workAppearance(carrier,state('return')),['sackWalk',frame])
  }
  for(const [frame,load] of [[7,13],[8,11]]){
    const prop={sheet:'propsKingdom',frame}
    assert.equal(stationAppearance(prop,state('return'))[1],load)
    assert.equal(stationAppearance(prop,state('restoration'))[1],frame)
  }
})
