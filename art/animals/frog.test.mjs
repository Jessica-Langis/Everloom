import test from 'node:test'
import assert from 'node:assert/strict'
import {frogPose} from './frog.mjs'
import {poolLife} from '../grove/pool.mjs'

test('frog can stay on the bank, leap out or return without changing visit times',()=>{
  const variants=new Set()
  for(let seed=1;seed<=150;seed++){
    const life=poolLife.frog,visit=life.plan(seed,0)[1]
    if(!visit)continue
    const {start,end,reverse,dip}=visit
    const at=t=>frogPose(life.sample(seed,t))
    const first=at(start),last=at(end-.001)
    assert.equal(first.phase,dip&&reverse?'swim':'bank')
    assert.equal(last.phase,dip&&!reverse?'swim':'bank')
    assert.equal(first.cover??first.depth,1)
    assert.ok((last.cover??last.depth)>.999)
    const phases=new Set()
    for(let t=start;t<end;t+=.04){
      const p=at(t)
      // The frog slot of the repainted Grove (art/grove/layers.mjs): x 790-1210, y 600-750.
      assert.ok(p.x>790&&p.x<1210&&p.y>600&&p.y<750)
      assert.ok(p.cell>=0&&p.cell<10)
      phases.add(p.phase)
    }
    variants.add([...phases].join('/'))
    const middle=at((start+end)/2)
    life.sample(5,65000)
    assert.deepEqual(at((start+end)/2),middle)
  }
  assert.deepEqual([...variants].sort(),['bank','bank/leap/swim','swim/leap/bank'])
})

test('both leap directions meet the eye anchor and leave rings at the water contact',()=>{
  for(const reverse of [false,true]){
    const at=t=>frogPose({elapsed:t,start:0,end:20,dip:true,reverse,offset:.5})
    const launch=reverse?8.6:9.6
    for(const t of [launch,launch+.56]){
      const a=at(t-.0001),b=at(t+.0001)
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.1)
      assert.ok(at(launch+.28).y<a.y-20)
    }
    const hit=reverse?launch:launch+.56
    assert.ok(Math.abs(at(hit).contact)<1e-8)
    assert.equal(at(hit).entry,at(hit+1).entry)
    assert.equal(at(hit).line,at(hit+1).line)
    assert.ok(Math.abs(at(hit+1).contact-1)<1e-8)
  }
})

test('water hides the trailing feet before the submerged pose changes',()=>{
  const at=t=>frogPose({elapsed:9.6+.56+t,start:0,end:20,dip:true,reverse:false,offset:0})
  const entering=at(.04),hidden=at(.189),below=at(.191)
  assert.equal(entering.phase,'leap')
  assert.ok(entering.y>entering.line)
  assert.ok(hidden.y-hidden.line>35)
  assert.equal(below.phase,'swim')
  assert.equal(below.depth,1)
  assert.ok(Math.abs(hidden.x-below.x)<1)
  assert.equal(at(1).depth,0)
})
