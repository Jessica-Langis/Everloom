import test from 'node:test'
import assert from 'node:assert/strict'
import {yardDoe} from './visit.mjs'

test('short yard visits stay near the oak, leave through cover and survive seeks',()=>{
  const kinds=new Set()
  for(let block=0;block<100;block++){
    const actions=yardDoe.plan(13,block)
    if(!actions.length){
      kinds.add('absent')
      assert.equal(yardDoe.sample(13,block*210+50),null)
      continue
    }
    assert.equal(actions[1].from,-60)
    assert.equal(actions.at(-1).to,12)
    assert.equal(yardDoe.sample(13,actions.at(-1).end),null)
    for(const [i,a] of actions.entries()){
      if(a.hidden)continue
      kinds.add(a.kind)
      if(i>1){
        const before=yardDoe.sample(13,a.start-.00001)
        const after=yardDoe.sample(13,a.start)
        assert.ok(Math.hypot(after.x-before.x,after.y-before.y)<.001)
      }
      assert.ok(Math.max(a.from,a.to)<=222)
      if(['rest','settle','rise'].includes(a.kind))assert.ok(a.from>=79 && a.to<=95)
      const t=(a.start+a.end)/2
      const first=yardDoe.sample(13,t)
      yardDoe.sample(612,1e8)
      assert.deepEqual(yardDoe.sample(13,t),first)
    }
  }
  assert.deepEqual(kinds,new Set(['absent','walk','turn','graze','rest','settle','rise']))
})

test('review bookmarks cover a moving pass, grazing and a complete rest',()=>{
  for(const [seed,path] of [[3,'walk turn walk'],[1,'walk graze walk turn walk'],[8,'walk settle rest rise walk turn walk']])
    assert.equal(yardDoe.plan(seed,0).slice(1).map(a=>a.kind).join(' '),path)
})

test('each visit has one short turn between opposite walking directions',()=>{
  for(const seed of [1,3,8]){
    const plan=yardDoe.plan(seed,0)
    const turns=plan.filter(a=>a.kind==='turn')
    assert.equal(turns.length,1)
    const [turn]=turns
    assert.ok(turn.end-turn.start<1)
    assert.equal(yardDoe.sample(seed,turn.start-.01).returning,false)
    assert.equal(yardDoe.sample(seed,turn.end+.01).returning,true)
  }
})
