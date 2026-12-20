import test from 'node:test'
import assert from 'node:assert/strict'
import {garrison,garrisonByEra,posts} from './guards.mjs'
import {inhabitants,policies,population,routes} from './population.mjs'

const view={id:'kingdom'}
const state=(era,seconds=3300,extra={})=>({seed:3,seconds,eras:{kingdom:era},environment:null,...extra})
const guards=(era,seconds,extra)=>inhabitants(view,state(era,seconds,extra)).filter(a=>a.person.occupation==='guard')
const stationed=(era,seconds,extra)=>guards(era,seconds,extra).filter(a=>a.person.routine==='post')

test('military presence is restrained in prosperity and highest in unrest',()=>{
  assert.ok(garrisonByEra.prosperity<.3&&garrisonByEra.unrest>.7)
  assert.ok(garrison(policies.prosperity,null)<garrison(policies.unrest,null))
  assert.ok(garrison(policies.prosperity,{unrest:1})>garrison(policies.prosperity,{unrest:0}))
})
test('posts are unique inhabitants with surveyed routes in the Kingdom only',()=>{
  const ids=population.map(p=>p.id)
  assert.equal(new Set(ids).size,ids.length)
  for(const q of posts){
    const p=population.find(x=>x.id===q.id)
    assert.equal(p.district,'kingdom')
    assert.deepEqual(routes[q.id],[q.at])
  }
})
test('prosperity shows one post, unrest both, abandonment none',()=>{
  const noon=14400*.5+3300
  const seen=era=>{
    let max=0
    for(let t=0;t<14400;t+=900)max=Math.max(max,stationed(era,t).length)
    return max
  }
  assert.equal(seen('prosperity'),1)
  assert.equal(seen('unrest'),2)
  assert.equal(seen('abandonment'),0)
  assert.ok(noon>0)
})
test('posts use the guard atlas and stand still',()=>{
  for(let t=0;t<14400;t+=600){
    for(const a of stationed('unrest',t)){
      assert.equal(a.animation,'guardStand')
      assert.equal(a.activity,'post')
    }
  }
})
test('storm sends the posts indoors',()=>{
  for(let t=0;t<14400;t+=600)assert.equal(stationed('unrest',t,{rain:1,snow:0,wind:2,temperature:10}).length,0)
})

import {patrols,wallTop} from './guards.mjs'
const patrolling=(era,extra)=>{
  let seen=0
  for(let t=0;t<14400;t+=5)for(const a of guards(era,t,extra))if(a.activity==='patrol')seen++
  return seen
}
test('foot patrol walks the wall behind the parapet and is rarer in prosperity',()=>{
  const q=patrols[0]
  for(let t=0;t<14400;t+=7)for(const a of guards('unrest',t)){
    if(a.person.id!==q.id)continue
    assert.ok(a.x>=469.9&&a.x<=512.1)
    assert.ok(Math.abs(a.y-(wallTop(a.x)+3))<.01)
    assert.ok(['guardWalk','guardStand'].includes(a.animation))
    assert.ok(a.frame>=0&&a.frame<5+5)
  }
  assert.ok(patrolling('unrest')>patrolling('prosperity'))
  assert.ok(patrolling('unrest')>0)
  assert.equal(patrolling('abandonment'),0)
})
test('patrols stay in when it rains',()=>{
  assert.equal(patrolling('unrest',{rain:1,snow:0,wind:1,temperature:10}),0)
})

import {riders} from './guards.mjs'
test('mounted patrols follow the road in fair weather and only above a restrained garrison',()=>{
  const q=riders[0],count=(era,extra)=>{
    let n=0
    for(let t=0;t<14400;t+=10)for(const a of guards(era,t,extra))if(a.person.id===q.id){
      n++
      assert.equal(a.animation,'mountedWalk')
      assert.ok(a.x>=424.9&&a.x<=586.1)
      assert.ok(a.frame>=0&&a.frame<5)
    }
    return n
  }
  assert.ok(count('unrest')>0)
  assert.equal(count('prosperity'),0)
  assert.equal(count('unrest',{rain:1,snow:0,wind:1,temperature:10}),0)
  assert.equal(count('abandonment'),0)
})

import {attendants} from './guards.mjs'
test('gate attendant keeps clear of both posts and attends in prosperity by day',()=>{
  const q=attendants[0]
  for(const p of posts)assert.ok(Math.abs(p.at[0]-q.at[0])>=8)
  let seen=0
  for(let t=0;t<14400;t+=20)for(const a of inhabitants(view,state('prosperity',t)))if(a.person.id===q.id){
    seen++
    assert.equal(a.animation,'attendant')
    assert.ok(a.frame>=0&&a.frame<3)
  }
  assert.ok(seen>0)
  let night=0
  for(let t=0;t<14400;t+=20)for(const a of inhabitants(view,state('abandonment',t)))if(a.person.id===q.id)night++
  assert.equal(night,0)
})

import {heralds} from './guards.mjs'
import {calendar} from './population.mjs'
test('messenger walks the bridge road, rarely in prosperity and not in rain',()=>{
  const count=(era,extra)=>{
    let n=0
    for(let t=0;t<14400;t+=5)for(const a of guards(era,t,extra).concat(inhabitants(view,state(era,t,extra)).filter(a=>a.person.id==='messenger-road'))){
      if(a.person.id!=='messenger-road')continue
      n++
      assert.equal(a.animation,'messengerWalk')
      assert.ok(a.frame>=0&&a.frame<5)
    }
    return n
  }
  assert.ok(count('unrest')>count('prosperity'))
  assert.equal(count('abandonment'),0)
  assert.equal(count('unrest',{rain:1,snow:0,wind:1,temperature:10}),0)
})
test('heralds appear only for their dated events and stay on their routes',()=>{
  const kinds={}
  for(const q of heralds){
    const district=q.district,v={id:district}
    let seen=0
    for(let day=0;day<12;day++)for(let t=0;t<14400;t+=4){
      const s={seed:day,seconds:t,eras:{[district]:'prosperity'}}
      const ev=calendar(s,.3)
      for(const a of inhabitants(v,s))if(a.person.id===q.id){
        seen++
        assert.ok(q.kinds.includes(ev.kind),q.id+' '+ev.kind)
        assert.ok(['heraldWalk','herald'].includes(a.animation))
        assert.ok(a.frame>=0&&a.frame<5)
        const xs=q.path.map(p=>p[0])
        assert.ok(a.x>=Math.min(...xs)-.01&&a.x<=Math.max(...xs)+.01)
      }
    }
    kinds[q.id]=seen
  }
  assert.ok(kinds['herald-lists']>0&&kinds['herald-parade']>0,JSON.stringify(kinds))
})
