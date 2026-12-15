import test from 'node:test'
import assert from 'node:assert/strict'
import {dragonflyPose} from './dragonfly.mjs'
import {poolLife} from '../grove/pool.mjs'

for(const reverse of [false,true]){
  const at=(u,dip=true)=>dragonflyPose({elapsed:12*u,start:1,end:13,offset:.5,dip,reverse})
  test('feet hold the reed and the wings settle in '+(reverse?'eastbound':'westbound')+' flight',()=>{
    const rest=at(reverse?.81:.19)
    assert.equal(rest.wings,0)
    assert.equal(rest.x,1517)
    assert.equal(rest.y+5,705)
    assert.equal(rest.perch,1)
    const first=at(0),last=at(1)
    assert.ok(reverse?first.x<680&&last.x>1690:first.x>1690&&last.x<680)
    assert.equal(first.dir,reverse?1:-1)
  })
  test('water contact precedes fixed rings in '+(reverse?'eastbound':'westbound')+' flight',()=>{
    const hit=at(.5)
    const dx=.245*(24*Math.cos(hit.angle)-5*Math.sin(hit.angle))
    const dy=.245*(24*Math.sin(hit.angle)+5*Math.cos(hit.angle))
    assert.ok(Math.abs(hit.x+hit.dir*dx-hit.contactX)<1e-6)
    assert.ok(Math.abs(hit.y+dy-hit.contactY)<1e-6)
    assert.equal(hit.ring,0)
    assert.equal(at(.47).ring,0)
    assert.ok(at(.55).ring>0)
    assert.equal(at(.55).contactX,hit.contactX)
    assert.equal(at(.55).contactY,hit.contactY)
    assert.equal(at(.7).ring,0)
    assert.equal(at(.55,false).ring,0)
    assert.ok(at(.5,false).y<hit.y-35)
  })
}
test('weather-selected flights stay continuous and reproducible after absence',()=>{
  const life=poolLife.dragonfly
  for(let seed=0;seed<60;seed++){
    const visit=life.plan(seed,0)[1]
    if(!visit)continue
    const sample=t=>dragonflyPose(life.sample(seed,t))
    let prev=sample(visit.start)
    for(let t=visit.start;t<visit.end;t+=1/60){
      const p=sample(t)
      assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y)<7)
      assert.ok(p.y>520&&p.y<=701)
      prev=p
    }
    const t=visit.start+3
    const before=sample(t)
    life.sample(seed,t+86399)
    assert.deepEqual(sample(t),before)
  }
})
