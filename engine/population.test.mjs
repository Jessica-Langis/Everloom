import assert from 'node:assert/strict'
import {population,humanDistrict,civilization} from './population.mjs'
import {peopleCells} from './people-cells.mjs'
assert.equal(new Set(population.map(p=>p.id)).size,population.length)
for(const p of population)assert.ok(peopleCells[p.variant])
for(const id of ['grove','spring','ancientSpring','ocean','sanctuary','unknown']){
  assert.equal(humanDistrict({id}),undefined)
  assert.equal(civilization(id),null)
}
assert.equal(humanDistrict({id:'coast',water:true}),undefined)
assert.equal(civilization('homestead').occupied,false)
import {inhabitants,routes} from './population.mjs'
const scene={seed:44,seconds:0,rain:0,wind:0}
function sample(id,t,extra={}){
  return inhabitants({id},{...scene,seconds:t,...extra})
}
for(const id of ['grove','spring','ocean','sanctuary','other'])
  assert.deepEqual(sample(id,42),[])
for(const id of ['kingdom','overview','coast','homestead']){
  assert.deepEqual(sample(id,9600),[])
  assert.deepEqual(sample(id,40,{storm:1}),[])
  assert.deepEqual(sample(id,40,{rain:1}),[])
  const seen=new Set()
  for(let t=0;t<5400;t+=7){
    const actors=sample(id,t)
    for(const a of actors){
      assert.ok(a.x>=0&&a.y>0&&a.opacity>=0&&a.opacity<=1)
      assert.ok(peopleCells[a.animation][a.frame])
      if(id==='homestead')assert.equal(a.person.occupation,'visitor')
      seen.add(a.activity)
    }
  }
  assert.ok(seen.has('walk')&&seen.has('rest'),id)
}
assert.ok(routes.bridge.every(([x,y])=>x>=425&&x<=586&&y<=251))
for(const [phase,expected] of [[.1,'sow'],[.35,'hoe'],[.65,'reap'],[.9,null]]){
  const crops=new Set()
  for(let t=0;t<400;t+=5){
    const actors=sample('overview',t,{plants:[{phase}]})
    assert.ok(actors.filter(a=>a.person.routine==='trade').length<=1)
    for(const a of actors)if(a.person.id==='field')crops.add(a.animation)
  }
  assert.deepEqual([...crops],expected?[expected]:[])
}
