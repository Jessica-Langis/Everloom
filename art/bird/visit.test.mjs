import test from 'node:test'
import assert from 'node:assert/strict'
import {yardBird} from './visit.mjs'
import {meadow} from '../../engine/meadow.mjs'

test('yard routes clear the frame, land at registered perches and replay',()=>{
  const seen=new Set()
  for(let i=0;i<20000;i++){
    const p=yardBird.plan(1,i)
    if(!p[1])continue
    assert.ok(p[1].from[0]<0 && p.at(-1).to[0]>800)
    const t=p[1].start
    assert.ok((t/3600+8)%24>=6 && (t/3600+8)%24<19)
    for(const [j,a] of p.entries()){
      if(!j)continue
      seen.add(a.kind)
      if(j>1)assert.deepEqual(p[j-1].to,a.from)
      if(a.kind==='collect'){
        const {phase}=meadow(1,t)
        assert.ok(phase>.08 && phase<.32 && a.route===1 && p.at(-1).carrying)
      }
      const pose=yardBird.sample(1,(a.start+a.end)/2)
      assert.ok(pose.frame>=0 && pose.frame<13)
      if(a.kind==='hop')assert.ok(pose.y<Math.min(a.from[1],a.to[1]))
      if(!pose.airborne)assert.deepEqual([pose.x,pose.y],a.from)
    }
  }
  assert.equal(seen.size,7)
  const p=yardBird.sample(1,259544)
  yardBird.sample(7,123)
  assert.deepEqual(yardBird.sample(1,259544),p)
})
