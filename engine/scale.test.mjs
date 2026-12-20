import test from 'node:test'
import assert from 'node:assert/strict'
import {proportion,sizeOf,tournamentAdult} from './scale.mjs'
import {population,routes} from './population.mjs'
import {guardCells} from '../art/people/guard-cells.mjs'
import {migrantCells} from '../art/people/migrant-cells.mjs'

test('tournament adults follow the ground plane within 15 percent',()=>{
  const adults=['flute','drum','dance','standard','usher','bunting','tent','herald-lists','stand0']
  for(const id of adults)for(const [,y,h] of routes[id])
    assert.ok(Math.abs(h/tournamentAdult(y)-1)<.15,id+' '+h+' vs '+tournamentAdult(y).toFixed(1))
})
test('knights draw at mounted proportion to the adult at the same depth',()=>{
  for(const id of ['blue','red'])for(const [,y,h] of routes[id]){
    const total=h*sizeOf(id)
    assert.ok(Math.abs(total/tournamentAdult(y)-1.35)<.2,id+' '+total.toFixed(1))
  }
})
test('animals and vehicles are lifted above person height, never shrunk',()=>{
  for(const k of Object.keys(proportion))assert.ok(sizeOf(k)>=1.2)
  assert.equal(sizeOf('walk'),1)
})
test('new mounted, wagon and pack cells carry realistic ratios',()=>{
  const body=64
  const height=c=>c[3]*c[5]
  assert.ok(height(guardCells.mountedWalk[0])/body>1.2&&height(guardCells.mountedWalk[0])/body<1.5)
  assert.ok(height(migrantCells.haulWagon[0])/body>1.15&&height(migrantCells.haulWagon[0])/body<1.45)
  assert.ok(height(migrantCells.packBay[0])/body>1.1&&height(migrantCells.packBay[0])/body<1.4)
  assert.ok(height(migrantCells.kinFather[0])/body<1.2)
})
test('every routed inhabitant has a positive height',()=>{
  for(const p of population)for(const [,,h] of routes[p.id]??routes.bridge)assert.ok(h>0,p.id)
})
