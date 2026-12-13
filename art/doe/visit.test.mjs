import test from 'node:test'
import assert from 'node:assert/strict'
import {yardDoe} from './visit.mjs'

test('yard visits start and end behind cover with no discontinuous stops',()=>{
  const kinds=new Set()
  for(let block=0;block<100;block++){
    const actions=yardDoe.plan(13,block)
    if(!actions.length){
      kinds.add('absent')
      assert.equal(yardDoe.sample(13,block*210+50),null)
      continue
    }
    assert.equal(actions[1].from,96)
    assert.equal(actions.at(-1).to,445)
    assert.equal(yardDoe.sample(13,actions.at(-1).end),null)
    for(const [i,a] of actions.entries()){
      if(a.hidden)continue
      kinds.add(a.kind)
      if(i>1)assert.equal(actions[i-1].to,a.from)
      const t=(a.start+a.end)/2
      const first=yardDoe.sample(13,t)
      yardDoe.sample(612,1e8)
      assert.deepEqual(yardDoe.sample(13,t),first)
      assert.ok(Math.abs(first.x-(a.from+a.to)/2)<1e-8)
    }
  }
  assert.deepEqual(kinds,new Set(['absent','walk','watch','browse']))
})
