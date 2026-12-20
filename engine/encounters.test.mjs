import assert from 'node:assert/strict'
import test from 'node:test'
import {director} from './director.mjs'
import {views} from './destinations.mjs'
import {encounterAt} from './encounters.mjs'
import {navigation,travelSeconds} from './navigation.mjs'
import {createWorld,advance,observe} from './world.mjs'
import {duskOwl} from '../art/grove/owl.mjs'
import {poolLife} from '../art/grove/pool.mjs'
import {heronReach} from './heron.mjs'
const at=t=>observe(advance(createWorld(0,1),(t-1)*1000))

test('opportunities use the exact unbroken route time and expire after arrival',()=>{
  assert.equal(travelSeconds(views[0],views[2]),6.2)
  assert.equal(travelSeconds(views[2],views[3]),3.6)
  assert.equal(travelSeconds(views[3],views[3]),0)
  assert.equal(encounterAt('homestead',1,96817).bonus,.35)
  assert.equal(encounterAt('homestead',1,96828).bonus,0)
  assert.equal(encounterAt('homestead',1,893478).bonus,.36)
  assert.equal(encounterAt('homestead',1,501759).bonus,.26)
  assert.equal(encounterAt('coast',1,11).through,heronReach(11)+11.2)
})

test('automatic viewing can arrive before a real owl and stay through its departure',()=>{
  const d=director(),nav=navigation(),before=at(207946)
  d.tick(0,0,before)
  d.tick(24,0,at(207970))
  assert.equal(d.target,3)
  assert.equal(duskOwl.sample(1,207970),null)
  const approach=travelSeconds(views[0],views[3])
  assert.equal(nav.advance(approach,d.target),3)
  assert.equal(duskOwl.sample(1,207970+approach),null)
  d.tick(approach,3,at(207970+approach))
  const owl=duskOwl.sample(1,208009)
  assert.equal(owl.phase,'leave')
  d.tick(39-approach,3,at(208009))
  d.tick(2.5,3,at(208011.5))
  assert.equal(d.target,3)
  assert.ok(encounterAt('grove',1,208009).through>owl.end)
  d.manual(2)
  assert.equal(d.target,2)
  assert.equal(d.automatic,false)
  assert.deepEqual(before,at(207946))
})

test('watching a leap preserves the splash and cannot force an absent animal',()=>{
  const sample=poolLife.frog.sample(1,483)
  assert.ok(encounterAt('grove',1,483).through>485)
  for(let t=5;t<200000;t+=729){
    for(const view of views){
      const {through,bonus}=encounterAt(view.id,1,t)
      assert.ok(through>=t && through<=t+12)
      assert.ok(bonus>=0 && bonus<=.36)
    }
  }
  assert.deepEqual(poolLife.frog.sample(1,483),sample)
  assert.equal(duskOwl.sample(1,18),null)
})
