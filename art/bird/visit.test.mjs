import test from 'node:test'
import assert from 'node:assert/strict'
import {yardBird,oakNest} from './visit.mjs'
import {hourOfDay} from '../../engine/night.mjs'
import {meadow} from '../../engine/meadow.mjs'

test('yard routes clear the frame, land at registered perches and replay',()=>{
  const seen=new Set()
  for(let i=0;i<20000;i++){
    const p=yardBird.plan(1,i)
    if(!p[1])continue
    assert.ok((p[1].young || p[1].from[0]<0 || p[1].from[0]>800) && p.at(-1).to[0]>800)
    const t=p[1].start
    assert.ok(hourOfDay(t)>=6 && hourOfDay(t)<19)
    for(const [j,a] of p.entries()){
      if(!j || a.hidden)continue
      seen.add(a.kind)
      if(j>1 && !p[j-1].hidden)assert.deepEqual(p[j-1].to,a.from)
      if(a.kind==='collect'){
        const {phase}=meadow(1,t)
        assert.ok(phase>.08 && phase<.32 && a.route===1 && p.some(b=>b.kind==='enter' && b.carrying) && !p.at(-1).carrying)
      }
      const pose=yardBird.sample(1,(a.start+a.end)/2)
      assert.ok(pose.frame>=0 && pose.frame<13)
      if(a.kind==='hop')assert.ok(pose.y<Math.min(a.from[1],a.to[1]))
      if(!pose.airborne && !['enter','emerge'].includes(a.kind))assert.deepEqual([pose.x,pose.y],a.from)
    }
  }
  assert.equal(seen.size,9)
  const p=yardBird.sample(1,259544)
  yardBird.sample(7,123)
  assert.deepEqual(yardBird.sample(1,259544),p)
})

test('annual brood leaves once, lining fades and the same oak is reused',()=>{
  for(const seed of [1,21,823,4294967295]){
    for(let year=0;year<4;year++){
      const at=d=>oakNest(seed,(year*28+d-seed%7)*86400)
      assert.deepEqual([1,3,6,9,15].map(d=>at(d).stage),['empty','build','sit','feed','empty'])
      assert.equal(at(15).lining,0)
      const {launch}=at(9)
      const first=yardBird.sample(seed,launch+1)
      assert.ok(first.young)
      assert.equal(oakNest(seed,launch-1).stage,'feed')
      yardBird.sample(seed,launch+86400)
      assert.deepEqual(first,yardBird.sample(seed,launch+1))
      assert.equal(oakNest(seed,launch+1).stage,'empty')
    }
  }
})

test('adult and young rise from below the lining, peek, then land on the rim',()=>{
  for(const t of [259559,893484.4]){
    const {start,end}=yardBird.sample(1,t)
    const at=u=>yardBird.sample(1,start+(end-start)*u)
    assert.equal(at(0).kind,'emerge')
    assert.ok(at(0).y>146)
    assert.equal(at(.4).y,at(.6).y)
    assert.ok(at(.85).y<130)
    assert.deepEqual([at(1).x,at(1).y],[48,130])
  }
})
