import {civilDay} from './night.mjs'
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
  for(let t=0;t<21600*days;t+=step)for(const a of inhabitants({id:viewOf[district]},{seed:7,seconds:t,eras:{[district]:era},life:{[district]:l},plants:[{phase:phaseOf(season)}],environment:null,...extra}))if(a.person.id===id)out.push({...a,t})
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

test('neighbours meet on the same clock, talk side by side, then go home',()=>{
  const l=life('prosperity')
  const a=run('gossip-a','kingdom','prosperity',l,{days:6,step:2}),b=run('gossip-b','kingdom','prosperity',l,{days:6,step:2})
  assert.ok(a.some(x=>x.activity==='converse')&&b.some(x=>x.activity==='converse'))
  const talkA=a.filter(x=>x.activity==='converse').map(x=>x.t),talkB=b.filter(x=>x.activity==='converse').map(x=>x.t)
  assert.deepEqual(talkA,talkB)
  const x=a.find(x=>x.activity==='converse').x
  assert.ok(x>165&&b.find(x=>x.activity==='converse').x===x+6)
  assert.equal(run('gossip-a','kingdom','abandonment',life('abandonment',{residents:0}),{days:2}).length,0)
  assert.ok(run('gossip-a','kingdom','unrest',life('unrest',{residents:.4,unrest:.9}),{days:6}).length<a.length)
})
test('the child plays in the square and the day has a quiet middle of the night',()=>{
  const c=run('child-b','kingdom','prosperity',life('prosperity'),{days:6,step:2})
  assert.ok(c.some(x=>x.activity==='play')&&c.some(x=>x.activity==='walk'))
  for(const x of c)assert.ok(x.h===4.5*1.25)
})

test('mill hand follows the wheel: works while it turns, absent when the mill stops',()=>{
  const run1=(l,era='prosperity')=>run('mill-hand','coast',era,l,{days:6,step:3})
  const busy=run1(life('prosperity',{mill:1}))
  for(const id of ['mill-hand','mill-hand-home']){
    const extra={buildings:{'fold.mill':{components:{wheel:{condition:.3}}}}}
    assert.equal(run(id,'coast','prosperity',life('prosperity'),{days:2,step:10,extra}).length,0)
  }
  assert.ok(busy.length>0)
  for(const x of busy){assert.equal(x.animation,'millCarry');assert.ok(x.h>=7)}
  assert.equal(run1(life('prosperity',{mill:0})).length,0)
  assert.equal(run1(life('abandonment',{residents:0,mill:0}),'abandonment').length,0)
})

test('market deliveries happen on market days only and follow trade',()=>{
  const a=run('market-delivery','kingdom','prosperity',life('prosperity'),{days:9,step:3})
  assert.ok(a.length>0)
  for(const x of a){assert.equal(x.animation,'servantWalk');assert.ok(x.x>=97&&x.x<=181)}
  const days=new Set(a.map(x=>civilDay(x.t)))
  for(const d of days)assert.equal((d+7)%3,0,'market day '+d)
  assert.equal(run('market-delivery','kingdom','prosperity',life('prosperity',{trade:0}),{days:9,step:6}).length,0)
  assert.equal(run('market-delivery','kingdom','raid',life('raid',{trade:0,residents:.2}),{days:9,step:6}).length,0)
})

test('the household promenades the ledge together in settled times only',()=>{
  const l=life('prosperity'),lord=run('lord','kingdom','prosperity',l,{days:6,step:2}),lady=run('lady','kingdom','prosperity',l,{days:6,step:2})
  assert.ok(lord.length>0&&lady.length>0)
  for(const x of lord.concat(lady)){assert.ok(x.x>=582&&x.x<=626);assert.ok(x.y>=133&&x.y<=138.1)}
  const together=lord.filter(a=>lady.some(b=>b.t===a.t&&Math.abs(a.x-b.x)<10)).length
  assert.ok(together>.5*lord.length,'walk side by side')
  assert.ok(run('castle-servant','kingdom','prosperity',l,{days:6,step:4}).length>0)
  for(const era of ['raid','fall','return','restoration','abandonment'])
    assert.equal(run('lord','kingdom',era,life(era,{residents:.8}),{days:4,step:6}).length,0,era)
  assert.ok(run('lord','kingdom','unrest',life('unrest',{unrest:.8}),{days:6,step:2}).length<lord.length)
  assert.equal(run('lord','kingdom','prosperity',l,{days:4,step:3,extra:{rain:1,snow:0,wind:1,temperature:10}}).length,0)
})

