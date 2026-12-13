import test from 'node:test'
import assert from 'node:assert/strict'
import {yardCompanion,yardDoe} from './visit.mjs'
import {meadow} from '../../engine/meadow.mjs'

test('one year of deer visits respects family timing, seasons and the gate',()=>{
  const counts={buck:0,fawn:0}
  for(let i=0;i<11520;i++){
    const mother=yardDoe.plan(1,i)
    const [,entry,pause,approach,turn,exit]=yardCompanion.plan(1,i)
    if(!entry)continue
    counts[entry.role]++
    const {phase}=meadow(1,entry.start)
    if(entry.role==='buck'){
      assert.equal(mother.length,0)
      assert.ok(phase>=.42 && phase<=.81)
    }else{
      assert.equal(mother[1].encounter,'pass')
      assert.ok(entry.start>mother[1].start+2 && phase>=.2 && phase<=.47)
      assert.ok(turn.start>mother[2].end)
    }
    assert.ok(turn.from<215 && exit.end<210*(i+1))
    for(const a of [entry,pause,approach,turn,exit]){
      assert.equal(a.id,entry.id)
      const last=yardCompanion.sample(1,a.end-.00001)
      const next=yardCompanion.sample(1,a.end)
      if(next)assert.ok(Math.hypot(last.x-next.x,last.y-next.y)<.01)
    }
  }
  assert.ok(counts.buck>10 && counts.fawn>10 && counts.buck+counts.fawn<800)
})
test('family poses survive observation elsewhere',()=>{
  for(const [role,t] of [['fawn',511234],['buck',1043192]]){
    const pose=yardCompanion.sample(1,t)
    assert.equal(pose.role,role)
    yardCompanion.sample(992,12345678)
    assert.deepEqual(yardCompanion.sample(1,t),pose)
  }
})
