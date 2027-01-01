import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe} from './world.mjs'
import {inhabitants,nightWatch,populationContext} from './population.mjs'
import {views} from './destinations.mjs'
import {hourOfDay} from './night.mjs'

// 10F.3B.7: the one exception to the no-people-at-night contract. Seed 2, isolated.
const D=864e5,S=1000
const log=[];advance(createWorld(0,2),60*D,log)
const at=era=>log.find(e=>e.id==='village'&&e.era===era&&e.kind!=='works').at
const scene=(era,off=3600*S)=>observe(advance(createWorld(0,2),at(era)+off))
const view=id=>views.find(v=>v.id===id)
const isNight=t=>{const h=hourOfDay(t);return h>20.5||h<5}
// Everyone seen after dark in one view across a day, sampled.
function nightSeen(s,id){
  const out=[]
  for(let t=0;t<21600;t+=45)if(isNight(t))out.push(...inhabitants(view(id),{...s,seconds:t}))
  return out
}
const guards=list=>list.filter(a=>a.person.occupation==='guard')

test('after dark only the castle watch is out, never other residents',()=>{
  const s=scene('prosperity')
  const seen=nightSeen(s,'kingdom')
  assert.ok(guards(seen).length>0,'a limited watch keeps the gate')
  assert.equal(seen.length,guards(seen).length,'nobody else is outdoors')
  assert.ok(seen.every(a=>['post','patrol'].includes(a.person.routine)))
})

test('the watch follows the era: unrest watches more, fall is thinner, abandonment none',()=>{
  const count=era=>guards(nightSeen(scene(era),'kingdom')).length
  const p=count('prosperity'),u=count('unrest'),f=count('fall'),a=count('abandonment'),r=count('rediscovery')
  assert.ok(u>p,'unrest '+u+' > prosperity '+p)
  assert.ok(f<p,'fall '+f+' < prosperity '+p)
  assert.equal(a,0);assert.equal(r,0)
  assert.ok(nightWatch.renaissance>0&&!nightWatch.abandonment&&!nightWatch.rediscovery)
})

test('restoration brings the watch back gradually with the residents',()=>{
  const early=guards(nightSeen(scene('restoration',60*S),'kingdom')).length
  const late=guards(nightSeen(scene('renaissance',3600*S),'kingdom')).length
  assert.ok(early<=late,'restoration '+early+' <= renaissance '+late)
})

test('no one is outdoors after dark in any other view or in protected places',()=>{
  const s=scene('prosperity')
  for(const id of ['homestead','coast','tapestry','overview','tournament','grove','ancientSpring','sunkenSanctuary','east'])
    if(view(id))assert.equal(nightSeen(s,id).length,0,id)
  for(let t=0;t<21600;t+=600)if(isNight(t))
    assert.equal(populationContext(view('homestead'),{...s,seconds:t}),null)
})

test('the retained post stays staffed through dawn and dusk',()=>{
  const s=scene('prosperity'),v=view('kingdom')
  const context=populationContext(v,{...s,environment:null,rain:0,wind:0,snow:0,temperature:20})
  for(const hour of [5.9,6,6.1,6.3,18.9,19.3,19.5,19.6]){
    const actors=inhabitants(v,s,0,800,{...context,hour,night:hour<6||hour>19.5,stress:0})
    assert.equal(actors.filter(a=>a.person.id==='post-a'&&a.opacity>.95).length,1)
  }
})
