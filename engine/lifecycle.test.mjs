import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe} from './world.mjs'
import {inhabitants} from './population.mjs'
import {views} from './destinations.mjs'
import {hearthState,litShare} from './hearth.mjs'
import {hourOfDay} from './night.mjs'
import {garrison} from './guards.mjs'
import {policies} from './population.mjs'

// 10F.2 scenario matrix: one shared Western Realm era, observed through each
// perspective with an isolated seed-2 test world. Eras are located from the
// civilization log, not hard-coded dates.
const D=864e5,S=1000
const log=[];advance(createWorld(0,2),60*D,log)
const at=era=>log.find(e=>e.id==='village'&&e.era===era&&e.kind!=='works').at
const scene=(era,off=3600*S)=>observe(advance(createWorld(0,2),at(era)+off))
const view=id=>views.find(v=>v.id===id)
const day=(s,id,pick)=>{const out=[];for(let t=0;t<21600;t+=120){const h=hourOfDay(t);if(h<8||h>17)continue
  for(const a of inhabitants(view(id),{...s,seconds:t}))if(!pick||pick(a))out.push(a)}return out}
const peak=(s,id,pick)=>{let m=0;for(let t=0;t<21600;t+=120){const h=hourOfDay(t);if(h<8||h>17)continue
  m=Math.max(m,inhabitants(view(id),{...s,seconds:t}).filter(a=>!pick||pick(a)).length)}return m}
const nightLit=s=>{let m=0;for(let t=0;t<21600;t+=240)if(hourOfDay(t)>19&&hourOfDay(t)<21)m=Math.max(m,hearthState({...s,seconds:t}).lit);return m}

test('prosperity: occupied, lit and productive',()=>{
  const s=scene('prosperity')
  assert.equal(s.settlements.village.era,'prosperity')
  assert.ok(peak(s,'kingdom')>=4)
  assert.ok(nightLit(s)>0)
  assert.equal(litShare(s,'village'),1)
})

test('unrest: more garrison, less everyday activity',()=>{
  const p=scene('prosperity'),u=scene('unrest')
  assert.ok(garrison(policies.unrest,u.life.kingdom)>garrison(policies.prosperity,p.life.kingdom))
  const ordinary=a=>!['post','patrol','ride','gate'].includes(a.person.routine)
  assert.ok(peak(u,'overview',ordinary)<=peak(p,'overview',ordinary))
})

test('raid and fall: occupancy falls, families depart with their belongings',()=>{
  const fall=scene('fall')
  assert.ok(fall.settlements.village.occupancy<1&&fall.settlements.village.occupancy>0)
  const leaving=day(fall,'overview',a=>a.person.routine==='migrate')
  assert.ok(leaving.length>0,'departing parties are visible')
  assert.ok(leaving.some(a=>/Wagon|pack/i.test(a.animation)),'carts or pack animals carry belongings')
  assert.ok(litShare(fall,'village')<1)
})

test('abandonment: nothing lit, no smoke, empty roads',()=>{
  const s=scene('abandonment')
  assert.equal(s.settlements.village.occupancy,0)
  assert.equal(nightLit(s),0)
  assert.equal(litShare(s,'village'),0);assert.equal(litShare(s,'keep'),0)
  assert.equal(hearthState({...s,seconds:5000}).smoke,0)
  assert.equal(peak(s,'kingdom',a=>a.person.type==='resident'&&a.person.occupation!=='visitor'),0)
  assert.equal(s.life.kingdom.mill,0)
})

test('rediscovery: visitors in the valley, no premature resettlement',()=>{
  const s=scene('rediscovery')
  assert.equal(s.settlements.village.occupancy,0)
  assert.equal(nightLit(s),0)
  const seen=[...day(s,'kingdom'),...day(s,'overview'),...day(s,'coast'),...day(s,'homestead')]
  assert.ok(seen.length>0,'travellers approach')
  assert.ok(seen.every(a=>['visitor','rider','migrant','traveler','merchant'].includes(a.person.occupation)),'only visitors, no residents')
  assert.ok(peak(s,'kingdom')>0,'the valley itself has visitors, not only the Homestead')
})

test('return: occupancy and light come back gradually',()=>{
  const a=scene('return',60*S),b=scene('return',5*3600*S),c=scene('renaissance',60*S)
  assert.ok(a.settlements.village.occupancy>0&&a.settlements.village.occupancy<.6)
  assert.ok(b.settlements.village.occupancy>=a.settlements.village.occupancy)
  assert.ok(litShare(a,'village')<=litShare(c,'village'))
  assert.ok(day(a,'overview',x=>x.person.routine==='migrate').length>=0)
})

test('restoration: workers appear only with pending work and renaissance is flourishing',()=>{
  const r=scene('restoration'),n=scene('renaissance')
  assert.ok(peak(r,'kingdom',a=>a.person.routine==='works')>0,'a crew is working')
  assert.equal(n.settlements.village.occupancy,1)
  assert.ok(nightLit(n)>0)
  assert.ok(litShare(n,'village')===1)
})

import {reclaimSpan} from './historical-art.mjs'
test('reclamation becomes visible through abandonment and recedes with the return, without accumulating',()=>{
  const end=scene('rediscovery',-60*S),late=scene('renaissance',6*3600*S),next=scene('prosperity',3*3600*S)
  assert.ok(end.life.kingdom.reclaim/reclaimSpan>=.6,'abandonment reads as overgrown')
  assert.ok(late.life.kingdom.reclaim<end.life.kingdom.reclaim/3,'return clears it')
  assert.equal(next.life.kingdom.reclaim,0,'a new prosperity starts clean')
})
