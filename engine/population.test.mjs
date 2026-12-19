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
