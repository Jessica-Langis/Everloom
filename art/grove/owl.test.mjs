import test from 'node:test'
import assert from 'node:assert/strict'
import {duskOwl} from './owl.mjs'
import {tit,red} from './visitors.mjs'
import {rainfall} from '../../engine/rainfall.mjs'

test('owl dusk visits leave the daytime residents and storms alone',()=>{
  let seen=0
  for(let seed=0;seed<30;seed++)for(let block=0;block<320;block++){
    const visit=duskOwl.plan(seed,block)[1]
    if(!visit)continue
    seen++
    const hour=(8+visit.start/3600)%24
    assert.ok(hour>=19+1/60 && hour<21.5)
    assert.ok(rainfall(seed,visit.start).rain<=.42)
    for(const species of [tit,red]){
      for(let i=Math.floor(visit.start/species.interval);i<=Math.floor(visit.end/species.interval);i++){
        assert.ok(!species.plan(seed,i).some(p=>!p.hidden&&p.start<visit.end&&p.end>visit.start))
      }
    }
  }
  assert.ok(seen>50 && seen<400)
})
test('owl enters from cover, plants its feet during scans and leaves the view',()=>{
  const visit=duskOwl.plan(1,76)[1]
  const sample=t=>duskOwl.sample(1,visit.start+t)
  assert.equal(sample(-.01),null)
  assert.equal(sample(0).phase,'arrive')
  assert.ok(sample(0).x<290)
  assert.equal(sample(3.2).blink.toFixed(2),'1.00')
  const watch=sample(visit.scan+1)
  assert.equal(watch.look,1)
  let last=sample(0)
  for(let t=.01;t<visit.end-visit.start;t+=.01){
    const p=sample(t)
    assert.ok(p.x>=last.x && Math.hypot(p.x-last.x,p.y-last.y)<7)
    if(p.phase==='perch')assert.deepEqual([p.x,p.y],[666,498])
    last=p
  }
  assert.ok(last.x>1800)
  assert.equal(duskOwl.sample(1,visit.end),null)
  duskOwl.sample(23,8e7)
  assert.deepEqual(sample(visit.scan+1),watch)
})