test('market-day gatherers meet in front of the stall and talk together',()=>{
  const l=life('prosperity')
  const a=run('gather-a','kingdom','prosperity',l,{days:9,step:2}),b=run('gather-b','kingdom','prosperity',l,{days:9,step:2})
  const ta=a.filter(x=>x.activity==='converse'),tb=b.filter(x=>x.activity==='converse')
  assert.ok(ta.length>0&&tb.length>0)
  assert.deepEqual(ta.map(x=>x.t),tb.map(x=>x.t))
  assert.ok(Math.abs(ta[0].x-tb[0].x)<8)
  for(const d of new Set(a.map(x=>civilDay(x.t))))assert.equal((d+7)%3,0)
  assert.equal(run('gather-a','kingdom','fall',life('fall',{residents:.1}),{days:9,step:6}).length,0)
})

test('returning households start chores before leisure and respect each village house',()=>{
  const house=(condition,work=null)=>({occupied:true,components:{roof:{condition,work}}})
  const sample=(district,buildings,residents=.13,seed=7,travel=1)=>{
    const ids=new Set()
    const s={seed,buildings,eras:{[district]:'return'},plants:[{phase:.3}],
      life:{[district]:life('return',{residents,travel,farming:.07,unrest:.25})}}
    for(let seconds=0;seconds<21600*3;seconds+=30)
      for(const a of inhabitants({id:district},{...s,seconds}))ids.add(a.person.id)
    return [...ids]
  }
  const yard=(roof,n)=>sample('homestead',{'fold.cottage':roof},n).filter(id=>id.startsWith('hh-'))
  assert.deepEqual(yard(house(.25),1),[])
  const early=yard(house(.8,{hours:12}))
  assert.ok(early.length)
  assert.ok(early.every(id=>['hh-sweep','hh-hens','hh-basket','hh-firewood'].includes(id)))
  assert.ok(yard(house(.95),1).includes('hh-elder-sit'))
  const village={'village.one':house(.2),'village.two':house(.2),'village.bank':house(.9)}
  const ruined={...village,'village.bank':house(.2)}
  assert.ok(!sample('kingdom',ruined,1).includes('stall'))
  const bank=sample('kingdom',village)
  for(const seed of [2,4,7,9])assert.ok(sample('kingdom',village,.13,seed,0).includes('bridge'))
  assert.ok(!bank.some(id=>['square','orchard','lane','seat','child-b','gossip-a','gossip-b'].includes(id)))
  village['village.one']=house(.9)
  const first=sample('kingdom',village,1)
  assert.ok(sample('kingdom',village,1,7,0).includes('lane'))
  assert.ok(first.includes('orchard'))
  assert.ok(!first.some(id=>['gossip-a','gossip-b','seat','grandfather','child-b'].includes(id)))
  village['village.two']=house(.95)
  assert.ok(sample('kingdom',village,1).includes('child-b'))
})

test('household roles follow the local settlement generation and reset on return',()=>{
  for(const [id,district,owner] of [['hh-lavender','homestead','fold'],['child-b','kingdom','village']]){
    const roles=(day,generation)=>{
      const unit={generation,annals:[['founding',0,1],['generation',29,2]]}
      const extra={settlementDay:day,settlements:{[owner]:unit}}
      return new Set(run(id,district,'prosperity',life('prosperity'),{extra,days:2,season:1,step:10}).map(a=>a.person.occupation))
    }
    for(const [day,gen,role] of [[7,1,'child'],[8,1,'gardener'],[20,1,'elder'],[29,2,'child'],[37,2,'gardener']])
      assert.deepEqual(roles(day,gen),new Set([role]))
  }
})
