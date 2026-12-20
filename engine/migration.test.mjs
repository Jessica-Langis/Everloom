import test from 'node:test'
import assert from 'node:assert/strict'
import {flows,causeway} from './migration.mjs'
import {inhabitants,population,routes} from './population.mjs'
import {lifeOf} from './settlements.mjs'

const view={id:'overview'}
const life=(era,o={})=>({era,residents:1,trade:1,travel:1,festivals:0,attendance:0,farming:1,smoke:1,mill:1,visitors:1,unrest:0,closed:false,departing:0,reclaim:0,...o})
const state=(era,seconds,l)=>({seed:5,seconds,eras:{panorama:era},life:{panorama:l},environment:null})
const seen=(id,era,l,step=3,extra={})=>{
  const out=[]
  for(let t=0;t<14400;t+=step)for(const a of inhabitants(view,{...state(era,t,l),...extra}))if(a.person.id===id)out.push(a)
  return out
}
const trips=(prefix,era,l)=>flows.filter(f=>f.id.startsWith(prefix)).map(f=>seen(f.id,era,l,6).length)

test('flow identities are unique roster entries on the causeway',()=>{
  const ids=population.map(p=>p.id)
  assert.equal(new Set(ids).size,ids.length)
  for(const f of flows){
    assert.ok(population.some(p=>p.id===f.id&&p.district===(f.district??'panorama')))
    assert.ok(routes[f.id].length>=1)
  }
  assert.equal(routes.freight,causeway)
})
test('departures grow with decline and stop at abandonment',()=>{
  const total=l=>trips('exodus','fall',l).reduce((a,b)=>a+b,0)
  const mild=total(life('fall',{residents:.8,departing:.2}))
  const heavy=total(life('fall',{residents:.2,departing:.8}))
  assert.ok(heavy>mild,mild+' '+heavy)
  assert.equal(trips('exodus','abandonment',life('abandonment',{residents:0,departing:0,visitors:.3})).reduce((a,b)=>a+b,0),0)
  assert.equal(trips('exodus','prosperity',life('prosperity')).reduce((a,b)=>a+b,0),0)
})
test('departing households walk east to west and leave at the west end',()=>{
  const l=life('fall',{residents:.3,departing:.7})
  const a=seen('exodus-family','fall',l,2)
  assert.ok(a.length>0)
  for(const x of a){
    assert.equal(x.left,true)
    assert.equal(x.animation,'kinFamily')
    assert.ok(x.x>=934&&x.x<=1098)
    assert.equal(x.activity,'depart')
    assert.equal(x.destination.x,934)
  }
  const first=a.slice(0,30)
  assert.ok(first.some((x,i)=>i&&x.x<first[i-1].x))
})
test('departures hold in storms and at night',()=>{
  const l=life('fall',{residents:.3,departing:.7})
  assert.equal(seen('exodus-family','fall',l,6,{rain:1,snow:0,wind:1,temperature:10}).length,0)
  for(let t=0;t<14400;t+=30)for(const a of inhabitants(view,state('fall',t,l)))if(a.person.id==='exodus-family')assert.ok(a.opacity>=0)
})
test('real settlement life drives the same interface',()=>{
  const x=lifeOf({era:'fall',since:0,until:1e9,health:{population:.3,stability:.2,trade:0,food:.3,habitation:.5,maintenance:.2},occupancy:.5,chronicle:[]},0)
  assert.ok(x.departing>0&&x.unrest>0)
})

test('settlers return west to east, thicker as residents recover, none in prosperity or abandonment',()=>{
  const sum=l=>trips('return','return',l).reduce((a,b)=>a+b,0)
  const early=sum(life('return',{residents:.25}))
  const late=sum(life('return',{residents:.8}))
  assert.ok(early>0&&late>early,early+' '+late)
  assert.equal(trips('return','prosperity',life('prosperity')).reduce((a,b)=>a+b,0),0)
  assert.equal(trips('return','abandonment',life('abandonment',{residents:0})).reduce((a,b)=>a+b,0),0)
  for(const x of seen('return-mother','return',life('return',{residents:.6}),3)){
    assert.equal(x.left,false)
    assert.equal(x.activity,'arrive')
    assert.equal(x.destination.x,1098)
  }
})

test('carts and wagons carry belongings out in deep decline and in when settlers return',()=>{
  const n=(id,era,l)=>seen(id,era,l,6).length
  assert.equal(n('exodus-wagon','fall',life('fall',{residents:.6,departing:.4})),0)
  assert.ok(n('exodus-wagon','fall',life('fall',{residents:.05,departing:.95}))>0)
  assert.ok(n('exodus-cart','fall',life('fall',{residents:.2,departing:.8}))>0)
  assert.equal(n('return-wagon','return',life('return',{residents:.3})),0)
  const w=seen('return-wagon','return',life('return',{residents:.9}),3)
  assert.ok(w.length>0)
  for(const x of w){assert.equal(x.animation,'haulWagon');assert.equal(x.left,false);assert.ok(x.frame<3)}
  assert.equal(n('exodus-cart','prosperity',life('prosperity')),0)
})

test('pack animals travel with their own demand and identity',()=>{
  const out=seen('exodus-pack','fall',life('fall',{residents:.3,departing:.7}),4)
  const back=seen('return-pack','return',life('return',{residents:.8}),4)
  assert.ok(out.length>0&&back.length>0)
  for(const x of out){assert.equal(x.animation,'packBay');assert.equal(x.left,true)}
  for(const x of back){assert.equal(x.animation,'packGrey');assert.equal(x.left,false)}
  assert.equal(seen('exodus-pack','prosperity',life('prosperity'),20).length,0)
})

const homestead={id:'homestead'}
const visits=(era,l,id='party-lead')=>{
  const out=[]
  for(let t=0;t<28800;t+=3)for(const a of inhabitants(homestead,{seed:5,seconds:t,eras:{homestead:era},life:{homestead:l},environment:null}))if(a.person.id===id)out.push(a)
  return out
}
test('rediscovery parties visit, linger and leave; abandonment and recovery stay free of them',()=>{
  const v=visits('rediscovery',life('rediscovery',{residents:0,visitors:1}))
  assert.ok(v.length>0)
  assert.ok(v.some(a=>a.activity==='visit')&&v.some(a=>a.activity==='explore'))
  assert.ok(v.some(a=>a.left)&&v.some(a=>!a.left),'goes in and comes back out')
  for(const a of v)assert.ok(a.x>=111&&a.x<=154)
  assert.equal(visits('abandonment',life('abandonment',{residents:0,visitors:.3})).length,0)
  assert.equal(visits('restoration',life('restoration',{residents:.6})).length,0)
  assert.ok(visits('rediscovery',life('rediscovery',{residents:0,visitors:1}),'party-porter').length>0)
})

test('supply caravans arrive only during restoration and never duplicate other identities',()=>{
  const l=life('restoration',{residents:.8})
  for(const id of ['caravan-wagon','caravan-pack']){
    const a=seen(id,'restoration',l,4)
    assert.ok(a.length>0,id)
    for(const x of a){assert.equal(x.left,false);assert.equal(x.activity,'haul');assert.equal(x.destination.x,1098)}
    for(const era of ['prosperity','return','fall','abandonment','renaissance'])assert.equal(seen(id,era,life(era,{residents:.8,departing:.8}),20).length,0,id+era)
  }
  const ids=flows.map(f=>f.id)
  assert.equal(new Set(ids).size,ids.length)
  assert.ok(flows.every(f=>f.id.split('-')[0]!=='caravan'||f.kind==='supply'))
})
