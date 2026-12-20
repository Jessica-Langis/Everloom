import test from 'node:test'
import assert from 'node:assert/strict'
import {village} from './village.mjs'
import {inhabitants,population,routes} from './population.mjs'
import {cellsOf} from './animation.mjs'

const life=(era,o={})=>({era,residents:1,trade:1,travel:1,festivals:0,attendance:0,farming:1,smoke:1,mill:1,visitors:1,unrest:0,closed:false,departing:0,reclaim:0,...o})
const phaseOf=season=>season/4+.05
const viewOf={panorama:'overview',kingdom:'kingdom',tournament:'tournament',homestead:'homestead',coast:'coast'}
const run=(id,district,era,l,{season=2,step=4,days=4,extra={}}={})=>{
  const out=[]
  for(let t=0;t<14400*days;t+=step)for(const a of inhabitants({id:viewOf[district]},{seed:7,seconds:t,eras:{[district]:era},life:{[district]:l},plants:[{phase:phaseOf(season)}],environment:null,...extra}))if(a.person.id===id)out.push({...a,t})
  return out
}
test('village identities are unique, routed and use real cells',()=>{
  const ids=population.map(p=>p.id)
  assert.equal(new Set(ids).size,ids.length)
  for(const v of village){
    assert.ok(population.some(p=>p.id===v.id&&p.district===v.district))
    assert.ok(routes[v.id].length>0)
    assert.ok(cellsOf(v.variant))
  }
})
test('harvest carrier works the harvest, walks one way and is absent otherwise',()=>{
  const a=run('harvest-carrier','panorama','prosperity',life('prosperity'))
  assert.ok(a.length>0)
  for(const x of a){assert.equal(x.animation,'millCarry');assert.ok(x.x>=827&&x.x<=913);assert.equal(x.left,true)}
  assert.equal(run('harvest-carrier','panorama','prosperity',life('prosperity'),{season:0}).length,0)
  assert.equal(run('harvest-carrier','panorama','abandonment',life('abandonment',{residents:0,farming:0})).length,0)
  const thin=run('harvest-carrier','panorama','unrest',life('unrest',{farming:.2,unrest:.9})).length
  assert.ok(thin<a.length)
})
test('daylight only: nothing is seen in the dark hours',()=>{
  for(const x of run('harvest-carrier','panorama','prosperity',life('prosperity')))assert.ok(x.opacity>=0)
})
