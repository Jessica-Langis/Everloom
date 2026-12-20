import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe} from './world.mjs'
import {inhabitants,humanDistrict} from './population.mjs'
import {views} from './destinations.mjs'
import {hourOfDay} from './night.mjs'

// 10F.2D productive daily life: schedules follow daylight and season, stay
// spread out, and never reach protected places.
const base=observe(advance(createWorld(0,2),3*864e5))
const day=(id,s=base,step=20)=>{const v=views.find(x=>x.id===id),seen=new Map()
  for(let t=18900;t<18900+13800;t+=step)for(const a of inhabitants(v,{...s,seconds:t}))if(!seen.has(a.person.id))seen.set(a.person.id,{t,a})
  return seen}

test('routines start at spread-out times inside daylight, not together',()=>{
  const first=[...day('kingdom').values()].filter(x=>x.a.person.routine==='routine'||x.a.person.routine==='work')
  assert.ok(first.length>=4)
  for(const {t} of first){const h=hourOfDay(t);assert.ok(h>=5.5&&h<=19.5,'daylight '+h.toFixed(1))}
  const times=first.map(x=>x.t).sort((a,b)=>a-b)
  const clustered=times.filter((t,i)=>i&&t-times[i-1]<40).length
  assert.ok(clustered<=Math.ceil(times.length/2),'starts are not locked together')
})

test('weather and season change what people do',()=>{
  const dry=day('kingdom'),rainy=day('kingdom',{...base,rain:1,environment:undefined})
  assert.ok(rainy.size<dry.size||rainy.size===0,'heavy rain keeps ordinary people indoors')
  const crops=(phase)=>new Set([...day('overview',{...base,plants:[{phase}]},40).values()].filter(x=>x.a.person.id==='field').map(x=>x.a.animation))
  assert.deepEqual([...crops(.1)],['sow']);assert.deepEqual([...crops(.65)],['reap'])
})

test('household and farm identities are distinct and each has a place',()=>{
  const seen=[...day('kingdom').values(),...day('overview').values()]
  const ids=seen.map(x=>x.a.person.id)
  assert.equal(new Set(ids).size,ids.length,'no traveller or vehicle is represented twice')
  for(const {a} of seen)assert.ok(a.x>0&&a.y>0&&a.h>0&&a.destination)
})

test('protected natural places never show people',()=>{
  for(const id of ['grove','ancientSpring','sunkenSanctuary']){
    const v=views.find(x=>x.id===id);assert.equal(humanDistrict(v),undefined,id)
    for(let t=0;t<21600;t+=600)assert.deepEqual(inhabitants(v,{...base,seconds:t}),[],id)
  }
})
