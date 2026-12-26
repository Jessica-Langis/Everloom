import test from 'node:test'
import assert from 'node:assert/strict'
import {yardDoe} from './visit.mjs'

test('yard visits cross the meadow once, leave offscreen and survive seeks',()=>{
  const kinds=new Set()
  for(let block=0;block<100;block++){
    const actions=yardDoe.plan(13,block)
    if(!actions.length){
      kinds.add('absent')
      assert.equal(yardDoe.sample(13,block*210+50),null)
      continue
    }
    assert.equal(actions[1].from,-60)
    assert.equal(actions.at(-1).to,872)
    assert.equal(yardDoe.sample(13,actions.at(-1).end),null)
    for(const [i,a] of actions.entries()){
      if(a.hidden)continue
      kinds.add(a.kind)
      if(i>1){
        const before=yardDoe.sample(13,a.start-.00001)
        const after=yardDoe.sample(13,a.start)
        assert.ok(Math.hypot(after.x-before.x,after.y-before.y)<.001)
      }
      assert.ok(a.to>=a.from && a.to<=872)
      if(['rest','settle','rise'].includes(a.kind))assert.ok(a.from>=300 && a.to<=385)
      const t=(a.start+a.end)/2
      const first=yardDoe.sample(13,t)
      yardDoe.sample(612,1e8)
      assert.deepEqual(yardDoe.sample(13,t),first)
    }
  }
  assert.deepEqual(kinds,new Set(['absent','walk','graze','rest','settle','rise']))
})

test('review bookmarks cover a moving pass, grazing and a complete rest',()=>{
  for(const [seed,path] of [[3,'walk'],[1,'walk graze walk'],[8,'walk settle rest rise walk']])
    assert.equal(yardDoe.plan(seed,0).slice(1).map(a=>a.kind).join(' '),path)
})

test('deer stay in front of the roots and above the pond through the entire visit',()=>{
  for(const seed of [1,3,8]){
    const plan=yardDoe.plan(seed,0)
    let x=-60
    for(let t=plan[1].start;t<plan.at(-1).end;t+=.05){
      const pose=yardDoe.sample(seed,t)
      assert.ok(pose.x>=x && pose.kind!=='turn')
      assert.ok(pose.x>165 || pose.y>=345)
      assert.ok(pose.x<580 || pose.y<365)
      x=pose.x
    }
    assert.ok(x>860)
  }
})
