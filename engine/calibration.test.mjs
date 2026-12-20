import test from 'node:test'
import assert from 'node:assert/strict'
import {population,routes} from './population.mjs'
import {flows} from './migration.mjs'
import {tournamentAdult,proportion} from './scale.mjs'
import {cellsOf} from './animation.mjs'

// 10F.1 shared scale calibration. Heights are route heights `h` (an adult is
// 64 people units drawn at h/64). Perspective: an adult at a given ground y.
const mounted=['rider','blue','red','wagon','pack','flock']
const byId=Object.fromEntries(population.map(p=>[p.id,p]))

test('Tournament walkers sit on the fitted ground plane (VIS-001)',()=>{
  for(const p of population.filter(p=>p.district==='tournament'&&!mounted.includes(p.variant))){
    for(const [,y,h] of routes[p.id]??[]){
      if(y<200||y>340)continue            // herald and stand figures use their own survey
      const ratio=h/tournamentAdult(y)
      assert.ok(ratio>.62&&ratio<1.3,p.id+' y'+y+' h'+h+' ratio '+ratio.toFixed(2))
    }
  }
})

test('mounted knights read taller than an adult but not oversized (VIS-001)',()=>{
  assert.equal(proportion.rider,1.35)
  for(const id of ['blue','red']){
    for(const [,y,h] of routes[id]){
      const drawn=h*proportion[id]
      const adult=tournamentAdult(y)
      assert.ok(drawn/adult>1.2&&drawn/adult<1.75,id+' '+(drawn/adult).toFixed(2))
    }
  }
})

test('children and elders are smaller than working adults at the same depth',()=>{
  const adultAt=y=>{const walkers=population.filter(p=>p.district==='kingdom'&&['merchant','gardener','villager'].includes(p.occupation))
    const pts=walkers.flatMap(p=>routes[p.id]??[]).filter(q=>Math.abs(q[1]-y)<8);return Math.max(...pts.map(q=>q[2]))}
  for(const id of ['square','child-b']){
    const p=byId[id];if(!p)continue
    for(const [,y,h] of routes[id])assert.ok(h<=.75*adultAt(y),id)
  }
  for(const [,y,h] of routes.seat)assert.ok(h<adultAt(y))
})

test('wagon cadence matches wheel travel',()=>{
  // Rear wheel of the 10D.2 haul wagon is about 32 px across in the sheet,
  // drawn at k 1.2: circumference in adult heights (64 units) is about 1.88.
  const wheel=Math.PI*32*1.2/64
  const spec=flows.find(f=>f.variant==='haulWagon')
  assert.ok(Math.abs(spec.strides-wheel)/wheel<.1,'strides '+spec.strides+' wheel '+wheel.toFixed(2))
  assert.equal(cellsOf('haulWagon').length,3)
})

test('migrants and travellers differ from residents by sprite family',()=>{
  const travellers=population.filter(p=>p.routine==='migrate'||['merchant','rider'].includes(p.occupation)&&p.district==='panorama')
  assert.ok(travellers.length>=6)
  const resident=new Set(population.filter(p=>p.district==='panorama'&&p.type==='resident'&&p.routine!=='migrate').map(p=>p.variant))
  assert.ok(travellers.some(t=>!resident.has(t.variant)))
})

import {createWorld,advance,observe} from './world.mjs'
import {inhabitants} from './population.mjs'
import {views} from './destinations.mjs'
import {hourOfDay} from './night.mjs'
test('the coast lane has traffic in both directions through a prosperous day',()=>{
  const base=observe(advance(createWorld(0,2),3*864e5)),v=views.find(x=>x.id==='coast')
  const dirs=new Set()
  for(let d=0;d<4;d++)for(let t=d*21600;t<(d+1)*21600;t+=30){
    const h=hourOfDay(t);if(h<7||h>18)continue
    for(const a of inhabitants(v,{...base,seconds:t}))if(a.activity==='walk')dirs.add(a.left?'up':'down')
  }
  assert.deepEqual([...dirs].sort(),['down','up'])
})
